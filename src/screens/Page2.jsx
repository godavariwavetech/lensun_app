import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  StatusBar,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import { useDispatch, useSelector } from 'react-redux';
import { fetchOnboardingScreens } from '../redux/onboardingSlice';
import FastImage from 'react-native-fast-image';
import SkeletonLoader from '../components/SkeletonLoader';
import { cleanApiText } from '../utils/text';

const { width, height } = Dimensions.get('window');
let timeoutId = null;

const Page2 = () => {

  const LoginDetails = useSelector(state => state?.Auth.customer);
  const { rehydrated } = useSelector(state => state.Auth._persist);

  const screens = useSelector(state => state?.onboarding?.screens || []);
  const onboardingLoading = useSelector(state => state?.onboarding?.loading);

  const navigation = useNavigation();
  const dispatch = useDispatch();
  // StatusBar.currentHeight misses display cutouts on Android 15/16 devices;
  // the safe-area inset is measured from the actual window.
  const insets = useSafeAreaInsets();

  // The API doesn't always return every slide, so fall back to the first one
  // rather than rendering an empty screen.
  const screen = screens?.[0] || screens?.[0] || {};
  const imageUri = screen?.onboarding_image;
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    dispatch(fetchOnboardingScreens());
  }, []);

  // useEffect(() => {
  //   if (rehydrated) {
  //     timeoutId = setTimeout(() => {
  //       if (LoginDetails) {
  //         navigation.replace('HomeScreen');
  //       } else {
  //         navigation.replace('Login');
  //       }
  //     }, 2000);
  //   }
  // }, [rehydrated]);

  /* SKELETON LOADER */
  // Only hold the skeleton while the fetch is still running. If it failed we
  // still render the screen, so Skip/Next keep working and the user is never
  // stuck on a blank page.
  if (
    !rehydrated ||
    (onboardingLoading && !screen?.onboarding_heading && !imageUri)
  ) {
    return (
      <View style={styles.container}>
        <StatusBar
          translucent
          backgroundColor="transparent"
          barStyle="dark-content"
        />
        <SkeletonLoader type="onboarding" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="dark-content"
      />

      <View style={styles.bgImage}>
        {/* FastImage keeps the artwork in a native memory + disk cache, so it
            only ever downloads once instead of on every visit. */}
        {!!imageUri && !imageFailed && (
          <FastImage
            source={{
              uri: imageUri,
              priority: FastImage.priority.high,
              cache: FastImage.cacheControl.immutable,
            }}
            style={StyleSheet.absoluteFill}
            resizeMode={FastImage.resizeMode.cover}
            onError={() => setImageFailed(true)}
          />
        )}
        {/* HEADER */}
        <View style={[styles.header, {paddingTop: insets.top + 16}]}>
          <TouchableOpacity
            onPress={() => {
              if (LoginDetails) {
                navigation.navigate('HomeScreen');
              } else {
                navigation.navigate('Login');
              }
            }}
            style={[styles.skipBtn, {top: insets.top + 16}]}
          >
            <Text style={styles.skipText}>Skip</Text>
            <View style={styles.skipArrow}>
              <Icon name="arrow-forward" size={18} color="#fff" />
            </View>
          </TouchableOpacity>
        </View>

        {/* CONTENT */}
        <View style={styles.content}>
          <Text style={styles.title}>
            {cleanApiText(screen?.onboarding_heading)}
          </Text>

          <Text style={styles.subtitle}>
            {cleanApiText(screen?.onboarding_description)}
          </Text>
        </View>
      </View>

      {/* FOOTER */}
      <View style={styles.footer}>
        <View style={styles.dots}>
          {[0, 1, 2].map((_, index) => (
            <View
              key={index}
              style={[
                styles.dot,
                index === 0 && styles.activeDot,
              ]}
            />
          ))}
        </View>

        <TouchableOpacity
          style={styles.nextBtn}
          onPress={() => {
            clearTimeout(timeoutId);
            if (LoginDetails) {
              navigation.navigate('HomeScreen');
            } else {
              navigation.navigate('Login');
            }
          }}
        >
          <Text style={styles.nextText}>Next</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default Page2;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },

  bgImage: {
    flex: 1,
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },

  header: {
    paddingTop: 24,
    paddingHorizontal: 20,
    alignItems: 'flex-end',
  },

  skipBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 18,
    paddingHorizontal: 12,
    paddingVertical: 6,
    elevation: 5,
    position: 'absolute',
    left: 110,
    top: 24,
  },

  skipText: {
    fontSize: 16,
    color: '#D32F2F',
    marginRight: 6,
    fontWeight: '600',
  },

  skipArrow: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#D32F2F',
    justifyContent: 'center',
    alignItems: 'center',
  },

  content: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingHorizontal: 20,
    paddingBottom: 80,
  },

  title: {
    fontSize: 36,
    fontWeight: '800',
    color: '#000',
    marginBottom: 12,
  },

  subtitle: {
    fontSize: 17,
    color: '#333',
    lineHeight: 24,
  },

  footer: {
    position: 'absolute',
    bottom: 30,
    left: 20,
    right: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  dots: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#cfcfcf',
    marginRight: 6,
  },

  activeDot: {
    width: 22,
    backgroundColor: '#000',
  },

  nextBtn: {
    backgroundColor: '#ff9800',
    paddingHorizontal: 26,
    paddingVertical: 12,
    borderRadius: 16,
    elevation: 6,
  },

  nextText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },

  /* SKELETON */

  skeletonImage: {
    width: width,
    height: height * 0.65,
    backgroundColor: '#e0e0e0',
  },

  skeletonSkip: {
    width: 90,
    height: 35,
    borderRadius: 20,
    backgroundColor: '#e0e0e0',
    position: 'absolute',
    top: 60,
    left: 110,
  },

  skeletonContent: {
    position: 'absolute',
    bottom: 120,
    left: 20,
    right: 20,
  },

  skeletonTitle: {
    width: '60%',
    height: 40,
    borderRadius: 8,
    backgroundColor: '#e0e0e0',
    marginBottom: 10,
  },

  skeletonSubtitle: {
    width: '90%',
    height: 18,
    borderRadius: 6,
    backgroundColor: '#e0e0e0',
    marginBottom: 6,
  },

  skeletonFooter: {
    position: 'absolute',
    bottom: 30,
    left: 20,
    right: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  skeletonDots: {
    width: 60,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#e0e0e0',
  },

  skeletonNextBtn: {
    width: 90,
    height: 40,
    borderRadius: 16,
    backgroundColor: '#e0e0e0',
  },
});