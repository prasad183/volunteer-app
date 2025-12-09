# ⚡ QUICK FIX: Request Timeout Issue

## 🔴 The Problem

The app shows "Request timeout" because **the backend server is NOT running**.

## ✅ The Solution (2 Steps)

### Step 1: Start the Backend Server

**Option A: Double-click the file**
- Open `backend/start.bat` (double-click it)
- A window will open showing the server starting

**Option B: Use Command Line**
```bash
cd C:\Users\bhyri\Desktop\volunteer_app\backend
npm run dev
```

**You MUST see this message:**
```
🚀 Server running on port 5000
🌐 Server accessible at:
   - http://localhost:5000
   - http://127.0.0.1:5000
   - http://10.0.2.2:5000 (Android emulator)
```

### Step 2: Keep the Server Running

**IMPORTANT:** Keep the terminal/command window open!

- The server must stay running while you use the app
- If you close the window, the server stops
- You'll get timeout errors again

---

## ✅ Verify It's Working

### Test 1: Check Server
Open a new terminal and run:
```powershell
Invoke-WebRequest -Uri http://localhost:5000/health
```

Should return: `{"status":"OK","message":"Server is running"}`

### Test 2: Try the App
1. Make sure backend server is running (Step 1)
2. Open your React Native app
3. Enter phone number: `1234567890`
4. Tap "Send OTP"
5. Should work now! ✅

---

## 🐛 Still Not Working?

### Check 1: Is the server actually running?
```powershell
netstat -ano | findstr :5000
```
Should show port 5000 is LISTENING

### Check 2: Check the console logs
In the React Native console, you should see:
```
🌐 API Request: POST http://10.0.2.2:5000/api/auth/send-otp
📱 Platform: android, Base URL: http://10.0.2.2:5000/api
```

### Check 3: MongoDB Connection
If you see MongoDB errors, that's OK for testing!
- The server will still start
- OTP will still work (uses fixed OTP: 123456)
- You can set up MongoDB later

---

## 📋 Summary

1. ✅ **Start backend server:** `cd backend && npm run dev`
2. ✅ **Keep it running** (don't close the window)
3. ✅ **Test the app** - should work now!

---

## 💡 Pro Tip

**Use two terminal windows:**
- **Window 1:** Backend server (`cd backend && npm run dev`)
- **Window 2:** React Native app (`npm start`)

This way you can see logs from both!

---

**That's it! Start the server and try again!** 🚀

