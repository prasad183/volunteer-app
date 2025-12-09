# Backend Server Startup Guide

## 🚀 Quick Start

### Option 1: Using npm (Recommended)
```bash
cd backend
npm run dev
```

### Option 2: Using the startup script (Windows)
Double-click `start-server.bat` or run:
```bash
cd backend
.\start-server.bat
```

### Option 3: Using PowerShell script
```powershell
cd backend
.\start-server.ps1
```

---

## ✅ Verify Server is Running

### Test Health Endpoint
```bash
# Using curl (if available)
curl http://localhost:5000/health

# Using PowerShell
Invoke-WebRequest -Uri http://localhost:5000/health
```

**Expected Response:**
```json
{
  "status": "OK",
  "message": "Server is running"
}
```

### Test API Endpoint
```powershell
$body = @{phoneNumber='1234567890'} | ConvertTo-Json
Invoke-WebRequest -Uri 'http://localhost:5000/api/auth/send-otp' -Method POST -Body $body -ContentType 'application/json'
```

---

## 🔧 Troubleshooting

### Issue: "Request timeout" in React Native app

**Possible Causes:**
1. Backend server not running
2. MongoDB not connected (server might have crashed)
3. Wrong API URL in React Native app
4. Firewall blocking connection

**Solutions:**

#### 1. Check if backend is running
```bash
# Check if port 5000 is in use
netstat -ano | findstr :5000

# Or test the health endpoint
Invoke-WebRequest -Uri http://localhost:5000/health
```

#### 2. Start the backend server
```bash
cd backend
npm run dev
```

You should see:
```
🚀 Server running on port 5000
✅ MongoDB connected
📝 Environment: development
```

#### 3. Check MongoDB connection

**If using local MongoDB:**
- Make sure MongoDB service is running
- Windows: Check Services panel for "MongoDB"
- Or start manually: `mongod`

**If using MongoDB Atlas:**
- Verify connection string in `.env` file
- Check if IP is whitelisted in Atlas dashboard
- Verify username/password are correct

**To test without MongoDB:**
- The server will now start even if MongoDB fails
- But API endpoints that need database will fail
- This is useful for testing the connection

#### 4. Verify API URL in React Native

**For Android Emulator:**
- Should be: `http://10.0.2.2:5000/api`
- This is already configured in `src/services/api.ts`

**For iOS Simulator:**
- Should be: `http://localhost:5000/api`
- Update `src/services/api.ts` if needed

**For Physical Device:**
- Use your computer's IP address
- Find IP: `ipconfig` (Windows) or `ifconfig` (Mac/Linux)
- Example: `http://192.168.1.100:5000/api`

#### 5. Check Firewall
- Make sure Windows Firewall allows Node.js
- Or temporarily disable firewall for testing

---

## 📋 Common Error Messages

| Error | Cause | Solution |
|-------|-------|----------|
| "Cannot connect to server" | Backend not running | Start backend: `npm run dev` |
| "Request timeout" | Backend not responding | Check if server is running, check MongoDB |
| "MongoDB connection error" | MongoDB not running | Start MongoDB or use MongoDB Atlas |
| "Port 5000 already in use" | Another process using port | Change PORT in .env or kill the process |
| "MONGO_URI is not set" | Missing .env file | Create .env file from .env.example |

---

## 🔍 Debugging Steps

1. **Check backend console:**
   - Look for error messages
   - Verify MongoDB connection status
   - Check if routes are registered

2. **Check React Native console:**
   - Look for API request logs
   - Check for network errors
   - Verify API URL being used

3. **Test endpoints manually:**
   ```powershell
   # Health check
   Invoke-WebRequest -Uri http://localhost:5000/health
   
   # Send OTP
   $body = @{phoneNumber='1234567890'} | ConvertTo-Json
   Invoke-WebRequest -Uri 'http://localhost:5000/api/auth/send-otp' -Method POST -Body $body -ContentType 'application/json'
   ```

4. **Check network connectivity:**
   - From Android emulator: `adb shell ping 10.0.2.2`
   - From your computer: `ping localhost`

---

## ✅ Success Indicators

When everything is working, you should see:

**Backend Console:**
```
🚀 Server running on port 5000
✅ MongoDB connected
📝 Environment: development
```

**React Native Console:**
```
🌐 API Request: POST http://10.0.2.2:5000/api/auth/send-otp
✅ API Success: {success: true, message: "OTP sent successfully", otp: "123456"}
```

**App Behavior:**
- Phone number input works
- "Send OTP" button shows loading state
- Success toast appears
- Navigates to OTP verification screen

---

## 🎯 Next Steps

1. ✅ Start backend server: `cd backend && npm run dev`
2. ✅ Verify health endpoint works
3. ✅ Test API endpoint manually
4. ✅ Check React Native app connection
5. ✅ Test full login flow

---

**Need Help?** Check the console logs for specific error messages!

