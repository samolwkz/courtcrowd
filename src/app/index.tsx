// Home screen: a draggable, zoomable map with a pin for each court.
import { StyleSheet, View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { COURTS } from '../data/courts';

// Where the map starts. latitudeDelta/longitudeDelta control the zoom level.
const START_REGION = {
  latitude: 34.0203,
  longitude: -117.8654,
  latitudeDelta: 0.08,
  longitudeDelta: 0.08,
};

export default function MapScreen() {
  return (
    <View style={styles.container}>
      <MapView style={styles.map} initialRegion={START_REGION}>
        {COURTS.map((court) => (
          <Marker
            key={court.id}
            coordinate={{ latitude: court.latitude, longitude: court.longitude }}
            title={court.name}
            description={`${court.courtCount} courts · ${court.indoor ? 'Indoor' : 'Outdoor'}`}
          />
        ))}
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1 },
});
