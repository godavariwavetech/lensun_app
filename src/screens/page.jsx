import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';


const Page = () => {
  const navigation = useNavigation();
  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#DDF9C7" />

      {/* HEADER */}
      <View style={styles.header}>
        <Text style={styles.logo}>LenSun</Text>

        <TouchableOpacity style={styles.skipBtn}>
          <Text style={styles.skipText}>Skip</Text>
          <View style={styles.skipArrow}>
            <Text style={styles.arrow}>→</Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* IMAGE */}
      <Image
        source={require('../assets/Page1.png')}
        style={styles.image}
        resizeMode="contain"
      />

      {/* TEXT */}
      <View style={styles.textBlock}>
        <Text style={styles.title}>
          Affordable Organic{'\n'}for Everyone
        </Text>

        <Text style={styles.subtitle}>
          Get affordable organic groceries made{'\n'}
          for everyone, every single day.
        </Text>
      </View>

      {/* FOOTER */}
      <View style={styles.footer}>
        <View style={styles.dots}>
          <View style={[styles.dot, styles.activeDot]} />
          <View style={styles.dot} />
          <View style={styles.dot} />
          <View style={styles.dot} />
        </View>

        <TouchableOpacity onPress={() => navigation.navigate('Page2')} style={styles.nextBtn}>
          <Text style={styles.nextText}>Next</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default Page;

const styles = StyleSheet.create({
  /* FULL SCREEN + GRADIENT-LIKE FEEL */
  container: {
    height: '100%',
    width: '100%',
    backgroundColor: '#DDF9C7',
    paddingHorizontal: 20,
  },

  /* HEADER */
  header: {
    marginTop: 50,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  logo: {
    fontSize: 28,
    fontWeight: '700',
    color: '#000',
  },

  skipBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 30,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },

  skipText: {
    fontSize: 16,
    color: '#22C55E',
    marginRight: 8,
  },

  skipArrow: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#22C55E',
    justifyContent: 'center',
    alignItems: 'center',
  },

  arrow: {
    color: '#FFF',
    fontWeight: '700',
  },

  /* IMAGE */
  image: {
    width: '100%',
    height: 360,
    marginTop: 40,
  },

  /* TEXT */
  textBlock: {
    marginTop: 20,
  },

  title: {
    fontSize: 40,              // 🔥 bigger
    fontWeight: '800',
    color: '#000',
    lineHeight: 46,
    marginBottom: 14,
  },

  subtitle: {
    fontSize: 17,
    color: '#333',
    lineHeight: 24,            // 🔥 more readable
  },

  /* FOOTER */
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
  },

  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#CFCFCF',
    marginRight: 6,
  },

  activeDot: {
    width: 22,
    backgroundColor: '#000',
  },

  nextBtn: {
    backgroundColor: '#FF9800',
    paddingHorizontal: 26,
    paddingVertical: 14,
    borderRadius: 16,
  },

  nextText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '700',
  },
});
