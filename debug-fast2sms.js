import dotenv from "dotenv";

dotenv.config();

console.log("🔍 Fast2SMS Configuration Debug\n");

console.log("Environment Variables:");
console.log(
  "- FAST2SMS_API_KEY length:",
  process.env.FAST2SMS_API_KEY?.length || 0
);
console.log(
  "- FAST2SMS_API_KEY (first 10 chars):",
  process.env.FAST2SMS_API_KEY?.substring(0, 10) || "Not found"
);
console.log(
  "- FAST2SMS_API_KEY (last 10 chars):",
  process.env.FAST2SMS_API_KEY?.substring(-10) || "Not found"
);
console.log(
  "- FAST2SMS_SENDER_ID:",
  process.env.FAST2SMS_SENDER_ID || "Not set"
);

console.log("\n📋 Troubleshooting Checklist:");
console.log("1. ✅ API Key is present in .env file");
console.log("2. ❓ Check if API key is valid (Status: Invalid Authentication)");
console.log("3. ❓ Check Fast2SMS account balance");
console.log("4. ❓ Verify API key permissions");

console.log("\n🔧 Next Steps:");
console.log("1. Login to Fast2SMS dashboard: https://www.fast2sms.com/");
console.log('2. Go to "API" section');
console.log("3. Check if your API key is active and has SMS permissions");
console.log("4. Verify your account balance");
console.log("5. Generate a new API key if needed");
console.log(
  "6. Make sure the API key is copied correctly without extra spaces"
);

console.log("\n💡 Common Issues:");
console.log("- API key expired or deactivated");
console.log("- Insufficient account balance");
console.log("- API key doesn't have SMS permissions");
console.log("- Extra spaces or characters in API key");
console.log("- Account not verified on Fast2SMS");
