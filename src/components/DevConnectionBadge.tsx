// A small badge on the map showing whether the app can reach Supabase.
// Only shows while developing (__DEV__); real users never see it.
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { checkSupabaseConnection, type ConnectionResult, type ConnectionStatus } from '../lib/supabase';

const MESSAGES: Record<ConnectionStatus, { text: string; color: string }> = {
  'not-configured': { text: 'Supabase: not set up (.env missing)', color: '#854d0e' },
  connected: { text: 'Supabase: connected ✓', color: '#166534' },
  'bad-key': { text: 'Supabase: key rejected (check .env)', color: '#991b1b' },
  unreachable: { text: "Supabase: can't reach server (check URL)", color: '#991b1b' },
};

export default function DevConnectionBadge() {
  const [result, setResult] = useState<ConnectionResult | null>(null);

  useEffect(() => {
    checkSupabaseConnection().then(setResult);
  }, []);

  if (!__DEV__ || !result) return null;
  const { text, color } = MESSAGES[result.status];
  return (
    <View style={styles.badge} pointerEvents="none">
      <Text style={[styles.text, { color }]}>{text}</Text>
      {result.detail && <Text style={styles.detail}>{result.detail}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    position: 'absolute',
    top: 12,
    alignSelf: 'center',
    maxWidth: '90%',
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: 16,
    paddingVertical: 6,
    paddingHorizontal: 12,
    zIndex: 1000,
    elevation: 4,
  },
  text: { fontSize: 13, fontWeight: '600', textAlign: 'center' },
  detail: { fontSize: 11, color: '#374151', textAlign: 'center', marginTop: 2 },
});
