// Account screen: who you're logged in as, and a Log out button.
import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { displayName, useAuth } from '../lib/auth';
import { supabase } from '../lib/supabase';

export default function AccountScreen() {
  const { user, loading } = useAuth();
  const [busy, setBusy] = useState(false);

  if (loading) return <ActivityIndicator style={styles.spinner} />;
  // Not logged in? Go to log in (unless we're in the middle of logging out).
  if (!user) return busy ? null : <Redirect href="/login" />;

  async function logOut() {
    setBusy(true);
    await supabase.auth.signOut();
    setBusy(false);
    if (router.canGoBack()) router.back();
    else router.replace('/');
  }

  return (
    <View style={styles.container}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{displayName(user).charAt(0).toUpperCase()}</Text>
      </View>
      <Text style={styles.name}>{displayName(user)}</Text>
      <Text style={styles.email}>{user.email}</Text>

      <Pressable style={styles.logOut} onPress={logOut} disabled={busy}>
        <Text style={styles.logOutText}>{busy ? 'Logging out…' : 'Log out'}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  spinner: { marginTop: 40 },
  container: { flex: 1, alignItems: 'center', padding: 24, gap: 6, backgroundColor: 'white' },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#1d4ed8',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
    marginBottom: 8,
  },
  avatarText: { color: 'white', fontSize: 30, fontWeight: '700' },
  name: { fontSize: 22, fontWeight: '700' },
  email: { fontSize: 15, color: '#555' },
  logOut: {
    marginTop: 28,
    borderWidth: 1,
    borderColor: '#fca5a5',
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 32,
  },
  logOutText: { color: '#b91c1c', fontSize: 16, fontWeight: '600' },
});
