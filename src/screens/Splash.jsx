import { View, Text, StyleSheet } from 'react-native';
import React, { useEffect } from 'react';
import { useSelector } from 'react-redux';

const Splash = ({ navigation }) => {
  const LoginDetails=useSelector(state=>state.Auth.customer);
  const { rehydrated } = useSelector(state => state.Auth._persist);
  // console.log(LoginDetails,"[[[[[[------------------sssssssssssss------------------------------")

  useEffect(() => {
    // const timer = setTimeout(() => {
    // }, 1000);

    // return () => clearTimeout(timer);

    if (rehydrated) {
      console.log(LoginDetails,">>>>>>>>>>>>>>>>>>LoginDetails")
      setTimeout(() => {
        if (LoginDetails) {
          navigation.replace('BottomTabs');
        }
        else{
      navigation.replace('Page'); 

        }
      }, 500);
    }


    
  }, [rehydrated,LoginDetails]);

  return (
    <View>
      <View
        style={{
          alignItems: 'center',
          backgroundColor: '#fff',
          height: '100%',
          width: '100%',
        }}
      >
        <Text style={styles.brand}>LenSun</Text>
        <Text style={styles.subtitle}>Login with your mobile number</Text>

        <Text style={styles.subtitle1}>
          Fresh Groceries & Tasty Bites,{'\n'}
          Delivered Fast!
        </Text>
      </View>
    </View>
  );
};

export default Splash;

const styles = StyleSheet.create({
  brand: {
    fontFamily: 'SFProDisplay-Bold',
    fontSize: 48.29,
    fontWeight: '700',
    lineHeight: 48.29,
    letterSpacing: 0,
    textAlign: 'center',
    color: '#000',
    paddingTop: 380,
  },
  subtitle: {
    fontFamily: 'SFProDisplay-Regular',
    fontSize: 16,
    letterSpacing: 0,
    textAlign: 'center',
    color: '#717171',
    fontWeight: '500',
  },
  subtitle1: {
    fontFamily: 'SFProDisplay-Regular',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0,
    textAlign: 'center',
    color: '#545454',
    paddingTop: 140,
  },
});
