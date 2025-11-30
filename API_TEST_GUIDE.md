# API Testing for Fast2SMS Integration

You can test the new Fast2SMS OTP endpoints using any API testing tool like Postman, curl, or the REST Client extension in VS Code.

## Test Cases

### 1. Send OTP

```http
POST http://localhost:3000/api/user/send-otp
Content-Type: application/json

{
  "phone": "9876543210"
}
```

**Expected Response:**

```json
{
  "success": true,
  "message": "OTP sent successfully",
  "data": {
    "phone": "9876543210",
    "otpSent": true,
    "expiresIn": "5 minutes"
  }
}
```

### 2. Verify OTP (Test OTP)

```http
POST http://localhost:3000/api/user/verify-otp
Content-Type: application/json

{
  "phone": "9876543210",
  "code": "123456"
}
```

**Expected Response:**

```json
{
  "success": true,
  "message": "User verified successfully",
  "accessToken": "jwt_token_here",
  "refreshToken": "jwt_refresh_token_here",
  "user": {
    "id": "user_id",
    "phone": "9876543210",
    "userType": "user",
    "customerType": "normal",
    "isVerified": true
  }
}
```

### 3. Verify OTP (Actual OTP)

After receiving the actual OTP (check console logs in development mode), use it:

```http
POST http://localhost:3000/api/user/verify-otp
Content-Type: application/json

{
  "phone": "9876543210",
  "code": "actual_otp_here"
}
```

### Error Test Cases

#### Invalid Phone Number

```http
POST http://localhost:3000/api/user/send-otp
Content-Type: application/json

{
  "phone": "123"
}
```

#### Missing Fields

```http
POST http://localhost:3000/api/user/verify-otp
Content-Type: application/json

{
  "phone": "9876543210"
}
```

#### Expired OTP

Wait for 5 minutes after sending OTP, then try to verify:

```http
POST http://localhost:3000/api/user/verify-otp
Content-Type: application/json

{
  "phone": "9876543210",
  "code": "123456"
}
```

## Development Mode Testing

When `FAST2SMS_API_KEY` is not configured, the service runs in development mode:

1. OTPs are generated and logged to the console
2. No actual SMS is sent
3. Both the generated OTP and "123456" work for verification
4. Perfect for testing without API costs

## Production Setup

1. Get your Fast2SMS API key from https://www.fast2sms.com/
2. Add to your `.env` file:
   ```env
   FAST2SMS_API_KEY=your_actual_api_key_here
   FAST2SMS_SENDER_ID=QWIKBK
   ```
3. Restart your server
4. OTPs will now be sent via actual SMS

## Console Output During Development

When testing in development mode, you'll see output like:

```
FAST2SMS_API_KEY not found in environment variables
Development Mode: OTP 575448 would be sent to 9876543210
```

This confirms the integration is working and shows you the generated OTP for testing.
