// The app's "frame": a stack of screens. New screens slide in on top,
// with a back button to return to the map.
import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: 'CourtCrowd' }} />
      <Stack.Screen name="court/[id]" options={{ title: 'Court', headerBackTitle: 'Map' }} />
    </Stack>
  );
}
