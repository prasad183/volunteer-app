# 🔧 Fix: "Request timeout" Error

## ✅ Backend Server Status

**Good News:** The backend server IS running and working! ✅

I tested it and it responds correctly:
```json
{"success":true,"message":"OTP sent successfully","otp":"123456"}
```

## 🔴 The Problem

The Android emulator can't connect to the backend server at `http://10.0.2.2:5000`.

## ✅ Solutions

### Solution 1: Restart Backend Server (Recommended)

The server needs to be restarted to bind to all network interfaces:

1. **Stop the current backend server** (if running):
   - Press `Ctrl+C` in the terminal where it's running

2. **Start it again:**
   ```bash
   cd C:\Users\bhyri\Desktop\volunteer_app\backend
   npm run dev
   ```

3. **Verify it shows:**
   ```
   🚀 Server running on port 5000
   🌐 Server accessible at:
      - http://localhost:5000
      - http://127.0.0.1:5000
      - http://10.0.2.2:5000 (Android emulator)
   ```

### Solution 2: Use Your Computer's IP Address

If `10.0.2.2` still doesn't work:

1. **Find your IP address:**
   ```powershell
   ipconfig
   ```
   Look for "IPv4 Address" (e.g., `192.168.1.100`)

2. **Update API URL in `src/services/api.ts`:**
   ```typescript
   if (Platform.OS === 'android') {
     return 'http://YOUR_IP_ADDRESS:5000/api'; // e.g., 'http://192.168.1.100:5000/api'
   }
   ```

3. **Restart React Native app**

### Solution 3: Check Firewall

Windows Firewall might be blocking the connection:

1. Open Windows Defender Firewall
2. Click "Allow an app or feature through Windows Firewall"
3. Make sure Node.js is allowed
4. Or temporarily disable firewall for testing

## 🎯 Quick Test

After restarting the backend, test the connection:

```powershell
# Test from your computer
Invoke-WebRequest -Uri http://localhost:5000/health

# Should return: {"status":"OK","message":"Server is running"}
```

## ✅ What I Fixed

1. **Improved error messages** - Shorter, clearer error text
2. **Fixed duplicate errors** - Error now shows only once (in toast and error container, not in input field)
3. **Better error handling** - Network errors are handled separately from validation errors

## 📋 Checklist

- [ ] Backend server is running (`npm run dev` in backend folder)
- [ ] Server shows it's listening on `0.0.0.0:5000`
- [ ] Health endpoint works: `http://localhost:5000/health`
- [ ] Try the app again

---

**Most likely fix:** Just restart the backend server! The code changes are already in place.

