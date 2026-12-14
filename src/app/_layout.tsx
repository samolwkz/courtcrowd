// The app's "frame": a stack of screens. New screens slide in on top,
// with a back button to return to the map.
// AuthProvider makes "who is logged in" available to every screen.
import { Stack } from 'expo-router';
import AccountButton from '../components/AccountButton';
import CloseButton from '../components/CloseButton';
import { AuthProvider } from '../lib/auth';

export default function RootLayout() {
  return (
    <AuthProvider>
      <Stack>
        <Stack.Screen
          name="index"
          options={{ title: 'CourtCrowd', headerRight: () => <AccountButton /> }}
        />
        <Stack.Screen name="court/[id]" options={{ title: 'Court', headerBackTitle: 'Map' }} />
        <Stack.Screen name="login" options={{ title: 'Log in', presentation: 'modal', headerRight: () => <CloseButton /> }} />
        <Stack.Screen name="account" options={{ title: 'Account', presentation: 'modal', headerRight: () => <CloseButton /> }} />
      </Stack>
    </AuthProvider>
  );
}
