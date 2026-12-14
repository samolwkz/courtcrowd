// Phone version of the court map (iOS + Android), using react-native-maps.
// The browser version lives in CourtMap.web.tsx; Expo picks the right file automatically.
import { StyleSheet } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import type { Court } from '../data/courts';
import { START_REGION } from './mapRegion';

type Props = { courts: Court[] };

export default function CourtMap({ courts }: Props) {
  return (
    <MapView style={StyleSheet.absoluteFill} initialRegion={START_REGION}>
      {courts.map((court) => (
        <Marker
          key={court.id}
          coordinate={{ latitude: court.latitude, longitude: court.longitude }}
          title={court.name}
          description={`${court.courtCount} courts · ${court.indoor ? 'Indoor' : 'Outdoor'}`}
        />
      ))}
    </MapView>
  );
}
