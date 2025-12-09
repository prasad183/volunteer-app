# Volunteer App - Setup Guide

## Installation

The project structure has been set up. Follow these steps to get started:

### 1. Install Dependencies

```bash
cd volunteer_app
npm install
```

### 2. Install iOS Dependencies (macOS only)

```bash
cd ios
bundle install
bundle exec pod install
cd ..
```

### 3. Run the App

#### Android
```bash
npm run android
```

#### iOS (macOS only)
```bash
npm run ios
```

## Project Structure

The app follows a clean architecture with the following structure:

```
src/
├── screens/       # Main screens (Login, Home, Profile, Explore)
├── components/    # Reusable UI components
├── navigation/    # Navigation setup
├── assets/        # Images and icons
├── utils/         # Utility functions and constants
├── hooks/         # Custom React hooks
└── services/      # API and external services
```

## Key Features Implemented

### Screens
- ✅ Login Screen with authentication
- ✅ Home Screen with volunteer opportunities
- ✅ Profile Screen with user info
- ✅ Explore Screen (placeholder)

### Components
- ✅ Button (primary, secondary, outline variants)
- ✅ Input with validation
- ✅ Card container
- ✅ Header navigation
- ✅ Opportunity Card

### Utilities
- ✅ Color palette
- ✅ Typography system
- ✅ Spacing constants
- ✅ Validation functions
- ✅ AsyncStorage wrapper

### Hooks
- ✅ useAuth - Authentication state
- ✅ useTheme - Theme management

### Services
- ✅ API client structure
- ✅ Ready for Firebase integration

## Dependencies

### Core
- React Native 0.82.1
- React Navigation 7.x
- TypeScript 5.8.3

### Navigation
- @react-navigation/native
- @react-navigation/native-stack
- @react-navigation/bottom-tabs

### UI & Utilities
- react-native-safe-area-context
- react-native-gesture-handler
- react-native-screens
- @react-native-async-storage/async-storage

## Development Workflow

1. Start Metro bundler: `npm start`
2. Run on device/emulator: `npm run android` or `npm run ios`
3. Make changes and see updates via Fast Refresh

## Next Steps

1. **Configure Firebase** (if using)
   - Add Firebase config files
   - Set up authentication
   - Configure Firestore

2. **Add More Screens**
   - Opportunity details
   - User signup
   - Application history

3. **Implement API**
   - Connect to backend
   - Add error handling
   - Implement retry logic

4. **Add Features**
   - Image upload
   - Push notifications
   - Offline support
   - Search and filters

5. **Testing**
   - Unit tests with Jest
   - Integration tests
   - E2E tests

## Troubleshooting

### Metro bundler issues
```bash
npm start -- --reset-cache
```

### Android build issues
```bash
cd android
./gradlew clean
cd ..
```

### iOS build issues
```bash
cd ios
rm -rf Pods Podfile.lock
bundle exec pod install
cd ..
```

## Resources

- [React Native Docs](https://reactnative.dev)
- [React Navigation Docs](https://reactnavigation.org)
- [TypeScript Docs](https://www.typescriptlang.org)

