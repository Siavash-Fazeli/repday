import { Image, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';

export function LaunchSplash() {
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      pointerEvents="auto"
      style={styles.container}
    >
      <StatusBar hidden />
      <Image
        accessibilityIgnoresInvertColors
        resizeMode="cover"
        source={require('../../assets/launch-splash.png')}
        style={styles.image}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#000000',
    elevation: 100,
    zIndex: 100,
  },
  image: { width: '100%', height: '100%' },
});
