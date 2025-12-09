# Physical Device Setup Guide

## ✅ Your Computer's IP Address

**Your IP Address:** `10.218.238.40`

This has been configured in the app for physical device connections.

---

## 🔧 API URL Configuration

The API service has been updated to use your computer's IP address for physical devices.

### Current Configuration:
- **Physical Device (Android/iOS):** `http://10.218.238.40:5000/api`
- **Android Emulator:** `http://10.0.2.2:5000/api` (commented out)
- **iOS Simulator:** `http://localhost:5000/api` (commented out)

---

## 📱 How to Switch Between Physical Device and Emulator

### For Physical Device (Current Setup):
The code in `src/services/api.ts` is already configured for physical device:
```typescript
return `http://${COMPUTER_IP}:5000/api`; // Physical device
```

### For Android Emulator:
If you want to use Android emulator instead, edit `src/services/api.ts`:
```typescript
// Comment out the physical device line:
// return `http://${COMPUTER_IP}:5000/api`; // Physical device

// Uncomment the emulator line:
return 'http://10.0.2.2:5000/api'; // Android emulator
```

### For iOS Simulator:
If you want to use iOS simulator, edit `src/services/api.ts`:
```typescript
// Comment out the physical device line:
// return `http://${COMPUTER_IP}:5000/api`; // Physical device

// Uncomment the simulator line:
return 'http://localhost:5000/api'; // iOS simulator
```

---

## 🔄 If Your IP Address Changes

If your computer's IP address changes (e.g., connecting to a different network), update it:

1. **Find your new IP address:**
   ```bash
   # Windows
   ipconfig | findstr IPv4
   
   # Mac/Linux
   ifconfig | grep "inet "
   # or
   ip addr | grep "inet "
   ```

2. **Update `src/services/api.ts`:**
   ```typescript
   const COMPUTER_IP = 'YOUR_NEW_IP_ADDRESS'; // e.g., '192.168.1.100'
   ```

3. **Restart the React Native app**

---

## ✅ Testing the Connection

### 1. Make sure backend is running:
```bash
cd backend
npm run dev
```

You should see:
```
🚀 Server running on port 5000
🌐 Server accessible at:
   - http://localhost:5000
   - http://127.0.0.1:5000
   - http://10.0.2.2:5000 (Android emulator)
```

### 2. Test from your computer:
```powershell
Invoke-WebRequest -Uri http://10.218.238.40:5000/health
```

Should return: `{"status":"OK","message":"Server is running"}`

### 3. Test from your phone:
- Make sure your phone is on the same Wi-Fi network as your computer
- Open a browser on your phone and go to: `http://10.218.238.40:5000/health`
- Should see: `{"status":"OK","message":"Server is running"}`

---

## 🔥 Firewall Settings

Make sure Windows Firewall allows connections on port 5000:

1. Open Windows Defender Firewall
2. Click "Allow an app or feature through Windows Firewall"
3. Make sure Node.js is allowed
4. Or add a rule to allow port 5000

---

## 📋 Checklist

- [x] Backend server running on port 5000
- [x] IP address configured: `10.218.238.40`
- [x] API service updated for physical device
- [ ] Phone and computer on same Wi-Fi network
- [ ] Firewall allows port 5000
- [ ] Test connection from phone browser

---

## 🎯 Next Steps

1. **Make sure your phone and computer are on the same Wi-Fi network**
2. **Test the connection** from your phone's browser
3. **Try the app** - it should now connect to the backend!

---

**Your app is now configured for physical device!** 🎉

