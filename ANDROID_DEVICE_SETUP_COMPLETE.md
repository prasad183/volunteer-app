# ✅ Android Device Setup Complete!

## 🎉 What I Fixed

Your backend server is now running and configured to work with your physical Android device!

### Issues Resolved:
1. ✅ **Missing `.env` file** - Created with proper configuration
2. ✅ **Backend server not running** - Started successfully on port 5000
3. ✅ **Wrong IP address** - Updated to your computer's IP: `10.21.42.40`
4. ✅ **API configuration** - Updated both `axios.js` and `api.ts`

---

## 🚀 Backend Server Status

✅ **Server is RUNNING** on `http://10.21.42.40:5000`

The server is currently running in the background. You can verify it by opening:
- http://localhost:5000/health in your browser

---

## 📱 Important: One More Step Required!

### Add Windows Firewall Rule (REQUIRED)

Your Windows Firewall might be blocking connections from your Android device. You need to add a firewall rule:

#### Option A: Run the Script (Easiest)

1. **Right-click PowerShell** and select **"Run as Administrator"**
2. Navigate to backend folder:
   ```powershell
   cd C:\Users\bhyri\Desktop\volunteer_app\backend
   ```
3. Run the firewall script:
   ```powershell
   .\add-firewall-rule.ps1
   ```

#### Option B: Manual Configuration

1. Open **Windows Defender Firewall with Advanced Security**
2. Click **"Inbound Rules"** → **"New Rule"**
3. Select **"Port"** → Next
4. Select **"TCP"** and enter **"5000"** → Next
5. Select **"Allow the connection"** → Next
6. Apply to **all profiles** → Next
7. Name it **"Node.js Server Port 5000"** → Finish

---

## 📋 Network Requirements Checklist

Make sure:
- ✅ Your computer and Android device are on the **SAME Wi-Fi network**
- ✅ Windows Firewall rule is added (see above)
- ✅ Backend server is running (already started)
- ✅ IP address in app matches your computer's IP

---

## 🔄 Testing the Connection

### Step 1: Verify Backend is Running

Open your browser and go to:
```
http://localhost:5000/health
```

You should see:
```json
{"status":"OK","message":"Server is running"}
```

### Step 2: Test from Your Android Device

1. **Restart your React Native app** to load the new configuration:
   - Stop the app completely
   - Clear Metro bundler cache: `npm start -- --reset-cache`
   - Rebuild the app or reload it

2. **Try to send OTP**:
   - Enter your phone number
   - Click "Send OTP"
   - The app should connect successfully!

---

## 🔍 Current Configuration

### Backend Server:
- **URL**: http://10.21.42.40:5000
- **Port**: 5000
- **Status**: ✅ Running
- **MongoDB**: Local (mongodb://localhost:27017/volunteer_app)

### Frontend API Configuration:
- **axios.js**: Updated to `http://10.21.42.40:5000/api`
- **api.ts**: Updated to use IP `10.21.42.40`
- **Timeout**: 10 seconds

---

## 🛠️ Troubleshooting

### Issue: Still getting "Request Timeout"

**Solution 1: Check Same Network**
- Make sure your phone and computer are on the same Wi-Fi
- Open Settings → Wi-Fi on your phone and computer
- Both should show the same network name

**Solution 2: Restart Everything**
```bash
# In the root directory
npm start -- --reset-cache

# On your Android device
- Force stop the app
- Clear app cache (Settings → Apps → Volunteer App → Storage → Clear Cache)
- Restart the app
```

**Solution 3: Check Firewall**
- Make sure you added the firewall rule (see above)
- Try temporarily disabling Windows Firewall to test

**Solution 4: Verify IP Address**
```powershell
# Get your current IP address
ipconfig | findstr IPv4
```
If your IP changed, update it in:
- `src/api/axios.js`
- `src/services/api.ts`

### Issue: "Network Error" or "Cannot Connect to Server"

**Check if backend is running:**
```powershell
cd backend
npm start
```

**Check if port 5000 is accessible:**
- Open browser: http://localhost:5000/health
- Should see: {"status":"OK","message":"Server is running"}

### Issue: MongoDB Connection Error

The server will run even without MongoDB (for testing). But if you see MongoDB errors:

**Option 1: Install MongoDB locally**
- Download from: https://www.mongodb.com/try/download/community
- Install and start the service

**Option 2: Use MongoDB Atlas (Recommended)**
1. Sign up at https://www.mongodb.com/cloud/atlas
2. Create a free cluster
3. Get connection string
4. Update `backend/.env`:
   ```
   MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/volunteer_app
   ```

---

## 📝 To Restart Backend Server in the Future

### Quick Start (Recommended):
```powershell
cd C:\Users\bhyri\Desktop\volunteer_app\backend
.\start-server.ps1
```

### Or manually:
```powershell
cd C:\Users\bhyri\Desktop\volunteer_app\backend
npm start
```

The server will automatically use the `.env` file you created.

---

## 🎯 Next Steps

1. ✅ Backend is running
2. ⚠️ Add Windows Firewall rule (see above)
3. 🔄 Restart your React Native app
4. 📱 Test sending OTP from your Android device
5. 🎉 It should work!

---

## 💡 Quick Reference

| Item | Value |
|------|-------|
| Your Computer IP | `10.21.42.40` |
| Backend URL | `http://10.21.42.40:5000` |
| API Base URL | `http://10.21.42.40:5000/api` |
| Health Check | `http://localhost:5000/health` |
| Port | `5000` |

---

## 📞 Need Help?

If you're still having issues:

1. Check backend logs in the terminal where it's running
2. Check app logs in Metro bundler
3. Make sure both are on the same Wi-Fi network
4. Verify firewall rule is added
5. Try restarting both backend and app

---

**Note**: Your backend server is currently running in the background. If you restart your computer, you'll need to start it again using the commands above.

