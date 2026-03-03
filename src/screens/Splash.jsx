import React, { useEffect } from 'react';
import { View, StyleSheet, Image, StatusBar } from 'react-native';
import { useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';

const Splash = () => {
  const navigation = useNavigation();
  const LoginDetails = useSelector(state => state?.Auth.customer);
  const { rehydrated } = useSelector(state => state.Auth._persist);

  useEffect(() => {
    let timeout;

    if (rehydrated) {
      timeout = setTimeout(() => {
        if (LoginDetails) {
          navigation.replace('HomeScreen');
        } else {
          navigation.replace('Page');
        }
      }, 2000);
    }

    return () => clearTimeout(timeout);
  }, [rehydrated]);

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor="#ffffff" barStyle="dark-content" />

      <Image
        source={require('../assets/Logo.png')}
        style={styles.logo}
        resizeMode="contain"
      />
    </View>
  );
};

export default Splash;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
  },

  logo: {
    width: 220,
    height: 120,
  },
});