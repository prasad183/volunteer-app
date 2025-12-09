# Volunteer App Backend

Backend server for the Volunteer App built with Node.js, Express, and MongoDB.

## Features

- User authentication (Email/Password and Phone/OTP)
- JWT token-based authentication
- MongoDB database integration
- RESTful API endpoints

## Setup Instructions

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Configure Environment Variables

A `.env` file has been created in the `backend` directory with default values. You can customize it as needed:

**Option A: Use Local MongoDB (Default)**
- The `.env` file is already configured for local MongoDB
- Make sure MongoDB is installed and running on your system

**Option B: Use MongoDB Atlas (Cloud - Recommended for Quick Start)**
1. Sign up for free at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free cluster
3. Get your connection string
4. Update `MONGO_URI` in `.env` file:
   ```env
   MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/volunteer_app
   ```

**Environment Variables:**
- `MONGO_URI` - MongoDB connection string (already set for local)
- `JWT_SECRET` - Secret key for JWT tokens (already generated)
- `PORT` - Server port (default: 5000)
- `NODE_ENV` - Environment mode (development/production)

**Note:** The `.env` file is gitignored and won't be committed to version control. A `.env.example` template is provided for reference.

### 3. Start MongoDB

Make sure MongoDB is running on your system:

```bash
# On macOS with Homebrew
brew services start mongodb-community

# On Linux
sudo systemctl start mongod

# On Windows
# Start MongoDB service from Services panel
```

### 4. Run the Server

**Development mode (with auto-reload):**
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

The server will start on `http://localhost:5000` (or the port specified in `.env`)

## API Endpoints

### Authentication Routes (`/api/auth`)

#### Send OTP
- **POST** `/api/auth/send-otp`
- **Body:** `{ "phoneNumber": "1234567890" }`
- **Response:** `{ "success": true, "message": "OTP sent successfully", "otp": "123456" }` (otp only in development)

#### Verify OTP
- **POST** `/api/auth/verify-otp`
- **Body:** `{ "phoneNumber": "1234567890", "otp": "123456" }`
- **Response:** `{ "success": true, "token": "jwt_token", "user": {...} }`

#### Register User
- **POST** `/api/auth/register`
- **Body:** `{ "name": "John Doe", "email": "john@example.com", "password": "password123" }`
- **Response:** `{ "success": true, "token": "jwt_token", "user": {...} }`

#### Login User
- **POST** `/api/auth/login`
- **Body:** `{ "email": "john@example.com", "password": "password123" }`
- **Response:** `{ "success": true, "token": "jwt_token", "user": {...} }`

#### Get Current User (Protected)
- **GET** `/api/auth/me`
- **Headers:** `Authorization: Bearer <token>`
- **Response:** `{ "success": true, "user": {...} }`

### Health Check
- **GET** `/health`
- **Response:** `{ "status": "OK", "message": "Server is running" }`

## Testing the API

You can test the API using tools like:
- **Postman**
- **curl**
- **Thunder Client** (VS Code extension)

Example with curl:

```bash
# Health check
curl http://localhost:5000/health

# Send OTP
curl -X POST http://localhost:5000/api/auth/send-otp \
  -H "Content-Type: application/json" \
  -d '{"phoneNumber": "1234567890"}'

# Verify OTP
curl -X POST http://localhost:5000/api/auth/verify-otp \
  -H "Content-Type: application/json" \
  -d '{"phoneNumber": "1234567890", "otp": "123456"}'
```

## Database Schema

### User Model
```javascript
{
  name: String (required),
  email: String (unique, optional),
  phone: String (unique, optional),
  password: String (hashed),
  otp: String (temporary),
  otpExpires: Date,
  createdAt: Date,
  updatedAt: Date
}
```

## Troubleshooting

### MongoDB Connection Issues
- Ensure MongoDB is running: `mongosh` or `mongo`
- Check your `MONGO_URI` in `.env` file
- Verify MongoDB is accessible on the specified port (default: 27017)

### Port Already in Use
- Change the `PORT` in `.env` file
- Or kill the process using the port:
  ```bash
  # Find process
  lsof -i :5000
  # Kill process
  kill -9 <PID>
  ```

### JWT Secret Not Set
- The server will warn you if `JWT_SECRET` is not set
- Generate a secure secret and add it to `.env`

## Security Notes

- **Never commit `.env` file to version control**
- Use strong, random `JWT_SECRET` in production
- In production, configure CORS to allow only your frontend domain
- Implement rate limiting for OTP endpoints
- Use HTTPS in production
- Consider implementing SMS service (Twilio, AWS SNS) for OTP delivery

## Next Steps

- [ ] Integrate SMS service for OTP delivery (Twilio/AWS SNS)
- [ ] Add rate limiting
- [ ] Add request validation middleware
- [ ] Add logging service
- [ ] Add error tracking (Sentry)
- [ ] Add API documentation (Swagger)

