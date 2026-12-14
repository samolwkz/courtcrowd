// A small badge on the map showing whether the app can reach Supabase.
// Only shows while developing (__DEV__); real users never see it.
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { checkSupabaseConnection, type ConnectionStatus } from '../lib/supabase';

const MESSAGES: Record<ConnectionStatus, { text: string; color: string }> = {
  'not-configured': { text: 'Supabase: not set up (.env missing)', color: '#854d0e' },
  connected: { text: 'Supabase: connected ✓', color: '#166534' },
  'bad-key': { text: 'Supabase: key rejected (check .env)', color: '#991b1b' },
  unreachable: { text: "Supabase: can't reach server (check URL)", color: '#991b1b' },
};

export default function DevConnectionBadge() {
  const [status, setStatus] = useState<ConnectionStatus | null>(null);

  useEffect(() => {
    checkSupabaseConnection().then(setStatus);
  }, []);

  if (!__DEV__ || !status) return null;
  const { text, color } = MESSAGES[status];
  return (
    <View style={styles.badge} pointerEvents="none">
      <Text style={[styles.text, { color }]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    position: 'absolute',
    top: 12,
    alignSelf: 'center',
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: 999,
    paddingVertical: 6,
    paddingHorizontal: 12,
    zIndex: 1000,
    elevation: 4,
  },
  text: { fontSize: 13, fontWeight: '600' },
});
