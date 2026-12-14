// The app's one connection to Supabase (database + accounts + live updates).
// Other files do: import { supabase } from '../lib/supabase';
//
// The address and key come from the .env file (never committed to git).
// See .env.example for the format.
import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { AppState, Platform } from 'react-native';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
const supabaseKey = process.env.EXPO_PUBLIC_SUPABASE_KEY ?? '';

// False until the .env file is filled in.
export const isSupabaseConfigured = supabaseUrl.startsWith('https://') && supabaseKey.length > 0;

export const supabase = createClient(
  isSupabaseConfigured ? supabaseUrl : 'https://not-configured.supabase.co',
  isSupabaseConfigured ? supabaseKey : 'not-configured',
  {
    auth: {
      storage: AsyncStorage, // remembers your login on the device
      autoRefreshToken: true, // keeps you logged in
      persistSession: true,
      detectSessionInUrl: false, // only needed for website logins
    },
  },
);

// On phones, only keep the login fresh while the app is open (saves battery).
if (Platform.OS !== 'web') {
  AppState.addEventListener('change', (state) => {
    if (state === 'active') supabase.auth.startAutoRefresh();
    else supabase.auth.stopAutoRefresh();
  });
}

export type ConnectionStatus = 'not-configured' | 'connected' | 'bad-key' | 'unreachable';
export type ConnectionResult = { status: ConnectionStatus; detail?: string };

// Quick check that the address and key work (used by the dev status badge).
// "detail" says exactly what went wrong, to make problems easier to fix.
export async function checkSupabaseConnection(): Promise<ConnectionResult> {
  if (!isSupabaseConfigured) return { status: 'not-configured' };
  const url = `${supabaseUrl.replace(/\/+$/, '')}/auth/v1/health`;
  try {
    const response = await fetch(url, { headers: { apikey: supabaseKey } });
    if (response.ok) return { status: 'connected' };
    const body = (await response.text()).slice(0, 120);
    console.warn('Supabase check failed:', response.status, body, 'URL:', url);
    if (response.status === 401 || response.status === 403) {
      return { status: 'bad-key', detail: `${response.status} ${body}` };
    }
    return { status: 'unreachable', detail: `${response.status} ${body}` };
  } catch (err) {
    console.warn('Supabase check failed:', err, 'URL:', url);
    return { status: 'unreachable', detail: `${String(err)} (${supabaseUrl})` };
  }
}
