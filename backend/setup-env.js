/**
 * Setup script to verify environment variables
 * Run: node setup-env.js
 */

import fs from "fs";
import path from "path";
import crypto from "crypto";
import dotenv from "dotenv";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const envPath = path.join(__dirname, ".env");
const envExamplePath = path.join(__dirname, ".env.example");

console.log('🔧 Environment Setup Verification\n');

// Check if .env exists
if (!fs.existsSync(envPath)) {
  console.log('❌ .env file not found!');
  console.log('📝 Creating .env file from .env.example...\n');
  
  if (fs.existsSync(envExamplePath)) {
    // Copy .env.example to .env
    const exampleContent = fs.readFileSync(envExamplePath, 'utf8');
    let envContent = exampleContent;
    
    // Generate a new JWT secret if it's the default placeholder
    if (envContent.includes('your-super-secret-jwt-key-change-this-in-production')) {
      const jwtSecret = crypto.randomBytes(32).toString('hex');
      envContent = envContent.replace(
        'JWT_SECRET=your-super-secret-jwt-key-change-this-in-production',
        `JWT_SECRET=${jwtSecret}`
      );
      console.log('✅ Generated new JWT_SECRET');
    }
    
    fs.writeFileSync(envPath, envContent);
    console.log('✅ .env file created!\n');
  } else {
    console.log('❌ .env.example not found. Please create .env manually.');
    process.exit(1);
  }
}

// Load and verify .env
dotenv.config();

console.log('📋 Environment Variables Status:\n');

const requiredVars = {
  'MONGO_URI': process.env.MONGO_URI,
  'JWT_SECRET': process.env.JWT_SECRET,
  'PORT': process.env.PORT || '5000',
  'NODE_ENV': process.env.NODE_ENV || 'development',
};

let allValid = true;

for (const [key, value] of Object.entries(requiredVars)) {
  if (key === 'MONGO_URI' || key === 'JWT_SECRET') {
    if (!value || value.trim() === '') {
      console.log(`❌ ${key}: Not set`);
      allValid = false;
    } else if (key === 'JWT_SECRET' && value === 'your-super-secret-jwt-key-change-this-in-production') {
      console.log(`⚠️  ${key}: Using default placeholder (not secure!)`);
      allValid = false;
    } else {
      const displayValue = key === 'JWT_SECRET' 
        ? `${value.substring(0, 10)}...` 
        : value.length > 50 
          ? `${value.substring(0, 30)}...` 
          : value;
      console.log(`✅ ${key}: ${displayValue}`);
    }
  } else {
    console.log(`✅ ${key}: ${value}`);
  }
}

console.log('\n' + '='.repeat(50));

if (allValid) {
  console.log('✅ All environment variables are configured correctly!');
  console.log('\n📝 Next steps:');
  console.log('   1. Make sure MongoDB is running (or use MongoDB Atlas)');
  console.log('   2. Start the server: npm start or npm run dev');
} else {
  console.log('⚠️  Some environment variables need attention.');
  console.log('\n📝 Please update the .env file with the required values.');
}

console.log('='.repeat(50) + '\n');

