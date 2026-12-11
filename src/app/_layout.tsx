// The app's "frame": a stack of screens. New screens slide in on top.
import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: 'CourtCrowd' }} />
    </Stack>
  );
}
