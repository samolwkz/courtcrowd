// Home screen: a draggable, zoomable map with a pin for each court.
// The map itself is in src/components/CourtMap (phone) and CourtMap.web (browser).
import { StyleSheet, View } from 'react-native';
import CourtMap from '../components/CourtMap';
import { COURTS } from '../data/courts';

export default function MapScreen() {
  return (
    <View style={styles.container}>
      <CourtMap courts={COURTS} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
});
