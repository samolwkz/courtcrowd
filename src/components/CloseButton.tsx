// "Close" button for the Log in and Account screens. Goes back, or to the map.
import { closePopup } from '../lib/navigation';
import { Pressable, StyleSheet, Text } from 'react-native';

export default function CloseButton() {
  return (
    <Pressable
      style={styles.button}
      hitSlop={8}
      onPress={() => closePopup()}
    >
      <Text style={styles.text}>Close</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { paddingHorizontal: 12, paddingVertical: 6 },
  text: { color: '#1d4ed8', fontSize: 16, fontWeight: '600' },
});
