# Source Directory Structure

This directory contains all the source code for the Volunteer App.

## Directory Overview

```
src/
├── screens/         # Screen components (Login, Home, Profile, etc.)
├── components/      # Reusable UI components (Button, Input, Card, etc.)
├── navigation/      # Navigation setup and configuration
├── assets/          # Static assets (images, icons)
├── utils/           # Utility functions and constants
├── hooks/           # Custom React hooks
└── services/        # API calls and external service integrations
```

## Screens

Located in `screens/`, these are the main screen components:
- `LoginScreen.tsx` - User authentication
- `HomeScreen.tsx` - Main dashboard with volunteer opportunities
- `ProfileScreen.tsx` - User profile and settings
- `ExploreScreen.tsx` - Explore more opportunities

## Components

Reusable UI components in `components/`:
- `Button.tsx` - Primary button component with variants
- `Input.tsx` - Text input with validation
- `Card.tsx` - Container component
- `Header.tsx` - App header/navigation bar
- `OpportunityCard.tsx` - Volunteer opportunity display

## Utils

Utility functions and constants:
- `colors.ts` - Color palette for the app
- `typography.ts` - Text styles and font sizes
- `spacing.ts` - Layout spacing constants
- `validation.ts` - Input validation functions
- `storage.ts` - AsyncStorage wrapper

## Hooks

Custom React hooks:
- `useAuth.ts` - Authentication state management
- `useTheme.ts` - Theme and color scheme management

## Services

External service integrations:
- `api.ts` - HTTP API client for backend communication

## Assets

Static files:
- `images/` - Photos, logos, placeholder images
- `icons/` - Custom icon files

## Navigation

App navigation setup:
- `AppNavigator.tsx` - Main navigation configuration
  - Stack navigator for auth flow
  - Tab navigator for main app screens

