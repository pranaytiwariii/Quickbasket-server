import pkg from "fast-two-sms";
const { sendMessage, getWalletBalance } = pkg;
import dotenv from "dotenv";

dotenv.config();

async function testFast2SMS() {
  try {
    console.log("Testing Fast2SMS configuration...");
    console.log("API Key configured:", !!process.env.FAST2SMS_API_KEY);
    console.log("Sender ID:", process.env.FAST2SMS_SENDER_ID);

    // Test wallet balance first
    console.log("\n--- Testing Wallet Balance ---");
    try {
      const balanceOptions = {
        authorization: process.env.FAST2SMS_API_KEY,
      };
      const balanceResponse = await getWalletBalance(balanceOptions);
      console.log(
        "Wallet Balance Response:",
        JSON.stringify(balanceResponse, null, 2)
      );
    } catch (balanceError) {
      console.log("❌ Wallet Balance Error:", balanceError.message);
    }

    // Test sending message
    console.log("\n--- Testing Send Message ---");
    const options = {
      authorization: process.env.FAST2SMS_API_KEY,
      message: "Test OTP: 123456. This is a test message from QwikBasket.",
      numbers: ["7558769753"],
      sender_id: process.env.FAST2SMS_SENDER_ID || "QWIKBK",
    };

    console.log(
      "Sending test message with options:",
      JSON.stringify(options, null, 2)
    );

    const response = await sendMessage(options);
    console.log("Fast2SMS Response:", JSON.stringify(response, null, 2));

    if (response && response.return) {
      console.log("✅ SUCCESS: SMS sent successfully!");
    } else {
      console.log("❌ FAILED: SMS not sent");
      console.log("Error:", response?.message || "No error message");
    }
  } catch (error) {
    console.error("❌ ERROR:", error.message);
    console.error("Full error:", error);
  }
}

testFast2SMS();
