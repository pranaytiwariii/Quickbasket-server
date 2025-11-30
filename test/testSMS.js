import smsService from "../src/utils/smsService.js";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

async function testSMSService() {
  console.log("🧪 Testing Fast2SMS Integration...\n");

  try {
    // Test OTP generation
    console.log("1️⃣ Testing OTP Generation:");
    const otp = smsService.generateOTP(6);
    console.log(`✅ Generated OTP: ${otp}`);
    console.log(`   Length: ${otp.length}`);
    console.log(`   Is numeric: ${/^\d+$/.test(otp)}\n`);

    // Test OTP verification
    console.log("2️⃣ Testing OTP Verification:");
    const testOTP = "123456";
    const isValidCorrect = smsService.verifyOTP("123456", testOTP);
    const isValidIncorrect = smsService.verifyOTP("654321", testOTP);
    console.log(`✅ Correct OTP verification: ${isValidCorrect}`);
    console.log(`✅ Incorrect OTP verification: ${isValidIncorrect}\n`);

    // Test SMS sending (development mode)
    console.log("3️⃣ Testing SMS Sending:");
    const testPhone = "9876543210";
    const testOTPToSend = smsService.generateOTP(6);

    console.log(`📱 Sending OTP ${testOTPToSend} to ${testPhone}...`);
    const smsResult = await smsService.sendOTP(testPhone, testOTPToSend);

    if (smsResult.success) {
      console.log(`✅ SMS sent successfully!`);
      console.log(`   Message: ${smsResult.message}`);
      console.log(`   Return status: ${smsResult.return}`);
    } else {
      console.log(`❌ SMS sending failed: ${smsResult.message}`);
    }

    // Test custom message
    console.log("\n4️⃣ Testing Custom Message:");
    const customMessage =
      "Welcome to QwikBasket! Your account has been created successfully.";
    console.log(`📱 Sending custom message to ${testPhone}...`);
    const customResult = await smsService.sendCustomMessage(
      testPhone,
      customMessage
    );

    if (customResult.success) {
      console.log(`✅ Custom message sent successfully!`);
      console.log(`   Message: ${customResult.message}`);
    } else {
      console.log(`❌ Custom message sending failed: ${customResult.message}`);
    }

    console.log("\n🎉 All tests completed!");

    // Display environment status
    console.log("\n📋 Environment Status:");
    console.log(
      `   Fast2SMS API Key: ${
        process.env.FAST2SMS_API_KEY
          ? "✅ Configured"
          : "⚠️ Not configured (development mode)"
      }`
    );
    console.log(
      `   Fast2SMS Sender ID: ${
        process.env.FAST2SMS_SENDER_ID || "QWIKBK (default)"
      }`
    );

    if (!process.env.FAST2SMS_API_KEY) {
      console.log(
        "\n💡 Tip: Set FAST2SMS_API_KEY in your .env file to enable actual SMS sending"
      );
    }
  } catch (error) {
    console.error("❌ Test failed:", error.message);
    console.error("   Stack:", error.stack);
  }
}

// Run the test
testSMSService();
