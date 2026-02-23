import React from 'react';
import {
  View,
  ActivityIndicator,
  Text,
  StyleSheet,
  Platform,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';

const DEFAULT_COLOR = '#C96A1B';

/**
 * Full-screen loader for screens that fetch data.
 * @param {string} message - Optional text below the spinner (e.g. "Loading...")
 * @param {string} color - ActivityIndicator color (default: theme orange)
 */
const ScreenLoader = ({ message = 'Loading...', color = DEFAULT_COLOR }) => (
  <LinearGradient
    colors={['#FFFBF7', '#FFF5EB', '#FEF3E8']}
    style={styles.gradient}
  >
    <View style={styles.card}>
      <View style={[styles.spinnerRing, { borderTopColor: color }]}>
        <ActivityIndicator size="large" color={color} />
      </View>
      {message ? (
        <Text style={styles.message} numberOfLines={1}>
          {message}
        </Text>
      ) : null}
    </View>
  </LinearGradient>
);

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    paddingVertical: 40,
    paddingHorizontal: 48,
    alignItems: 'center',
    minWidth: 260,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.08,
        shadowRadius: 24,
      },
      android: {
        elevation: 12,
      },
    }),
  },
  spinnerRing: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  message: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    maxWidth: 220,
    textAlign: 'center',
  },
});

export default ScreenLoader;
