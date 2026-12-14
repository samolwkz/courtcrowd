// Top-right button on the map: "Log in" when logged out, your name when logged in.
import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text } from 'react-native';
import { displayName, useAuth } from '../lib/auth';

export default function AccountButton() {
  const { user, loading } = useAuth();
  if (loading) return null;

  return (
    <Link href={user ? '/account' : '/login'} asChild>
      <Pressable style={styles.button} hitSlop={8}>
        <Text style={styles.text} numberOfLines={1}>
          {user ? `👤 ${displayName(user)}` : 'Log in'}
        </Text>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  button: { paddingHorizontal: 12, paddingVertical: 6, maxWidth: 160 },
  text: { color: '#1d4ed8', fontSize: 16, fontWeight: '600' },
});
