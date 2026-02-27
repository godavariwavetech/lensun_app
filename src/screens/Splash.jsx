import { View, Text, StyleSheet, Image } from 'react-native';
import React, { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
let timeoutId=null


const Splash = ({  }) => {
 const navigation=useNavigation()
     const LoginDetails=useSelector(state=>state?.Auth.customer);
     const { rehydrated } = useSelector(state => state.Auth._persist);
     console.log(rehydrated,"[[[[[[------------------sssssssssssss------------------------------")
   
     useEffect(() => {
       // const timer = setTimeout(() => {
       // }, 1000);
   
       // return () => clearTimeout(timer);
   
       if (rehydrated) {
         console.log(LoginDetails,">>>>>>>>>>>>>>>>>>LoginDetails")
        timeoutId= setTimeout(() => {
           if (LoginDetails) {
             navigation.replace('HomeScreen');
           }
           else{
         navigation.replace('Page'); 
   
           }
         }, 2000);
       }
   
   
       
     }, [rehydrated]);

  // useEffect(() => {
  //   const timer = setTimeout(() => {
  //     navigation.navigate('Page')
  //   }, 1000);

  //   return () => clearTimeout(timer);

    
    
  // }, []);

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
        <Image style={{

          width: 200,
          height: 80,
          justifyContent:'center',
          alignItems:'center',
          alignContent:'center',
          opacity: 1,
          top:400,
          zIndex:100

        }} source={require('../assets/Logo.png')}/>
        {/* <Text style={styles.subtitle}>Login with your mobile number</Text>

        <Text style={styles.subtitle1}>
          Fresh Groceries & Tasty Bites,{'\n'}
          Delivered Fast!
        </Text> */}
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
