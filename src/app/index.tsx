// Home screen: a draggable, zoomable map with a pin for each court.
// Tap a pin to see a small card; tap "View court" to open the court's detail screen.
import { Link } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import CourtMap from '../components/CourtMap';
import DevConnectionBadge from '../components/DevConnectionBadge';
import { COURTS, type Court } from '../data/courts';

export default function MapScreen() {
  const [selected, setSelected] = useState<Court | null>(null);
  const insets = useSafeAreaInsets(); // keeps the card above the phone's bottom edge/home bar

  return (
    <View style={styles.container}>
      <CourtMap
        courts={COURTS}
        selectedId={selected?.id}
        onSelectCourt={setSelected}
        onClearSelection={() => setSelected(null)}
      />
      <DevConnectionBadge />

      {selected && (
        <View style={[styles.card, { bottom: 16 + insets.bottom }]}>
          <Text style={styles.cardTitle}>{selected.name}</Text>
          <Text style={styles.cardSubtitle}>
            {selected.courtCount} courts · {selected.indoor ? 'Indoor' : 'Outdoor'}
          </Text>
          <Link href={{ pathname: '/court/[id]', params: { id: selected.id } }} asChild>
            <Pressable style={styles.button}>
              <Text style={styles.buttonText}>View court</Text>
            </Pressable>
          </Link>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  card: {
    position: 'absolute',
    left: 16,
    right: 16,
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    gap: 4,
    // shadow (iOS/web) + elevation (Android)
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
    zIndex: 1000, // stay above the web map
  },
  cardTitle: { fontSize: 18, fontWeight: '600' },
  cardSubtitle: { fontSize: 14, color: '#555' },
  button: {
    marginTop: 12,
    backgroundColor: '#1d4ed8',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  buttonText: { color: 'white', fontSize: 16, fontWeight: '600' },
});
