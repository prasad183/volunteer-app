# 🚀 START THE BACKEND SERVER

## ⚠️ IMPORTANT: Backend Server Must Be Running!

The timeout error happens because **the backend server is not running**.

---

## ✅ Quick Start (3 Steps)

### Step 1: Open a Terminal/Command Prompt

### Step 2: Navigate to Backend Folder
```bash
cd C:\Users\bhyri\Desktop\volunteer_app\backend
```

### Step 3: Start the Server
```bash
npm run dev
```

**You should see:**
```
🚀 Server running on port 5000
🌐 Server accessible at:
   - http://localhost:5000
   - http://127.0.0.1:5000
   - http://10.0.2.2:5000 (Android emulator)
✅ MongoDB connected (or warning if not connected)
```

---

## 🔧 Alternative: Use the Startup Script

### Windows Batch File:
Double-click: `backend/start-server.bat`

### PowerShell:
```powershell
cd backend
.\start-server.ps1
```

---

## ✅ Verify Server is Running

### Test 1: Check Health Endpoint
Open a new terminal and run:
```powershell
Invoke-WebRequest -Uri http://localhost:5000/health
```

**Expected:** `{"status":"OK","message":"Server is running"}`

### Test 2: Check Port
```powershell
netstat -ano | findstr :5000
```

**Expected:** Should show port 5000 is LISTENING

---

## 🐛 Troubleshooting

### "npm: command not found"
- Install Node.js from https://nodejs.org/
- Restart your terminal after installation

### "Cannot find module"
```bash
cd backend
npm install
npm run dev
```

### "Port 5000 already in use"
- Another process is using port 5000
- Change PORT in `backend/.env` file
- Or kill the process using port 5000

### "MongoDB connection error"
- The server will still start (we fixed this!)
- But API endpoints that need database will fail
- For testing OTP, you can use MongoDB Atlas (free) or install local MongoDB

---

## 📋 Checklist

Before testing the React Native app:

- [ ] Backend server is running (`npm run dev` in backend folder)
- [ ] You see "🚀 Server running on port 5000" in console
- [ ] Health endpoint works: `http://localhost:5000/health`
- [ ] Port 5000 is listening (check with `netstat`)

---

## 🎯 Keep the Server Running

**IMPORTANT:** Keep the terminal window open while testing the app!

The server must be running in the background. If you close the terminal, the server stops.

---

## 💡 Pro Tip

Open **two terminal windows**:
1. **Terminal 1:** Backend server (`cd backend && npm run dev`)
2. **Terminal 2:** React Native app (`npm start`)

This way you can see logs from both!

---

**Once the server is running, try the app again!** 🚀

