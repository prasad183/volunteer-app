# Build Fix Documentation

## Issue Encountered

When trying to run `npx react-native run-android`, the build failed with the following error:

```
FAILURE: Build failed with an exception.

* Where:
Build file '...react-native-reanimated\android\build.gradle' line: 351

* What went wrong:
A problem occurred evaluating project ':react-native-reanimated'.
> [Reanimated] `react-native-worklets` library not found.
```

### Root Cause

1. **Initial Error**: `react-native-reanimated` requires `react-native-worklets` as a peer dependency
2. **Secondary Error**: After installing `react-native-worklets`, there was a version incompatibility:
   - React Native 0.82.1
   - react-native-worklets 0.5.2
   - These versions are not compatible with each other

3. **Root Issue**: We accidentally installed `react-native-reanimated` and `react-native-worklets` when installing navigation dependencies, but we **don't actually need them** for our current implementation.

## Solution

Removed the unnecessary dependencies:

```bash
npm uninstall react-native-reanimated react-native-worklets
```

## Why This Works

Our volunteer app doesn't use any animations or complex gesture handling features that require these libraries. We only need:

- **react-native-gesture-handler**: Required by React Navigation for swipe gestures (essential)
- **react-native-screens**: Required by React Navigation for native screens
- **react-native-safe-area-context**: Required for safe area handling

**We do NOT need:**
- **react-native-reanimated**: Only needed for advanced animations
- **react-native-worklets**: Only needed as a dependency of reanimated

## Dependencies After Fix

Current working dependencies:
- `@react-navigation/native`: Core navigation
- `@react-navigation/native-stack`: Stack navigator
- `@react-navigation/bottom-tabs`: Tab navigator
- `react-native-gesture-handler`: Gesture handling for navigation
- `react-native-screens`: Native screens
- `react-native-safe-area-context`: Safe area handling
- `@react-native-async-storage/async-storage`: Local storage
- `react-native-vector-icons`: Icons

## Build Commands

After making this change:

1. Clean the build:
```bash
cd volunteer_app
.\android\gradlew.bat clean --project-dir android
```

2. Run the app:
```bash
npx react-native run-android
```

## Prevention

**Lesson Learned**: Only install dependencies you actually use. React Navigation recommends `react-native-reanimated` for advanced animations, but it's optional and causes compatibility issues with older React Native versions.

When installing React Navigation, the recommended minimal installation is:
```bash
npm install @react-navigation/native @react-navigation/native-stack @react-navigation/bottom-tabs react-native-screens react-native-safe-area-context react-native-gesture-handler
```

**Do NOT install** unless you specifically need complex animations:
```bash
npm install react-native-reanimated react-native-worklets  # ❌ NOT needed
```

## Status

✅ **RESOLVED** - Build should now work correctly with a clean, minimal dependency set.

