import { useNavigation } from '@react-navigation/native';
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  StatusBar,
} from 'react-native';

const Page2 = () => {
    const navigation = useNavigation();
  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8C2C2" />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.logo}>LenSun</Text>

        <TouchableOpacity style={styles.skipBtn}>
          <Text style={styles.skipText}>Skip</Text>
          <View style={styles.skipArrow}>
            <Text style={styles.arrow}>→</Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* Angled Background */}
      <View style={styles.redShape} />
      <View style={styles.upShape} />
      <View style={styles.downShape} />



      {/* Chicken Image */}
      <Image
        source={require('../assets/Page2.png')} // chicken image
        style={styles.image}
        resizeMode="contain"
      />

      {/* Text Content */}
      <View style={styles.textBlock}>
        <Text style={styles.title}>
          Fresh Cuts.{'\n'}
          Fair Prices.
        </Text>

        <Text style={styles.subtitle}>
          Carefully selected, perfectly cut{'\n'}
          for every family, every day.
        </Text>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <View style={styles.dots}>
          <View style={styles.dot} />
          <View style={[styles.dot, styles.activeDot]} />
          <View style={styles.dot} />
          <View style={styles.dot} />
        </View>

        <TouchableOpacity onPress={()=>navigation.navigate('Login')} style={styles.nextBtn}>
          <Text style={styles.nextText}>Next</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default Page2;

const styles = StyleSheet.create({
  /* ROOT */
  container: {
    height: '100%',
    width: '100%',
    backgroundColor: '#F8C2C2',
    paddingHorizontal: 20,
  },

  /* HEADER */
  header: {
    marginTop: 50,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    zIndex: 10,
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
    color: '#E53935',
    marginRight: 8,
  },

  skipArrow: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#E53935',
    justifyContent: 'center',
    alignItems: 'center',
  },

  arrow: {
    color: '#FFF',
    fontWeight: '700',
  },

  /* ANGLED RED SHAPE */
 
  
  upShape: {
    position: 'absolute',
    top: 240,
    left: -100,
    width: '100%',
    height: 260,
    backgroundColor: '#EE4141',
    transform: [{ rotate: '-130deg' }],
  },
  downShape: {
    position: 'absolute',
    top: 240,
    left: -100,
    width: '180%',
    height: 260,
    backgroundColor: '#cf7474',
    transform: [{ rotate: '-50deg' }],
  },
   redShape: {
    position: 'absolute',
    top: 240,
    left: -100,
    width: '180%',
    height: 260,
    backgroundColor: '#EE4141',
    zIndex: 1,
    transform: [{ rotate: '-20deg' }],},
  /* IMAGE */
  image: {
    width: '100%',
    height: 340,
    marginTop: 120,
    zIndex: 5,
  },

  /* TEXT */
  textBlock: {
    marginTop: 30,
  },

  title: {
    fontSize: 40,
    fontWeight: '800',
    color: '#000',
    lineHeight: 46,
    marginBottom: 14,
  },

  subtitle: {
    fontSize: 17,
    color: '#333',
    lineHeight: 24,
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
    backgroundColor: '#D3D3D3',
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
