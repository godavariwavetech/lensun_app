import React, {useEffect, useRef} from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Easing,
  Image,
  Dimensions,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';

const GREEN = '#138A36';
const GREEN_SOFT = '#3FB265';
const TRACK = '#E9F1EC';

const {width: SCREEN_WIDTH} = Dimensions.get('window');
const BAR_WIDTH = Math.min(SCREEN_WIDTH * 0.46, 200);

/**
 * Full-screen loader for screens that fetch data.
 *
 * Composition, outermost to innermost:
 *   - a very soft background wash so the loader doesn't sit on flat white
 *   - two counter-rotating arcs at different speeds, over a static track
 *   - a dot orbiting the ring, which gives the motion a focal point
 *   - the brand mark breathing in the centre
 *   - the message, and an indeterminate gradient bar sweeping beneath it
 *
 * Every animation runs on the native driver, so it stays smooth while the JS
 * thread is busy with the request we're waiting on.
 *
 * @param {string} message - Optional text below the loader (e.g. "Loading...")
 * @param {string} color - Accent colour (default: brand green)
 */
const ScreenLoader = ({message = 'Loading...', color = GREEN}) => {
  const spinOuter = useRef(new Animated.Value(0)).current;
  const spinInner = useRef(new Animated.Value(0)).current;
  const orbit = useRef(new Animated.Value(0)).current;
  const breathe = useRef(new Animated.Value(0)).current;
  const sweep = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const rotation = (value, duration) =>
      Animated.loop(
        Animated.timing(value, {
          toValue: 1,
          duration,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
      );

    const animations = [
      rotation(spinOuter, 1600),
      rotation(spinInner, 1100),
      rotation(orbit, 2200),
      // Gentle scale/opacity pulse on the logo
      Animated.loop(
        Animated.sequence([
          Animated.timing(breathe, {
            toValue: 1,
            duration: 1000,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(breathe, {
            toValue: 0,
            duration: 1000,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: true,
          }),
        ]),
      ),
      // Indeterminate bar: slides across, pauses, repeats
      Animated.loop(
        Animated.sequence([
          Animated.timing(sweep, {
            toValue: 1,
            duration: 1150,
            easing: Easing.inOut(Easing.cubic),
            useNativeDriver: true,
          }),
          Animated.delay(180),
          Animated.timing(sweep, {
            toValue: 0,
            duration: 0,
            useNativeDriver: true,
          }),
        ]),
      ),
    ];

    animations.forEach(animation => animation.start());
    return () => animations.forEach(animation => animation.stop());
  }, [spinOuter, spinInner, orbit, breathe, sweep]);

  const rotate = value =>
    value.interpolate({inputRange: [0, 1], outputRange: ['0deg', '360deg']});

  const rotateBack = value =>
    value.interpolate({inputRange: [0, 1], outputRange: ['360deg', '0deg']});

  return (
    <LinearGradient
      colors={['#FFFFFF', '#F7FBF8', '#EFF7F2']}
      style={styles.container}>
      <View style={styles.ringWrap}>
        {/* Soft halo */}
        <Animated.View
          style={[
            styles.halo,
            {
              backgroundColor: color,
              opacity: breathe.interpolate({
                inputRange: [0, 1],
                outputRange: [0.05, 0.12],
              }),
              transform: [
                {
                  scale: breathe.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.9, 1.08],
                  }),
                },
              ],
            },
          ]}
        />

        {/* Static track */}
        <View style={styles.track} />

        {/* Outer arc */}
        <Animated.View
          style={[
            styles.outerArc,
            {
              borderTopColor: color,
              borderRightColor: color,
              transform: [{rotate: rotate(spinOuter)}],
            },
          ]}
        />

        {/* Inner arc, spinning the other way at a different speed */}
        <Animated.View
          style={[
            styles.innerArc,
            {
              borderBottomColor: GREEN_SOFT,
              borderLeftColor: GREEN_SOFT,
              transform: [{rotate: rotateBack(spinInner)}],
            },
          ]}
        />

        {/* Orbiting dot */}
        <Animated.View
          style={[styles.orbit, {transform: [{rotate: rotate(orbit)}]}]}>
          <View style={[styles.orbitDot, {backgroundColor: color}]} />
        </Animated.View>

        {/* Brand mark */}
        <Animated.View
          style={{
            transform: [
              {
                scale: breathe.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.94, 1.04],
                }),
              },
            ],
          }}>
          <Image
            source={require('../assets/Logo.png')}
            style={styles.logo}
            resizeMode="contain"
          />
        </Animated.View>
      </View>

      {!!message && (
        <Text style={styles.message} numberOfLines={2}>
          {message}
        </Text>
      )}

      {/* Indeterminate progress bar */}
      <View style={styles.barTrack}>
        <Animated.View
          style={{
            transform: [
              {
                translateX: sweep.interpolate({
                  inputRange: [0, 1],
                  outputRange: [-BAR_WIDTH * 0.45, BAR_WIDTH],
                }),
              },
            ],
          }}>
          <LinearGradient
            start={{x: 0, y: 0}}
            end={{x: 1, y: 0}}
            colors={['transparent', color, 'transparent']}
            style={styles.barFill}
          />
        </Animated.View>
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },

  ringWrap: {
    width: 128,
    height: 128,
    justifyContent: 'center',
    alignItems: 'center',
  },

  halo: {
    position: 'absolute',
    width: 128,
    height: 128,
    borderRadius: 64,
  },

  track: {
    position: 'absolute',
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 3,
    borderColor: TRACK,
  },

  outerArc: {
    position: 'absolute',
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 3,
    borderColor: 'transparent',
  },

  innerArc: {
    position: 'absolute',
    width: 74,
    height: 74,
    borderRadius: 37,
    borderWidth: 2.5,
    borderColor: 'transparent',
  },

  orbit: {
    position: 'absolute',
    width: 96,
    height: 96,
    alignItems: 'center',
  },

  orbitDot: {
    width: 9,
    height: 9,
    borderRadius: 4.5,
    marginTop: -4,
  },

  logo: {
    width: 54,
    height: 54,
  },

  message: {
    marginTop: 26,
    fontSize: 15,
    fontWeight: '600',
    color: '#1F2937',
    letterSpacing: 0.2,
    textAlign: 'center',
  },

  barTrack: {
    width: BAR_WIDTH,
    height: 3,
    borderRadius: 2,
    backgroundColor: TRACK,
    marginTop: 16,
    overflow: 'hidden',
  },

  barFill: {
    width: BAR_WIDTH * 0.45,
    height: 3,
    borderRadius: 2,
  },
});

export default ScreenLoader;
