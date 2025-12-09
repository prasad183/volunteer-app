import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/userModel.js";
import auth from "../middleware/authMiddleware.js";

const router = express.Router();

// Helper function to generate 6-digit OTP
const generateOTP = (phoneNumber) => {
  // Always return 123456 for the test phone number 1234567890
  // This works even if the number has a country code prefix (e.g., 11234567890, +11234567890)
  const cleanPhone = phoneNumber ? phoneNumber.replace(/\D/g, '') : '';
  
  // Check if the phone number ends with 1234567890 (handles country codes)
  if (cleanPhone.endsWith('1234567890') || cleanPhone === '1234567890') {
    return '123456';
  }
  
  // In development mode, use fixed OTP for easier testing
  if (process.env.NODE_ENV === 'development' || process.env.USE_FIXED_OTP === 'true') {
    return '123456';
  }
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Send OTP to phone number
router.post("/send-otp", async (req, res) => {
  try {
    const { phoneNumber } = req.body;

    if (!phoneNumber) {
      return res.status(400).json({ message: "Phone number is required" });
    }

    // Remove any non-digit characters
    const cleanPhone = phoneNumber.replace(/\D/g, "");
    if (cleanPhone.length < 7) {
      return res.status(400).json({ message: "Invalid phone number" });
    }

    const otp = generateOTP(cleanPhone);
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Find or create user with this phone number
    let user = await User.findOne({ phone: cleanPhone });
    if (user) {
      user.otp = otp;
      user.otpExpires = otpExpires;
      await user.save();
    } else {
      user = await User.create({
        phone: cleanPhone,
        otp,
        otpExpires,
        name: `User ${cleanPhone}`,
      });
    }

    // TODO: Send OTP via SMS service (Twilio, AWS SNS, etc.)
    if (cleanPhone.endsWith('1234567890') || cleanPhone === '1234567890') {
      console.log(`🔐 OTP for ${cleanPhone}: ${otp} (Fixed OTP: 123456 for test number 1234567890)`);
    } else if (process.env.NODE_ENV === 'development') {
      console.log(`🔐 OTP for ${cleanPhone}: ${otp} (Development mode - fixed OTP: 123456)`);
    } else {
      console.log(`OTP for ${cleanPhone}: ${otp}`); // Remove in production
    }

    res.json({ 
      success: true, 
      message: "OTP sent successfully",
      // Return OTP for testing (always for 1234567890, or in development mode)
      otp: (cleanPhone.endsWith('1234567890') || cleanPhone === '1234567890' || process.env.NODE_ENV === 'development') ? otp : undefined
    });
  } catch (error) {
    console.error("Send OTP error:", error);
    res.status(500).json({ message: error.message || "Failed to send OTP" });
  }
});

// Verify OTP
router.post("/verify-otp", async (req, res) => {
  try {
    const { phoneNumber, otp } = req.body;

    if (!phoneNumber || !otp) {
      return res.status(400).json({ message: "Phone number and OTP are required" });
    }

    const cleanPhone = phoneNumber.replace(/\D/g, "");
    const user = await User.findOne({ phone: cleanPhone });

    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }

    if (!user.otp || user.otp !== otp) {
      return res.status(400).json({ message: "Invalid OTP" });
    }

    if (!user.otpExpires || new Date() > user.otpExpires) {
      return res.status(400).json({ message: "OTP has expired" });
    }

    // Clear OTP after successful verification
    user.otp = undefined;
    user.otpExpires = undefined;
    await user.save();

    // Generate JWT token
    if (!process.env.JWT_SECRET) {
      return res.status(500).json({ message: "Server configuration error" });
    }

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "30d",
    });

    res.json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        phone: user.phone,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("Verify OTP error:", error);
    res.status(500).json({ message: error.message || "Failed to verify OTP" });
  }
});

// Register user
router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email, and password are required" });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({ message: "Server configuration error" });
    }

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hashed });

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "30d",
    });

    res.json({ 
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      }
    });
  } catch (error) {
    console.error("Register error:", error);
    if (error.code === 11000) {
      return res.status(400).json({ message: "Email already exists" });
    }
    res.status(500).json({ message: error.message || "Registration failed" });
  }
});

// Login user
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    if (!user.password) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({ message: "Server configuration error" });
    }

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "30d",
    });

    res.json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: error.message || "Login failed" });
  }
});

// Protected route (get user info)
router.get("/me", auth(), async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password -otp -otpExpires");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    console.error("Get user error:", error);
    res.status(500).json({ message: error.message || "Failed to get user" });
  }
});

export default router;
