# Testing Backend Connection

## ✅ Backend Server Status

The backend server **IS running** and working correctly! ✅

**Test Results:**
- ✅ Health endpoint: Working
- ✅ API endpoint: Working
- ✅ Server responding on port 5000

---

## 🔍 Why "Request Timeout" in React Native?

The timeout is happening because the **Android emulator** can't reach the backend server at `http://10.0.2.2:5000`.

### Common Causes:

1. **Server not binding to all interfaces**
   - ✅ **FIXED**: Server now binds to `0.0.0.0` to accept connections from emulator

2. **Android emulator network issue**
   - The emulator uses `10.0.2.2` to reach the host machine
   - This should work automatically, but sometimes needs verification

3. **Firewall blocking connection**
   - Windows Firewall might be blocking Node.js
   - Check firewall settings

---

## 🚀 Solution Steps

### Step 1: Restart Backend Server

The server code has been updated to bind to all interfaces. **Restart the server:**

```bash
cd backend
npm run dev
```

You should now see:
```
🚀 Server running on port 5000
🌐 Server accessible at:
   - http://localhost:5000
   - http://127.0.0.1:5000
   - http://10.0.2.2:5000 (Android emulator)
```

### Step 2: Verify Server is Accessible

**From your computer:**
```powershell
# Test localhost
Invoke-WebRequest -Uri http://localhost:5000/health

# Test 127.0.0.1
Invoke-WebRequest -Uri http://127.0.0.1:5000/health
```

**From Android emulator (if you have adb):**
```bash
adb shell
curl http://10.0.2.2:5000/health
```

### Step 3: Check Firewall

**Windows Firewall:**
1. Open Windows Defender Firewall
2. Click "Allow an app or feature through Windows Firewall"
3. Make sure Node.js is allowed (or allow port 5000)

**Or temporarily disable firewall for testing:**
- Only for testing purposes!

### Step 4: Test from React Native App

1. Make sure backend server is running (restarted with new code)
2. Open React Native app
3. Enter phone number: `1234567890`
4. Tap "Send OTP"
5. Check console logs for connection status

---

## 🔧 Alternative: Use Your Computer's IP Address

If `10.0.2.2` still doesn't work, you can use your computer's IP address:

### Find Your IP Address:
```powershell
# Windows
ipconfig

# Look for "IPv4 Address" under your network adapter
# Example: 192.168.1.100
```

### Update React Native API URL:

Edit `src/services/api.ts`:
```typescript
const API_BASE_URL = __DEV__ 
  ? 'http://YOUR_IP_ADDRESS:5000/api' // e.g., 'http://192.168.1.100:5000/api'
  : 'https://api.volunteerapp.com';
```

**Note:** This works for physical devices too!

---

## 📋 Quick Checklist

- [ ] Backend server is running (`npm run dev` in backend folder)
- [ ] Server shows it's listening on `0.0.0.0:5000`
- [ ] Health endpoint works: `http://localhost:5000/health`
- [ ] API endpoint works: `http://localhost:5000/api/auth/send-otp`
- [ ] Firewall allows Node.js or port 5000
- [ ] React Native app is using correct API URL
- [ ] Restart React Native app after changes

---

## 🐛 Still Not Working?

### Debug Steps:

1. **Check backend console:**
   - Are there any error messages?
   - Does it show "Server running on port 5000"?
   - Does it show the network interfaces?

2. **Check React Native console:**
   - Look for: `🌐 API Request: POST http://10.0.2.2:5000/api/auth/send-otp`
   - Look for error messages
   - Check if timeout happens immediately or after 10 seconds

3. **Test network connectivity:**
   ```bash
   # From Android emulator (if you have adb)
   adb shell ping 10.0.2.2
   ```

4. **Try using localhost instead:**
   - For iOS simulator, use `http://localhost:5000/api`
   - Update `src/services/api.ts` temporarily to test

---

## ✅ Expected Behavior

**When working correctly:**

**Backend Console:**
```
🚀 Server running on port 5000
✅ MongoDB connected
🌐 Server accessible at:
   - http://localhost:5000
   - http://127.0.0.1:5000
   - http://10.0.2.2:5000 (Android emulator)
```

**React Native Console:**
```
🌐 API Request: POST http://10.0.2.2:5000/api/auth/send-otp
✅ API Success: {success: true, message: "OTP sent successfully", otp: "123456"}
```

**App:**
- Shows success toast
- Navigates to OTP screen
- No timeout errors

---

**Next Step:** Restart your backend server with the updated code, then try the app again!

