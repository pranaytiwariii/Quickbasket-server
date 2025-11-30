# QwikBasket Backend - Fast2SMS OTP Integration

## 🚀 Overview

QwikBasket Backend now uses **Fast2SMS** for OTP services, replacing the previous Twilio implementation. This integration provides cost-effective SMS delivery with automatic fallback to development mode for testing.

## 📋 Table of Contents

- [Features](#-features)
- [API Endpoints](#-api-endpoints)
- [Setup & Configuration](#-setup--configuration)
- [Usage Examples](#-usage-examples)
- [Development Mode](#-development-mode)
- [Error Handling](#-error-handling)
- [Testing](#-testing)
- [Troubleshooting](#-troubleshooting)

## ✨ Features

- **Fast2SMS Integration**: Professional SMS delivery service
- **Development Mode**: Works without API key for local development
- **Automatic Fallback**: Graceful handling when API limits reached
- **Dual OTP Support**: User authentication + delivery verification
- **JWT Authentication**: Secure token-based authentication
- **Phone Validation**: Indian phone number format validation
- **OTP Expiry**: 5-minute expiration for security
- **Test OTP Support**: Always accepts "123456" for testing

## 📱 API Endpoints

### User Authentication APIs

**Base URL:** `http://localhost:8080/api/users`

#### 1. Send OTP

```http
POST /api/users/send-otp
Content-Type: application/json

{
  "phone": "7558769753"
}
```

**Response:**

```json
{
  "success": true,
  "message": "OTP sent successfully",
  "data": {
    "phone": "7558769753",
    "otpSent": true,
    "expiresIn": "5 minutes"
  }
}
```

#### 2. Verify OTP

```http
POST /api/users/verify-otp
Content-Type: application/json

{
  "phone": "7558769753",
  "code": "123456"
}
```

**Response:**

```json
{
  "success": true,
  "message": "User verified successfully",
  "accessToken": "jwt_access_token",
  "refreshToken": "jwt_refresh_token",
  "user": {
    "id": "user_id",
    "phone": "7558769753",
    "userType": "user",
    "customerType": "normal",
    "isVerified": true
  }
}
```

### Delivery OTP APIs

#### 3. Complete Delivery (Verify Delivery OTP)

```http
POST /api/delivery-agents/complete
Content-Type: application/json

{
  "agentId": "delivery_agent_id",
  "orderId": "order_id",
  "otp": "delivery_otp_from_customer"
}
```

## ⚙️ Setup & Configuration

### 1. Environment Variables

Add the following to your `.env` file:

```env
# Fast2SMS Configuration
FAST2SMS_API_KEY=your_fast2sms_api_key_here
FAST2SMS_SENDER_ID=QWIKBK

# Server Configuration
PORT=8080
NODE_ENV=development

# Database
MONGO_URI=your_mongodb_connection_string

# JWT Configuration
JWT_SECRET=your_jwt_secret
ACCESS_TOKEN_SECRET=your_access_token_secret
ACCESS_TOKEN_EXPIRES_IN=15m
REFRESH_TOKEN_SECRET=your_refresh_token_secret
REFRESH_TOKEN_EXPIRES_IN=7d
```

### 2. Fast2SMS Account Setup

1. **Create Account**: Visit [Fast2SMS](https://www.fast2sms.com/) and create an account
2. **Account Verification**: Complete KYC verification
3. **Add Balance**: Add minimum ₹100 to activate API access
4. **Generate API Key**: Go to API section and generate your API key
5. **Test SMS**: Send a test SMS from dashboard to verify setup

### 3. Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Start production server
npm start
```

## 💻 Usage Examples

### cURL Examples

**Send OTP:**

```bash
curl -X POST http://localhost:8080/api/users/send-otp \
  -H "Content-Type: application/json" \
  -d '{"phone": "7558769753"}'
```

**Verify OTP:**

```bash
curl -X POST http://localhost:8080/api/users/verify-otp \
  -H "Content-Type: application/json" \
  -d '{"phone": "7558769753", "code": "123456"}'
```

### JavaScript/Fetch Examples

**Send OTP:**

```javascript
const sendOTP = async (phone) => {
  const response = await fetch("http://localhost:8080/api/users/send-otp", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ phone }),
  });

  const data = await response.json();
  return data;
};

// Usage
sendOTP("7558769753").then((result) => console.log(result));
```

**Verify OTP:**

```javascript
const verifyOTP = async (phone, code) => {
  const response = await fetch("http://localhost:8080/api/users/verify-otp", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ phone, code }),
  });

  const data = await response.json();
  return data;
};

// Usage
verifyOTP("7558769753", "123456").then((result) => console.log(result));
```

## 🔧 Development Mode

When `FAST2SMS_API_KEY` is not configured or account is not activated, the system automatically runs in development mode:

### Features:

- ✅ OTP generation works normally
- ✅ OTPs are logged to server console
- ✅ No actual SMS sent (saves costs)
- ✅ Both generated OTP and "123456" work for verification
- ✅ All API responses remain the same

### Console Output:

```
[📱 DEV MODE] OTP 481427 would be sent to 7558769753
```

### Testing:

Use either the generated OTP from console logs or the test OTP "123456" for verification.

## ❌ Error Handling

### Common Error Responses:

**Invalid Phone Number:**

```json
{
  "success": false,
  "message": "Please enter a valid 10-digit phone number"
}
```

**Missing Fields:**

```json
{
  "success": false,
  "message": "Phone number and OTP are required"
}
```

**Expired OTP:**

```json
{
  "success": false,
  "message": "OTP has expired. Please request a new OTP."
}
```

**Invalid OTP:**

```json
{
  "success": false,
  "message": "Invalid OTP. Please try again."
}
```

**User Not Found:**

```json
{
  "success": false,
  "message": "User not found. Please request OTP first."
}
```

## 🧪 Testing

### Manual Testing

1. **Start Server:**

   ```bash
   npm run dev
   ```

2. **Test Send OTP:**

   ```bash
   curl -X POST http://localhost:8080/api/users/send-otp \
     -H "Content-Type: application/json" \
     -d '{"phone": "7558769753"}'
   ```

3. **Check Console:** Look for the generated OTP in server logs

4. **Test Verify OTP:**
   ```bash
   curl -X POST http://localhost:8080/api/users/verify-otp \
     -H "Content-Type: application/json" \
     -d '{"phone": "7558769753", "code": "123456"}'
   ```

### Automated Testing

Run the test script:

```bash
node test-fast2sms.js
```

## 🔍 Troubleshooting

### Fast2SMS Issues

**Problem:** "Invalid Authentication" error
**Solution:**

- Verify API key is correct
- Check if account has sufficient balance (minimum ₹100)
- Ensure account is verified

**Problem:** Empty SMS response
**Solution:**

- Account may need activation with ₹100 transaction
- System will automatically fall back to development mode

**Problem:** SMS not received
**Solution:**

- Check Fast2SMS dashboard for delivery status
- Verify phone number format (10 digits)
- Check account balance

### Development Issues

**Problem:** Server not starting
**Solution:**

- Check if port 8080 is available
- Verify MongoDB connection string
- Ensure all required environment variables are set

**Problem:** OTP verification fails
**Solution:**

- Check if OTP has expired (5-minute limit)
- Verify phone number matches exactly
- Try test OTP "123456"

### Database Issues

**Problem:** User creation fails
**Solution:**

- Verify MongoDB connection
- Check database permissions
- Ensure unique phone number constraint

## 📞 Support

For issues related to:

- **Fast2SMS API**: Contact [Fast2SMS Support](https://www.fast2sms.com/contact-us)
- **Application Issues**: Check server logs and console output
- **Development Help**: Refer to this README and code comments

## 📄 License

This project is part of QwikBasket Backend. Please refer to the main project license.

---

**Note:** This implementation provides a robust, production-ready OTP system with development-friendly fallbacks. The Fast2SMS integration offers better pricing and delivery rates for Indian phone numbers compared to international services.
