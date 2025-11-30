import axios from "axios";

async function testOTP() {
  try {
    console.log("Testing OTP API...");

    // Test Send OTP
    const sendResponse = await axios.post(
      "http://localhost:8080/api/users/send-otp",
      {
        phone: "7558769753",
      }
    );

    console.log("✅ Send OTP Success:", sendResponse.data);

    // Test Verify OTP
    const verifyResponse = await axios.post(
      "http://localhost:8080/api/users/verify-otp",
      {
        phone: "7558769753",
        code: "123456",
      }
    );

    console.log("✅ Verify OTP Success:", verifyResponse.data);
  } catch (error) {
    console.error("❌ Test failed:", error.response?.data || error.message);
  }
}

testOTP();
