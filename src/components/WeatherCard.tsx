// Shows current weather for a court, plus a quick "good to play?" note.
// The screen loads the weather (useWeather) and passes it in.
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import type { Court } from '../data/courts';
import type { WeatherState } from '../hooks/useWeather';
import { describeWeather, playStatus } from '../services/weather';

const STATUS_COLORS = {
  good: { background: '#dcfce7', text: '#166534' },
  caution: { background: '#fef9c3', text: '#854d0e' },
  bad: { background: '#fee2e2', text: '#991b1b' },
};

type Props = { court: Court; weather: WeatherState };

export default function WeatherCard({ court, weather: state }: Props) {
  const { weather, loading, error, updatedAt, reload } = state;

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <Text style={styles.heading}>Weather now</Text>
        {weather && (
          <Pressable onPress={reload} disabled={loading} hitSlop={8}>
            <Text style={[styles.refresh, loading && styles.refreshBusy]}>
              {loading ? 'Updating…' : '↻ Refresh'}
            </Text>
          </Pressable>
        )}
      </View>

      {!weather && loading ? (
        <ActivityIndicator style={styles.spinner} />
      ) : !weather && error ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
          <Pressable onPress={reload} style={styles.retryButton}>
            <Text style={styles.retryText}>Try again</Text>
          </Pressable>
        </View>
      ) : weather ? (
        <>
          <View style={styles.mainRow}>
            <Text style={styles.emoji}>{describeWeather(weather.weatherCode, weather.isDay).emoji}</Text>
            <View>
              <Text style={styles.temperature}>{Math.round(weather.temperatureF)}°F</Text>
              <Text style={styles.condition}>
                {describeWeather(weather.weatherCode, weather.isDay).label} · Feels like{' '}
                {Math.round(weather.feelsLikeF)}°
              </Text>
            </View>
          </View>

          <View style={styles.detailsRow}>
            <Detail label="Wind" value={`${Math.round(weather.windMph)} mph`} />
            <Detail label="Humidity" value={`${Math.round(weather.humidityPercent)}%`} />
            <Detail label="Rain" value={`${weather.precipitationInches.toFixed(2)} in`} />
          </View>

          <PlayNote status={playStatus(weather, court.indoor)} />

          {/* If a refresh failed, we still show the last reading, with a note. */}
          {error && <Text style={styles.staleText}>Couldn't refresh. Showing the last reading.</Text>}
          {updatedAt && <Text style={styles.updated}>Updated {formatTime(updatedAt)}</Text>}
        </>
      ) : null}
    </View>
  );
}

function formatTime(date: Date) {
  return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.detail}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

function PlayNote({ status }: { status: ReturnType<typeof playStatus> }) {
  const colors = STATUS_COLORS[status.level];
  return (
    <View style={[styles.playNote, { backgroundColor: colors.background }]}>
      <Text style={[styles.playNoteText, { color: colors.text }]}>{status.message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { marginTop: 16, backgroundColor: '#f3f4f6', borderRadius: 12, padding: 16, gap: 12 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  heading: { fontSize: 13, fontWeight: '600', color: '#6b7280', textTransform: 'uppercase' },
  refresh: { fontSize: 14, fontWeight: '600', color: '#1d4ed8' },
  refreshBusy: { color: '#9ca3af' },
  spinner: { paddingVertical: 24 },
  mainRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  emoji: { fontSize: 44 },
  temperature: { fontSize: 32, fontWeight: '700' },
  condition: { fontSize: 15, color: '#374151' },
  detailsRow: { flexDirection: 'row', justifyContent: 'space-between' },
  detail: { alignItems: 'center', flex: 1 },
  detailLabel: { fontSize: 13, color: '#6b7280' },
  detailValue: { fontSize: 16, fontWeight: '600' },
  playNote: { borderRadius: 8, padding: 10 },
  playNoteText: { fontSize: 15, fontWeight: '600' },
  staleText: { fontSize: 13, color: '#991b1b' },
  updated: { fontSize: 12, color: '#6b7280' },
  errorBox: { gap: 8, alignItems: 'flex-start' },
  errorText: { color: '#991b1b' },
  retryButton: { backgroundColor: '#1d4ed8', borderRadius: 8, paddingVertical: 8, paddingHorizontal: 14 },
  retryText: { color: 'white', fontWeight: '600' },
});
