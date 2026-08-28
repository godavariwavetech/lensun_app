import React, { useEffect } from 'react';
import { View, StyleSheet, Image, StatusBar } from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { postPlayerId } from '../redux/reducers/auth';
import { fetchFCMToken, requestNotificationPermission } from '../services/NotificationsService';

const Splash = () => {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const LoginDetails = useSelector(state => state?.Auth.customer);
  const userType = useSelector(state => state?.Auth?.userRole);
  const { rehydrated } = useSelector(state => state.Auth._persist);

  // Every app launch: prompt for notification permission (iOS prompt / Android 13+ runtime prompt)
  useEffect(() => {
    requestNotificationPermission();
  }, []);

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

  // Every app launch: refresh the backend's player id mapping for an already
  // logged-in user (guests have nothing to sync until they log in).
  useEffect(() => {
    if (!rehydrated) return;

    const userId = LoginDetails?.id || LoginDetails?.customer_id;
    if (!userId) return;

    (async () => {
      const playerId = await fetchFCMToken();
      if (!playerId) return;
      dispatch(postPlayerId({ userId, playerId, userType, locationId: null }));
    })();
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