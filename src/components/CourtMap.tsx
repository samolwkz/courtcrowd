// Phone version of the court map (iOS + Android), using react-native-maps.
// The browser version lives in CourtMap.web.tsx; Expo picks the right file automatically.
import { StyleSheet } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import type { Court } from '../data/courts';
import { START_REGION } from './mapRegion';

export type CourtMapProps = {
  courts: Court[];
  selectedId?: string;
  onSelectCourt: (court: Court) => void; // a pin was tapped
  onClearSelection: () => void; // empty map was tapped
};

export default function CourtMap({ courts, selectedId, onSelectCourt, onClearSelection }: CourtMapProps) {
  return (
    <MapView
      style={StyleSheet.absoluteFill}
      initialRegion={START_REGION}
      onPress={(e) => {
        // On some phones tapping a pin also counts as tapping the map; ignore that case.
        if ((e.nativeEvent as { action?: string }).action !== 'marker-press') onClearSelection();
      }}
    >
      {courts.map((court) => (
        <Marker
          // Pin color doesn't always refresh on Android, so the key changes to redraw the pin.
          key={`${court.id}-${court.id === selectedId}`}
          coordinate={{ latitude: court.latitude, longitude: court.longitude }}
          pinColor={court.id === selectedId ? '#1d4ed8' : '#e5383b'}
          stopPropagation
          onPress={() => onSelectCourt(court)}
        />
      ))}
    </MapView>
  );
}
