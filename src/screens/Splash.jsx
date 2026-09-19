import React, { useEffect, useState } from 'react';
import { View, StyleSheet, Image, StatusBar } from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { postPlayerId } from '../redux/reducers/auth';
import FastImage from 'react-native-fast-image';
import { fetchOnboardingScreens } from '../redux/onboardingSlice';
import { primeMapKey } from '../services/MapKeyService';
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
    // Warm the Google Maps key so the first map / geocode call doesn't wait
    // on its own round trip.
    primeMapKey();
  }, []);

  // Warm the onboarding data AND its images during the time the splash is
  // already showing, so the first onboarding screen paints immediately instead
  // of downloading its background image after it opens. FastImage.preload
  // fills the same native memory + disk cache the onboarding screens read
  // from, so the artwork is only ever downloaded once per install.
  const [imagesWarm, setImagesWarm] = useState(false);

  useEffect(() => {
    let cancelled = false;

    dispatch(fetchOnboardingScreens())
      .unwrap()
      .then(screens => {
        const sources = (screens || [])
          .filter(screen => screen?.onboarding_image)
          .map(screen => ({
            uri: screen.onboarding_image,
            priority: FastImage.priority.high,
            cache: FastImage.cacheControl.immutable,
          }));

        if (sources.length) {
          FastImage.preload(sources);
        }
      })
      .catch(() => {
        // Onboarding still fetches on its own screen if this fails
      })
      .finally(() => {
        if (!cancelled) {
          setImagesWarm(true);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [dispatch]);

  useEffect(() => {
    let timeout;

    if (rehydrated) {
      // Logged-in users skip onboarding, so they never wait on its images.
      // For everyone else, hold the splash the full 2s, but cut it short once
      // the onboarding artwork is warm - and never wait longer than 4s if the
      // network is slow or down.
      const delay = LoginDetails ? 2000 : imagesWarm ? 600 : 4000;

      timeout = setTimeout(() => {
        if (LoginDetails) {
          navigation.replace('HomeScreen');
        } else {
          navigation.replace('Page');
        }
      }, delay);
    }

    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rehydrated, imagesWarm]);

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