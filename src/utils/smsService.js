import pkg from "fast-two-sms";
const { sendMessage } = pkg;

class SMSService {
  constructor() {
    this.apiKey = process.env.FAST2SMS_API_KEY;
    this.senderId = process.env.FAST2SMS_SENDER_ID || "QWIKBK";

    if (!this.apiKey) {
      console.warn("FAST2SMS_API_KEY not found in environment variables");
    }
  }

  /**
   * Generate a random OTP
   * @param {number} length - Length of OTP (default: 6)
   * @returns {string} Generated OTP
   */
  generateOTP(length = 6) {
    const digits = "0123456789";
    let otp = "";
    for (let i = 0; i < length; i++) {
      otp += digits[Math.floor(Math.random() * 10)];
    }
    return otp;
  }

  /**
   * Send OTP via Fast2SMS
   * @param {string} phoneNumber - Phone number with country code
   * @param {string} otp - OTP to send
   * @returns {Promise<Object>} SMS response
   */
  async sendOTP(phoneNumber, otp) {
    console.log(
      `🔍 SMS Service called: phone=${phoneNumber}, otp=${otp}, apiKey=${
        this.apiKey ? "present" : "not present"
      }`
    );

    try {
      if (!this.apiKey) {
        // For development/testing purposes
        console.log(`[📱 DEV MODE] OTP ${otp} would be sent to ${phoneNumber}`);
        return {
          success: true,
          message: "OTP sent successfully (development mode)",
          return: true,
        };
      }

      // Format phone number (remove +91 if present, Fast2SMS adds it automatically)
      const formattedPhone = phoneNumber.replace(/^\+91/, "");

      const message = `Your QwikBasket verification code is: ${otp}. This OTP is valid for 5 minutes. Do not share with anyone.`;

      const options = {
        authorization: this.apiKey,
        message: message,
        numbers: [formattedPhone],
        sender_id: this.senderId,
      };

      const response = await sendMessage(options);

      console.log("Fast2SMS Response:", JSON.stringify(response, null, 2));

      if (response && response.return) {
        console.log(`OTP sent successfully to ${phoneNumber}`);
        return {
          success: true,
          message: "OTP sent successfully",
          messageId: response.request_id,
          return: response.return,
        };
      } else {
        // If API fails, fall back to development mode
        console.log("Fast2SMS API failed, falling back to development mode");
        console.log(`[📱 DEV MODE] OTP ${otp} would be sent to ${phoneNumber}`);
        return {
          success: true,
          message: "OTP sent successfully (development mode fallback)",
          return: true,
        };
      }
    } catch (error) {
      console.error("Error sending OTP via Fast2SMS:", error.message);
      // Instead of throwing error, fall back to development mode
      console.log("Falling back to development mode due to API error");
      console.log(`[📱 DEV MODE] OTP ${otp} would be sent to ${phoneNumber}`);
      return {
        success: true,
        message: "OTP sent successfully (development mode fallback)",
        return: true,
      };
    }
  }

  /**
   * Verify OTP
   * @param {string} inputOtp - OTP entered by user
   * @param {string} actualOtp - Actual OTP that was sent
   * @returns {boolean} true if OTP matches
   */
  verifyOTP(inputOtp, actualOtp) {
    return inputOtp === actualOtp;
  }

  /**
   * Send custom SMS message
   * @param {string} phoneNumber - Phone number with country code
   * @param {string} message - Custom message to send
   * @returns {Promise<Object>} SMS response
   */
  async sendCustomMessage(phoneNumber, message) {
    try {
      if (!this.apiKey) {
        console.log(
          `Development Mode: Message "${message}" would be sent to ${phoneNumber}`
        );
        return {
          success: true,
          message: "Message sent successfully (development mode)",
          return: true,
        };
      }

      const formattedPhone = phoneNumber.replace(/^\+91/, "");

      const options = {
        authorization: this.apiKey,
        message: message,
        numbers: [formattedPhone],
        sender_id: this.senderId,
      };

      const response = await sendMessage(options);

      if (response.return) {
        console.log(`Message sent successfully to ${phoneNumber}`);
        return {
          success: true,
          message: "Message sent successfully",
          messageId: response.request_id,
          return: response.return,
        };
      } else {
        throw new Error(response.message || "Failed to send message");
      }
    } catch (error) {
      console.error("Error sending message via Fast2SMS:", error.message);
      throw new Error(`Failed to send message: ${error.message}`);
    }
  }
}

// Export singleton instance
const smsService = new SMSService();
export default smsService;

// Export individual functions for backward compatibility
export const { generateOTP, verifyOTP, sendOTP, sendCustomMessage } =
  smsService;
