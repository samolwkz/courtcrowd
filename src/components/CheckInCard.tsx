// "Who's playing" box on the court screen: player count + check in / check out.
import { Link } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { getCourtById } from '../data/courts';
import type { CheckInState } from '../hooks/useCheckIn';
import { useAuth } from '../lib/auth';
import { SKILL_LEVELS, type SkillLevel } from '../services/checkIns';

export default function CheckInCard({ state }: { state: CheckInState }) {
  const { user } = useAuth();
  const { activity, myCheckIn, isCheckedInHere, lastSkill, loading, busy, error } = state;
  const [skill, setSkill] = useState<SkillLevel | null>(null);

  // Pre-select the level you used last time.
  useEffect(() => {
    if (!skill && lastSkill) setSkill(lastSkill);
  }, [lastSkill, skill]);

  const players = activity?.players ?? 0;
  const otherCourt = myCheckIn && !isCheckedInHere ? getCourtById(myCheckIn.court_id) : null;

  return (
    <View style={styles.card}>
      <Text style={styles.heading}>Who's playing</Text>

      {loading ? (
        <ActivityIndicator style={styles.spinner} />
      ) : !activity ? (
        // Couldn't load: show a dash, not a misleading "0".
        <Text style={styles.count}>
          <Text style={styles.countNumber}>–</Text> players here now
        </Text>
      ) : (
        <Text style={styles.count}>
          <Text style={styles.countNumber}>{players}</Text> {players === 1 ? 'player' : 'players'} here now
        </Text>
      )}

      {error && <Text style={styles.error}>{error}</Text>}

      {!user ? (
        // Logged out
        <Link href={{ pathname: '/login', params: { returnTo: `/court/${state.courtId}` } }} asChild>
          <Pressable style={styles.primaryButton}>
            <Text style={styles.primaryText}>Log in to check in</Text>
          </Pressable>
        </Link>
      ) : isCheckedInHere && myCheckIn ? (
        // Checked in here
        <View style={styles.checkedInBox}>
          <Text style={styles.checkedInText}>
            ✅ You're checked in until {formatTime(myCheckIn.expires_at)}
          </Text>
          <Pressable style={styles.secondaryButton} onPress={state.checkOut} disabled={busy}>
            <Text style={styles.secondaryText}>{busy ? 'Checking out…' : 'Check out'}</Text>
          </Pressable>
        </View>
      ) : (
        // Logged in, not checked in here
        <View style={styles.checkInBox}>
          <Text style={styles.label}>Your level</Text>
          <View style={styles.skillRow}>
            {SKILL_LEVELS.map((level) => (
              <Pressable
                key={level.value}
                style={[styles.skillChip, skill === level.value && styles.skillChipActive]}
                onPress={() => setSkill(level.value)}
              >
                <Text style={[styles.skillText, skill === level.value && styles.skillTextActive]}>
                  {level.label}
                </Text>
              </Pressable>
            ))}
          </View>

          {otherCourt && (
            <Text style={styles.note}>
              You're checked in at {otherCourt.name}. Checking in here will check you out there.
            </Text>
          )}

          <Pressable
            style={[styles.primaryButton, (!skill || busy) && styles.disabled]}
            onPress={() => skill && state.checkIn(skill)}
            disabled={!skill || busy}
          >
            <Text style={styles.primaryText}>
              {busy ? 'Checking in…' : skill ? "I'm here" : 'Pick your level to check in'}
            </Text>
          </Pressable>
          <Text style={styles.hint}>Check-ins end automatically after 2 hours.</Text>
        </View>
      )}
    </View>
  );
}

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

const styles = StyleSheet.create({
  card: { marginTop: 16, backgroundColor: '#f3f4f6', borderRadius: 12, padding: 16, gap: 12 },
  heading: { fontSize: 13, fontWeight: '600', color: '#6b7280', textTransform: 'uppercase' },
  spinner: { paddingVertical: 8, alignSelf: 'flex-start' },
  count: { fontSize: 17, color: '#374151' },
  countNumber: { fontSize: 28, fontWeight: '700', color: '#111827' },
  error: { color: '#991b1b', fontSize: 14 },
  label: { fontSize: 14, fontWeight: '600', color: '#374151' },
  checkInBox: { gap: 10 },
  skillRow: { flexDirection: 'row', gap: 8 },
  skillChip: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#d1d5db',
    backgroundColor: 'white',
    alignItems: 'center',
  },
  skillChipActive: { backgroundColor: '#1d4ed8', borderColor: '#1d4ed8' },
  skillText: { fontSize: 14, fontWeight: '600', color: '#374151' },
  skillTextActive: { color: 'white' },
  note: { fontSize: 13, color: '#854d0e' },
  hint: { fontSize: 12, color: '#6b7280', textAlign: 'center' },
  primaryButton: { backgroundColor: '#1d4ed8', borderRadius: 10, paddingVertical: 14, alignItems: 'center' },
  primaryText: { color: 'white', fontSize: 16, fontWeight: '600' },
  disabled: { opacity: 0.5 },
  checkedInBox: { gap: 10 },
  checkedInText: { fontSize: 15, fontWeight: '600', color: '#166534' },
  secondaryButton: {
    borderWidth: 1,
    borderColor: '#fca5a5',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    backgroundColor: 'white',
  },
  secondaryText: { color: '#b91c1c', fontSize: 16, fontWeight: '600' },
});
