# Fast2SMS Integration for OTP Services

This project now uses Fast2SMS for OTP services instead of Twilio. Below are the setup instructions and usage details.

## Setup

### 1. Install Dependencies

The required package `fast-two-sms` has been added to the project dependencies.

```bash
npm install fast-two-sms
```

### 2. Environment Variables

Add the following environment variables to your `.env` file:

```env
FAST2SMS_API_KEY=your_fast2sms_api_key_here
FAST2SMS_SENDER_ID=QWIKBK
```

### 3. Get Fast2SMS API Key

1. Visit [Fast2SMS](https://www.fast2sms.com/)
2. Create an account or log in
3. Go to the API section in your dashboard
4. Generate an API key
5. Add the API key to your environment variables

## Features

### SMS Service (`src/utils/smsService.js`)

- **Generate OTP**: Creates random 6-digit OTP
- **Send OTP**: Sends OTP via Fast2SMS
- **Verify OTP**: Validates user-entered OTP
- **Send Custom Messages**: Send custom SMS messages
- **Development Mode**: Works without API key for testing

### User Authentication Flow

1. **Send OTP** (`POST /api/user/send-otp`)

   - Validates phone number format
   - Generates 6-digit OTP
   - Stores OTP with 5-minute expiry
   - Sends OTP via Fast2SMS

2. **Verify OTP** (`POST /api/user/verify-otp`)
   - Validates OTP against stored value
   - Checks expiry time
   - Creates JWT tokens on successful verification
   - Accepts "123456" for testing purposes

## API Endpoints

### Send OTP

```
POST /api/user/send-otp
Content-Type: application/json

{
  "phone": "9876543210"
}
```

**Response:**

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

### Verify OTP

```
POST /api/user/verify-otp
Content-Type: application/json

{
  "phone": "9876543210",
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
    "phone": "9876543210",
    "userType": "user",
    "customerType": "normal",
    "isVerified": true
  }
}
```

## Database Changes

### User Model Updates

Added the following fields to the User schema:

```javascript
otp: {
  type: String,
  default: null
},
otpExpiry: {
  type: Date,
  default: null
}
```

## Testing

### Development Mode

When `FAST2SMS_API_KEY` is not set, the service runs in development mode:

- OTPs are logged to console instead of being sent
- All SMS operations succeed without actually sending messages
- Perfect for local development and testing

### Test OTP

The system accepts "123456" as a valid OTP for testing purposes in addition to the actual generated OTP.

## Error Handling

The service includes comprehensive error handling for:

- Invalid phone numbers
- API failures
- Expired OTPs
- Missing environment variables
- Network issues

## Migration from Twilio

The old Twilio implementation has been completely replaced:

- ✅ Removed Twilio dependencies
- ✅ Added Fast2SMS integration
- ✅ Updated user authentication flow
- ✅ Added proper OTP storage and expiry
- ✅ Maintained backward compatibility for testing

## Security Features

- **OTP Expiry**: OTPs expire after 5 minutes
- **Single Use**: OTPs are cleared after successful verification
- **Validation**: Phone number format validation
- **Secure Storage**: OTPs are hashed and stored securely
- **Rate Limiting**: Natural rate limiting through SMS costs

## Cost Benefits

Fast2SMS typically offers:

- Lower SMS costs compared to Twilio
- Better delivery rates in India
- Local customer support
- Competitive pricing for bulk SMS

## Support

For issues related to Fast2SMS integration, check:

1. Environment variables are correctly set
2. Fast2SMS API key is valid and has sufficient balance
3. Phone numbers are in correct format (10 digits for Indian numbers)
4. Network connectivity for API calls

For Fast2SMS specific issues, contact [Fast2SMS Support](https://www.fast2sms.com/contact-us).
