# Frontend-Backend Connection Guide

## ✅ Connection Status: COMPLETE

The frontend is now fully connected to the backend! All authentication flows now use real API calls.

---

## 🔄 What Was Changed

### 1. **LoginScreen** (`src/screens/LoginScreen.tsx`)
✅ **Updated:**
- Now calls `POST /api/auth/send-otp` API
- Sends phone number to backend
- Handles API responses and errors
- Shows loading state during API call
- Proper error handling for network issues

### 2. **LoginScreen2** (`src/screens/LoginScreen2.tsx`)
✅ **Updated:**
- Now calls `POST /api/auth/verify-otp` API
- Sends phone number and OTP to backend
- Receives and stores JWT token
- Sets token in API service for authenticated requests
- Stores user data from backend response
- Proper error handling

### 3. **useAuth Hook** (`src/hooks/useAuth.ts`)
✅ **Updated:**
- Loads stored token on app startup
- Verifies token validity by calling `/api/auth/me`
- Updates user data from backend
- Login function now uses real API (`POST /api/auth/login`)
- Logout clears token from storage and API service
- Proper token management

### 4. **API Service** (`src/services/api.ts`)
✅ **Already Configured:**
- Base URL: `http://10.0.2.2:5000/api` (Android emulator)
- Token management working
- Error handling in place

---

## 🔌 API Endpoints Used

### **Authentication Flow:**

1. **Send OTP**
   ```
   POST /api/auth/send-otp
   Body: { phoneNumber: "1234567890" }
   Response: { success: true, message: "OTP sent successfully", otp: "123456" }
   ```

2. **Verify OTP**
   ```
   POST /api/auth/verify-otp
   Body: { phoneNumber: "1234567890", otp: "123456" }
   Response: { success: true, token: "jwt_token", user: {...} }
   ```

3. **Get Current User** (Protected)
   ```
   GET /api/auth/me
   Headers: { Authorization: "Bearer jwt_token" }
   Response: { success: true, user: {...} }
   ```

4. **Email/Password Login** (Optional)
   ```
   POST /api/auth/login
   Body: { email: "user@example.com", password: "password" }
   Response: { success: true, token: "jwt_token", user: {...} }
   ```

---

## 🚀 How to Test

### **Prerequisites:**
1. Backend server must be running on port 5000
2. MongoDB must be connected
3. Environment variables set:
   - `MONGO_URI` - MongoDB connection string
   - `JWT_SECRET` - Secret key for JWT tokens

### **Testing Steps:**

1. **Start Backend:**
   ```bash
   cd backend
   npm install
   # Create .env file with MONGO_URI and JWT_SECRET
   npm start
   ```

2. **Start React Native App:**
   ```bash
   npm start
   # Then run on Android emulator or iOS simulator
   ```

3. **Test OTP Flow:**
   - Enter phone number on LoginScreen
   - Tap "Send OTP"
   - Check backend console for OTP (in development mode)
   - Enter OTP on LoginScreen2
   - Tap "Verify & Login"
   - Should navigate to HomeScreen on success

---

## 📱 Platform-Specific Configuration

### **Android Emulator:**
- ✅ Uses `http://10.0.2.2:5000/api` (default)
- This is correct for Android emulator

### **iOS Simulator:**
- ⚠️ May need to change to `http://localhost:5000/api`
- Update `src/services/api.ts` if needed

### **Physical Device:**
- ⚠️ Need to use your computer's IP address
- Example: `http://192.168.1.100:5000/api`
- Find IP: `ipconfig` (Windows) or `ifconfig` (Mac/Linux)

---

## 🔧 Troubleshooting

### **Issue: "Network error" or "Failed to send OTP"**

**Solutions:**
1. Check if backend is running: `curl http://localhost:5000/health`
2. Check backend logs for errors
3. Verify MongoDB connection
4. Check CORS settings in backend
5. For Android emulator, ensure using `10.0.2.2` not `localhost`

### **Issue: "Invalid OTP"**

**Solutions:**
1. Check backend console for generated OTP
2. Ensure OTP is entered within 10 minutes
3. Verify phone number format matches

### **Issue: Token not persisting**

**Solutions:**
1. Check AsyncStorage permissions
2. Verify token is being stored: `await storage.getItem('token')`
3. Check if token is being set in API service

### **Issue: "Unauthorized" on protected routes**

**Solutions:**
1. Verify token is stored correctly
2. Check token is being sent in Authorization header
3. Verify JWT_SECRET matches between app restarts
4. Check token expiry (default: 30 days)

---

## 📝 Development Notes

### **OTP in Development:**
- Backend returns OTP in response for development mode
- Check backend console or API response for OTP
- In production, OTP should be sent via SMS (not implemented yet)

### **Token Storage:**
- JWT tokens stored in AsyncStorage
- Token automatically included in API requests
- Token verified on app startup

### **Error Handling:**
- Network errors show user-friendly messages
- API errors display backend error messages
- Loading states prevent duplicate requests

---

## ✅ What's Working

- ✅ Phone number validation
- ✅ OTP sending to backend
- ✅ OTP verification
- ✅ JWT token storage and management
- ✅ Automatic token inclusion in requests
- ✅ User data persistence
- ✅ Session restoration on app restart
- ✅ Logout functionality
- ✅ Error handling
- ✅ Loading states

---

## ⚠️ Known Limitations

1. **SMS Not Implemented:** OTP is logged to console, not sent via SMS
2. **iOS Simulator:** May need URL adjustment for localhost
3. **Physical Device:** Requires computer IP address configuration
4. **No Token Refresh:** Tokens expire after 30 days (need to re-login)

---

## 🎯 Next Steps

1. **Implement SMS Service:**
   - Integrate Twilio or AWS SNS
   - Send OTP via SMS instead of console

2. **Add Token Refresh:**
   - Implement refresh token logic
   - Auto-refresh before expiry

3. **Platform Detection:**
   - Auto-detect platform and set correct API URL
   - Support for iOS simulator and physical devices

4. **Add More API Calls:**
   - Connect other screens to backend
   - Tasks, profile updates, etc.

---

**Connection Complete!** 🎉

The frontend is now fully connected to the backend. All authentication flows use real API calls and JWT tokens are properly managed.

