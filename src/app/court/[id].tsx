// Court detail screen. Opened from the map at /court/<id>.
import { Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import CheckInCard from '../../components/CheckInCard';
import WeatherCard from '../../components/WeatherCard';
import { getCourtById, type Court } from '../../data/courts';
import { useCheckIn } from '../../hooks/useCheckIn';
import { useWeather } from '../../hooks/useWeather';

export default function CourtDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const court = getCourtById(id);

  if (!court) {
    return (
      <View style={styles.centered}>
        <Stack.Screen options={{ title: 'Court not found' }} />
        <Text>We couldn't find that court.</Text>
      </View>
    );
  }

  return <CourtDetail court={court} />;
}

function CourtDetail({ court }: { court: Court }) {
  const weather = useWeather(court.latitude, court.longitude);
  const checkIns = useCheckIn(court.id);
  const [pulling, setPulling] = useState(false);

  // Pull down on the screen to refresh (phones).
  async function onPullToRefresh() {
    setPulling(true);
    await Promise.all([weather.reload(), checkIns.reload()]);
    setPulling(false);
  }

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      refreshControl={<RefreshControl refreshing={pulling} onRefresh={onPullToRefresh} />}
    >
      {/* Puts the court's name in the top bar */}
      <Stack.Screen options={{ title: court.name }} />

      <Text style={styles.name}>{court.name}</Text>
      <Text style={styles.address}>{court.address}</Text>

      <View style={styles.section}>
        <InfoRow label="Sport" value={capitalize(court.sport)} />
        <InfoRow label="Courts" value={String(court.courtCount)} />
        <InfoRow label="Setting" value={court.indoor ? 'Indoor' : 'Outdoor'} />
      </View>

      <CheckInCard state={checkIns} />

      <WeatherCard court={court} weather={weather} />
    </ScrollView>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

function capitalize(text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

const styles = StyleSheet.create({
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  container: { padding: 20, gap: 8 },
  name: { fontSize: 24, fontWeight: '700' },
  address: { fontSize: 15, color: '#555' },
  section: {
    marginTop: 16,
    backgroundColor: '#f3f4f6',
    borderRadius: 12,
    paddingHorizontal: 16,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#d1d5db',
  },
  label: { fontSize: 16, color: '#555' },
  value: { fontSize: 16, fontWeight: '600' },
});
