/**
 * Volunteer App
 * React Native app for connecting volunteers with opportunities
 *
 * @format
 */

import React, { useEffect, useState } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppNavigator } from './src/navigation/AppNavigator';
import 'react-native-gesture-handler';
import { AuthProvider } from './src/hooks/useAuth';
import { initializeApiClient } from './src/config/api';

function App(): React.JSX.Element {
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    initializeApiClient()
      .catch((error) => {
        console.warn('Failed to initialize API client', error);
      })
      .finally(() => {
        setIsReady(true);
      });
  }, []);

  if (!isReady) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <AuthProvider>
        <AppNavigator />
      </AuthProvider>
    </SafeAreaProvider>
  );
}

export default App;
