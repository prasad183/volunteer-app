# Phone Number Format Guide

## 📱 How to Enter Phone Numbers

### Format Options

You can enter phone numbers in **any of these formats**:

1. **With Country Code (Recommended)**
   - Example: `+1234567890`
   - Example: `+919876543210` (India)
   - Example: `+447911123456` (UK)

2. **Without Country Code (Uses Selected Country)**
   - Select your country from the dropdown
   - Enter just the local number
   - Example: For US, select "United States (+1)" and enter `234567890`
   - The app will automatically add the country code

3. **Digits Only**
   - Example: `1234567890`
   - Example: `9876543210`
   - The app will combine with the selected country code

### Requirements

- **Minimum 7 digits** (after country code is added)
- Can include spaces, dashes, or parentheses (they'll be removed automatically)
- Country code is automatically added if you don't include a `+`

### Examples

| What You Enter | Selected Country | Final Number Sent |
|----------------|------------------|-------------------|
| `1234567890` | United States (+1) | `11234567890` |
| `+1234567890` | Any | `1234567890` |
| `9876543210` | India (+91) | `919876543210` |
| `+919876543210` | Any | `919876543210` |
| `(123) 456-7890` | United States (+1) | `11234567890` |

### For Testing

**Any phone number with at least 7 digits will work!**

Examples for testing:
- `1234567` (minimum 7 digits)
- `1234567890` (10 digits)
- `9876543210` (10 digits)
- `+1234567890` (with country code)

**Note:** The OTP will always be `123456` in development mode, regardless of the phone number you enter.

---

## 🔧 Troubleshooting

### "Please enter a valid phone number"
- Make sure you have at least 7 digits
- Check that you've entered some numbers

### "Sending..." Stuck
- Make sure the backend server is running: `cd backend && npm run dev`
- Check the console for error messages
- Verify the API URL is correct for your platform (Android emulator: `10.0.2.2:5000`)

### Network Error
- Ensure backend is running on port 5000
- For Android emulator, use `10.0.2.2:5000`
- For iOS simulator, use `localhost:5000`
- For physical device, use your computer's IP address

