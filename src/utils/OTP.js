// DEPRECATED: Use smsService.js instead for OTP functionality
// This file is kept for backward compatibility

const digits = "0123456789";

export function generateOTP(length = 6) {
  console.warn(
    "⚠️  DEPRECATED: generateOTP from OTP.js is deprecated. Use smsService.js instead"
  );
  let otp = "";
  for (let i = 0; i < length; i++) {
    otp += digits[Math.floor(Math.random() * 10)];
  }
  return otp;
}

export function verifyOTP(inputOtp, actualOtp) {
  console.warn(
    "⚠️  DEPRECATED: verifyOTP from OTP.js is deprecated. Use smsService.js instead"
  );
  return inputOtp === actualOtp;
}
