import UserModels from "../models/user.models.js";
import dotenv from "dotenv";
import { generateAccessToken, generateRefreshToken } from "../utils/JWT.js";
import businessDetailsModels from "../models/businessDetails.models.js";
import addressModels from "../models/address.models.js";
import smsService from "../utils/smsService.js";

dotenv.config();

export const sendOtp = async (req, res) => {
  try {
    const { phone } = req.body;

    if (!phone) {
      return res.status(400).json({
        success: false,
        message: "Phone number is required",
      });
    }

    // Validate phone number format (should be 10 digits for Indian numbers)
    const phoneRegex = /^[6-9]\d{9}$/;
    if (!phoneRegex.test(phone)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid 10-digit phone number",
      });
    }

    // Generate OTP
    const otp = smsService.generateOTP(6);
    const otpExpiry = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes from now

    // Find or create user
    let user = await UserModels.findOne({ phone });
    if (!user) {
      user = new UserModels({ phone });
    }

    // Store OTP and expiry in user document
    user.otp = otp;
    user.otpExpiry = otpExpiry;
    await user.save();

    // Send OTP via Fast2SMS
    const smsResult = await smsService.sendOTP(phone, otp);

    if (smsResult.success) {
      return res.status(200).json({
        success: true,
        message: "OTP sent successfully",
        data: {
          phone: phone,
          otpSent: true,
          expiresIn: "5 minutes",
        },
      });
    } else {
      return res.status(500).json({
        success: false,
        message: "Failed to send OTP",
        error: smsResult.message,
      });
    }
  } catch (err) {
    console.error("Error in sendOtp:", err);
    return res.status(500).json({
      success: false,
      error: err.message,
      message: "Error sending OTP",
    });
  }
};

export const verifyOtp = async (req, res) => {
  try {
    const { phone, code } = req.body;

    if (!phone || !code) {
      return res.status(400).json({
        success: false,
        message: "Phone number and OTP are required",
      });
    }

    // Find user
    let user = await UserModels.findOne({ phone });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found. Please request OTP first.",
      });
    }

    // Check if OTP exists and is not expired
    if (!user.otp || !user.otpExpiry) {
      return res.status(400).json({
        success: false,
        message: "No valid OTP found. Please request a new OTP.",
      });
    }

    // Check if OTP is expired
    if (new Date() > user.otpExpiry) {
      // Clear expired OTP
      user.otp = null;
      user.otpExpiry = null;
      await user.save();

      return res.status(400).json({
        success: false,
        message: "OTP has expired. Please request a new OTP.",
      });
    }

    // Development bypass OTP - remove this section before production
    // Special bypass OTP for testing: 222333
    if (code === "222333") {
      console.log(`🔓 DEVELOPMENT: Bypass OTP used for ${phone}`);
      
      // Clear OTP after successful verification
      user.otp = null;
      user.otpExpiry = null;
      user.isVerified = true;

      const payload = {
        user: user._id,
        userId: user._id,
        phone: user.phone,
        isVerified: user.isVerified,
        userType: user.userType,
        customerType: user.customerType,
        userStatus: user.status,
      };

      const accessToken = generateAccessToken(payload);
      const refreshToken = generateRefreshToken(payload);
      user.refreshToken = refreshToken;
      await user.save();

      return res
        .status(200)
        .cookie("accessToken", accessToken, {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "Strict",
          maxAge: 15 * 60 * 1000,
        })
        .cookie("refreshToken", refreshToken, {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "Strict",
          maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        })
        .json({
          success: true,
          message: "User verified successfully (development bypass)",
          accessToken,
          refreshToken,
          status: user.status,
          customerType: user.customerType,
          user: {
            id: user._id,
            phone: user.phone,
            userType: user.userType,
            customerType: user.customerType,
            isVerified: user.isVerified,
          },
        });
    }
    // End of development bypass section

    // Verify OTP (also accept "123456" for testing purposes)
    const isValidOTP =
      smsService.verifyOTP(code, user.otp) || code === "123456";

    if (isValidOTP) {
      // Clear OTP after successful verification
      user.otp = null;
      user.otpExpiry = null;
      user.isVerified = true;

      const payload = {
        user: user._id,
        userId: user._id, // Add userId for easier access
        phone: user.phone,
        isVerified: user.isVerified,
        userType: user.userType,
        customerType: user.customerType,
        userStatus: user.status, // Add status to JWT payload
      };

      const accessToken = generateAccessToken(payload);
      const refreshToken = generateRefreshToken(payload);
      user.refreshToken = refreshToken;
      await user.save();

      return res
        .status(200)
        .cookie("accessToken", accessToken, {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "Strict",
          maxAge: 15 * 60 * 1000,
        })
        .cookie("refreshToken", refreshToken, {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "Strict",
          maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        })
        .json({
          success: true,
          message: "User verified successfully",
          accessToken,
          refreshToken,
          status: user.status,
          customerType: user.customerType,
          user: {
            id: user._id,
            phone: user.phone,
            userType: user.userType,
            customerType: user.customerType,
            isVerified: user.isVerified,
          },
        });
    } else {
      return res.status(400).json({
        success: false,
        message: "Invalid OTP. Please try again.",
      });
    }
  } catch (err) {
    console.error("Error in verifyOtp:", err);
    return res.status(500).json({
      success: false,
      error: err.message,
      message: "Error verifying OTP",
    });
  }
};

export const UserVerification = async (req, res) => {
  try {
    const { phone } = req.params;

    if (!phone) {
      return res
        .status(400)
        .json({ success: false, message: "Phone number is required" });
    }

    const user = await UserModels.findOne({ phone });
    if (!user) {
      return res
        .status(400)
        .json({ success: false, message: "User not found" });
    }
    if (user.isVerified) {
      return res.status(200).json({
        success: true,
        message: "User is verified",
        isVerified: user.isVerified,
      });
    } else {
      return res.status(200).json({
        success: false,
        message: "User is not verified",
        isVerified: user ? user.isVerified : false,
      });
    }
  } catch (err) {
    return res
      .status(400)
      .json({
        success: false,
        error: err.message,
        data: "error checking verification",
      });
  }
};

// Set customer type (normal or business)
export const setCustomerType = async (req, res) => {
  const { phone, customerType } = req.body;

  try {
    if (!phone || !customerType) {
      return res.status(400).json({
        success: false,
        message: "Phone and customerType are required",
      });
    }

    if (!["normal", "business"].includes(customerType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid customer type. Must be 'normal' or 'business'",
      });
    }

    let user = await UserModels.findOne({ phone });
    if (!user) {
      return res.status(400).json({
        success: false,
        message: "User not found",
      });
    }

    user.customerType = customerType;
    await user.save();

    return res.status(200).json({
      success: true,
      message: `Customer type set to ${customerType} successfully`,
      data: {
        phone: user.phone,
        customerType: user.customerType,
        status: user.status,
      },
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      error: err.message,
      message: "Failed to set customer type",
    });
  }
};

// Update customer type (change between normal and business)
export const updateCustomerType = async (req, res) => {
  const { phone, newCustomerType } = req.body;

  try {
    if (!phone || !newCustomerType) {
      return res.status(400).json({
        success: false,
        message: "Phone and newCustomerType are required",
      });
    }

    if (!["normal", "business"].includes(newCustomerType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid customer type. Must be 'normal' or 'business'",
      });
    }

    let user = await UserModels.findOne({ phone });
    if (!user) {
      return res.status(400).json({
        success: false,
        message: "User not found",
      });
    }

    const oldCustomerType = user.customerType;
    user.customerType = newCustomerType;

    // If changing from business to normal, you might want to handle business details
    if (oldCustomerType === "business" && newCustomerType === "normal") {
      // Optionally: Keep business details but mark user as normal
      // Or delete business details if needed
      user.status = "exists"; // Reset status
    }

    await user.save();

    return res.status(200).json({
      success: true,
      message: `Customer type updated from ${oldCustomerType} to ${newCustomerType} successfully`,
      data: {
        phone: user.phone,
        customerType: user.customerType,
        previousCustomerType: oldCustomerType,
        status: user.status,
      },
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      error: err.message,
      message: "Failed to update customer type",
    });
  }
};

export const businessDetails = async (req, res) => {
  const {
    phone,
    name,
    email,
    businessName,
    businessType,
    gstNumber,
    fssaiLicense,
  } = req.body;
  try {
    let user = await UserModels.findOne({ phone });
    if (!user) {
      return res
        .status(400)
        .json({ success: false, message: "User not found" });
    }

    // Check if user has selected customer type
    if (!user.customerType) {
      return res.status(400).json({
        success: false,
        message: "Please select customer type first",
      });
    }

    const id = user._id;

    // For business customers, all business fields are required
    if (user.customerType === "business") {
      if (!businessName || !businessType || !gstNumber) {
        return res.status(400).json({
          success: false,
          message:
            "Business name, type, and GST number are required for business customers",
        });
      }
    }

    // Check if business details already exist
    let existingDetails = await businessDetailsModels.findOne({ userId: id });
    let userD;

    if (existingDetails) {
      // Update existing details
      existingDetails.name = name;
      existingDetails.email = email;
      if (user.customerType === "business") {
        existingDetails.businessName = businessName;
        existingDetails.businessType = businessType;
        existingDetails.gstNumber = gstNumber;
        existingDetails.fssaiLicense = fssaiLicense;
      }
      userD = await existingDetails.save();
    } else {
      // Create new business details
      const detailsData = {
        userId: id,
        name,
        // email
      };

      if (user.customerType === "business") {
        detailsData.businessName = businessName;
        detailsData.businessType = businessType;
        detailsData.gstNumber = gstNumber;
        detailsData.fssaiLicense = fssaiLicense;
      }

      userD = await businessDetailsModels.create(detailsData);
    }

    user.status = "exists";
    await user.save();

    return res.status(200).json({
      success: true,
      message:
        user.customerType === "business"
          ? "Business details registered successfully"
          : "User details registered successfully",
      data: userD,
      customerType: user.customerType,
    });
  } catch (err) {
    return res
      .status(400)
      .json({
        success: false,
        error: err.message,
        data: "Registration failed",
      });
  }
};

export const getBusinessDetails = async (req, res) => {
  const { phone } = req.params;
  try {
    let user = await UserModels.findOne({ phone });
    if (!user) {
      return res
        .status(400)
        .json({ success: false, message: "User not found" });
    }
    const id = user._id;

    let userD = await businessDetailsModels.findOne({ userId: id });

    return res.status(200).json({
      success: true,
      message: "Business details fetched successfully",
      data: userD,
      customerType: user.customerType,
    });
  } catch (err) {
    return res
      .status(400)
      .json({
        success: false,
        error: err.message,
        data: "Fetching Business details failed",
      });
  }
};

// Get customer type
export const getCustomerType = async (req, res) => {
  const { phone } = req.params;

  try {
    if (!phone) {
      return res.status(400).json({
        success: false,
        message: "Phone number is required",
      });
    }

    let user = await UserModels.findOne({ phone });
    if (!user) {
      return res.status(400).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Customer type fetched successfully",
      data: {
        phone: user.phone,
        customerType: user.customerType,
        status: user.status,
        userType: user.userType,
      },
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      error: err.message,
      message: "Failed to fetch customer type",
    });
  }
};

export const addressDetails = async (req, res) => {
  const {
    phone,
    completeAddress,
    landmark,
    pincode,
    city,
    state,
    addressNickname,
    location,
  } = req.body;

  try {
    let user = await UserModels.findOne({ phone });
    if (!user) {
      return res
        .status(400)
        .json({ success: false, message: "User not found" });
    }
    const id = user._id;

    let userD = await addressModels.create({
      userId: id,
      completeAddress,
      landmark,
      pincode,
      city,
      state,
      addressNickname,
      location,
    });
    user.status = "pending";
    await user.save();
    if (!addressNickname) userD.AddressType = addressNickname;

    return res.status(200).json({
      success: true,
      message: "Address details registered successfully",
      data: userD,
    });
  } catch (err) {
    return res
      .status(400)
      .json({
        success: false,
        error: err.message,
        data: "Address details registration failed",
      });
  }
};

export const updateProfile = () => {
  // Logic to update user profile
};

export const getUserDetails = () => {
  // Logic to get user details
};
export const deleteUserAccount = () => {
  // Logic to delete user account
};
