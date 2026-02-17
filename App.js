import React from 'react';
import { StatusBar, LogBox } from 'react-native';
import { MusicProvider } from './src/context/MusicContext';
import AppNavigator from './src/navigation/AppNavigator';

// Suppress non-critical warnings
LogBox.ignoreLogs([
  'Non-serializable values were found in the navigation state',
]);

export default function App() {
  return (
    <MusicProvider>
      <StatusBar barStyle="light-content" backgroundColor="#0D0D1A" />
      <AppNavigator />
    </MusicProvider>
  );
}
