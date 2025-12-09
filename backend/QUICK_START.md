# Quick Start Guide

## 🚀 Get Started in 3 Steps

### Step 1: Install Dependencies
```bash
cd backend
npm install
```

### Step 2: Verify Environment Setup
```bash
npm run setup
```

This will verify that all environment variables are configured correctly.

### Step 3: Start the Server

**Option A: Development Mode (with auto-reload)**
```bash
npm run dev
```

**Option B: Production Mode**
```bash
npm start
```

The server will start on `http://localhost:5000`

---

## 📋 Environment Variables

The `.env` file is already created with default values:

- ✅ **MONGO_URI**: `mongodb://localhost:27017/volunteer_app` (local MongoDB)
- ✅ **JWT_SECRET**: Auto-generated secure key
- ✅ **PORT**: `5000`
- ✅ **NODE_ENV**: `development`

### Using MongoDB Atlas (Cloud) Instead?

1. Sign up at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) (free tier available)
2. Create a cluster and get your connection string
3. Update `MONGO_URI` in `.env`:
   ```
   MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/volunteer_app
   ```

---

## ✅ Verify Connection

### Test Backend Health
```bash
curl http://localhost:5000/health
```

Expected response:
```json
{
  "status": "OK",
  "message": "Server is running"
}
```

### Test from React Native App

The app is already configured to connect to:
- **Android Emulator**: `http://10.0.2.2:5000/api`
- **iOS Simulator**: Update to `http://localhost:5000/api` in `src/services/api.ts`
- **Physical Device**: Use your computer's IP address

---

## 🔧 Troubleshooting

### MongoDB Connection Error
- **Local MongoDB**: Make sure MongoDB is running
  - Windows: Check Services panel
  - Mac: `brew services start mongodb-community`
  - Linux: `sudo systemctl start mongod`

- **MongoDB Atlas**: 
  - Check your connection string
  - Whitelist your IP address in Atlas dashboard
  - Verify username/password are correct

### Port Already in Use
- Change `PORT` in `.env` file
- Or kill the process using port 5000

### Environment Variables Not Loading
- Make sure `.env` file exists in `backend/` directory
- Run `npm run setup` to verify configuration

---

## 📱 Testing the App

1. Start the backend server: `npm run dev`
2. Start the React Native app: `npm start` (from root directory)
3. Test the login flow:
   - Enter phone number
   - Check backend console for OTP (in development mode)
   - Enter OTP to verify

---

## 🎯 Next Steps

- [ ] Set up MongoDB (local or Atlas)
- [ ] Start the backend server
- [ ] Test API endpoints
- [ ] Connect from React Native app
- [ ] (Optional) Set up SMS service for OTP delivery

---

**Need Help?** Check the main [README.md](./README.md) for detailed documentation.

