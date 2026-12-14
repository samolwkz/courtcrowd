// Log in / create account screen. Opened from the map or a court screen.
import { useLocalSearchParams } from 'expo-router';
import { useState, type ReactNode } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { closePopup } from '../lib/navigation';
import { supabase } from '../lib/supabase';

type Mode = 'login' | 'signup';

export default function LoginScreen() {
  // Where to go after logging in, if there's no screen to go back to (e.g. "/court/court-1").
  const { returnTo } = useLocalSearchParams<{ returnTo?: string }>();
  const [mode, setMode] = useState<Mode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Check the form before asking Supabase, so mistakes get quick, clear messages.
  function problemWithForm(): string | null {
    if (mode === 'signup' && !name.trim()) return 'Please enter your name.';
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return 'Please enter a valid email address.';
    if (password.length < 6) return 'Password must be at least 6 characters.';
    return null;
  }

  async function submit() {
    const problem = problemWithForm();
    if (problem) {
      setError(problem);
      return;
    }
    setBusy(true);
    setError(null);
    setNotice(null);

    if (mode === 'login') {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      setBusy(false);
      if (error) return setError(friendlyError(error.message));
      closePopup(returnTo); // logged in: go back to where you were
    } else {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: { data: { display_name: name.trim() } },
      });
      setBusy(false);
      if (error) return setError(friendlyError(error.message));
      if (data.session) {
        closePopup(returnTo); // account made and logged in
      } else {
        // Happens if "Confirm email" is turned on in Supabase.
        setNotice('Account created! Check your email for a confirmation link, then log in.');
        setMode('login');
      }
    }
  }

  function switchMode(next: Mode) {
    setMode(next);
    setError(null);
    setNotice(null);
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined} // keeps fields above the keyboard
    >
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>{mode === 'login' ? 'Welcome back' : 'Join CourtCrowd'}</Text>
        <Text style={styles.subtitle}>
          {mode === 'login'
            ? 'Log in to check in at courts.'
            : 'Create an account to check in and see who is playing.'}
        </Text>

        {/* Log in / Create account tabs */}
        <View style={styles.tabs}>
          <Tab label="Log in" active={mode === 'login'} onPress={() => switchMode('login')} />
          <Tab label="Create account" active={mode === 'signup'} onPress={() => switchMode('signup')} />
        </View>

        {mode === 'signup' && (
          <Field label="Name">
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="Your first name"
              autoComplete="name"
              textContentType="name"
            />
          </Field>
        )}

        <Field label="Email">
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            autoComplete="email"
            textContentType="emailAddress"
          />
        </Field>

        <Field label="Password">
          <TextInput
            style={styles.input}
            value={password}
            onChangeText={setPassword}
            placeholder={mode === 'signup' ? 'At least 6 characters' : 'Your password'}
            secureTextEntry
            autoCapitalize="none"
            autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
            textContentType={mode === 'signup' ? 'newPassword' : 'password'}
            onSubmitEditing={submit}
          />
        </Field>

        {error && <Text style={styles.error}>{error}</Text>}
        {notice && <Text style={styles.notice}>{notice}</Text>}

        <Pressable style={[styles.button, busy && styles.buttonBusy]} onPress={submit} disabled={busy}>
          {busy ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text style={styles.buttonText}>{mode === 'login' ? 'Log in' : 'Create account'}</Text>
          )}
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// Turn Supabase's error messages into plain language.
function friendlyError(message: string): string {
  const m = message.toLowerCase();
  if (m.includes('invalid login credentials')) return 'Wrong email or password.';
  if (m.includes('already registered')) return 'That email already has an account. Try logging in.';
  if (m.includes('email not confirmed')) return 'Please confirm your email first (check your inbox).';
  if (m.includes('rate limit')) return 'Too many tries. Please wait a few minutes and try again.';
  if (m.includes('network') || m.includes('fetch')) return "Couldn't connect. Check your internet.";
  return message;
}

function Tab({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable style={[styles.tab, active && styles.tabActive]} onPress={onPress}>
      <Text style={[styles.tabText, active && styles.tabTextActive]}>{label}</Text>
    </Pressable>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: 'white' },
  container: { padding: 24, gap: 14 },
  title: { fontSize: 26, fontWeight: '700' },
  subtitle: { fontSize: 15, color: '#555' },
  tabs: { flexDirection: 'row', backgroundColor: '#f3f4f6', borderRadius: 10, padding: 4, marginTop: 6 },
  tab: { flex: 1, paddingVertical: 10, borderRadius: 8, alignItems: 'center' },
  tabActive: { backgroundColor: 'white', elevation: 1, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 3 },
  tabText: { fontSize: 15, color: '#6b7280', fontWeight: '600' },
  tabTextActive: { color: '#111827' },
  field: { gap: 6 },
  label: { fontSize: 14, fontWeight: '600', color: '#374151' },
  input: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
  },
  error: { color: '#991b1b', fontSize: 14 },
  notice: { color: '#166534', fontSize: 14 },
  button: {
    marginTop: 6,
    backgroundColor: '#1d4ed8',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
  },
  buttonBusy: { opacity: 0.7 },
  buttonText: { color: 'white', fontSize: 16, fontWeight: '600' },
});
