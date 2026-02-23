import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TextInput,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import { useDispatch, useSelector } from 'react-redux';
import { requestLoginOtp } from '../redux/reducers/auth';
import ScreenLoader from '../components/ScreenLoader';

const LoginScreen = () => {
  const [mobileNumber, setMobileNumber] = useState('9505376423');
  const navigation = useNavigation();
  const dispatch = useDispatch();
  
  const { otp, status, loading } = useSelector((state) => state.Auth);

  const handleLogin = async  () => {
    if (mobileNumber.length !== 10) {
      alert('Please enter a valid 10-digit mobile number.');
      return;
    }
    
   const response = await dispatch(requestLoginOtp(mobileNumber));
    // console.log(response,"''''''''''''''''''''''''''''''''''''''''''''")
   if (response.payload?.status === 200 ) {
      navigation.navigate('Otp', { mobile: mobileNumber,otpValue:response.payload.loginotp });
    }
    // navigation.navigate('Otp', {mobileNumber});
  };
 

  if (loading) {
    return <ScreenLoader message="Sending OTP..." />;
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      {/* 🔹 Background Grid Images */}
      <View style={styles.gridWrapper}>
        <Image source={require('../assets/fruits.png')} style={styles.gridImg} />
        <Image source={require('../assets/snacks.png')} style={styles.gridImg} />
        <Image source={require('../assets/blueberry.png')} style={styles.gridImg} />
        <Image source={require('../assets/fruits.png')} style={styles.gridImg} />
        <Image source={require('../assets/softdrinks.png')} style={styles.gridImg} />
        <Image source={require('../assets/Chicken.png')} style={styles.gridImg} />
        <Image source={require('../assets/blueberry.png')} style={styles.gridImg} />
        <Image source={require('../assets/spices.png')} style={styles.gridImg} />
      </View>

      {/* 🔹 Gradient Overlay */}
      <LinearGradient
        colors={[
          'rgba(255,255,255,0)',
          'rgba(255,255,255,0.5)',
          'rgba(255,255,255,0.85)',
          '#FFFFFF',
        ]}
        locations={[0, 0.4, 0.7, 1]}
        style={styles.gradientOverlay}
      />

      {/* 🔹 Foreground Content */}
      <Text style={styles.brand}>LenSun</Text>
      <Text style={styles.subtitle}>Login with your mobile number</Text>

      <View style={styles.inputWrapper}>
        <Text style={styles.countryCode}>+91</Text>
        <TextInput
          value={mobileNumber}
          onChangeText={setMobileNumber}
          placeholder="enter mobile number"
          keyboardType="number-pad"
          style={styles.input}
          placeholderTextColor="#999"
          maxLength={10}
        />
      </View>

      <TouchableOpacity onPress={handleLogin} style={styles.button}>
        <Text style={styles.buttonText}>Continue</Text>
      </TouchableOpacity>

      <Text style={styles.terms}>
        By continuing, you agree to our{' '}
        <Text style={styles.link}>Terms of Services</Text> &{' '}
        <Text style={styles.link}>Privacy policy</Text>
      </Text>
    </View>
  );
};

export default LoginScreen;
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    paddingTop: 80,
  },

  /* Background Grid */
  gridWrapper: {
    position: 'absolute',
    top: 80,
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
    paddingHorizontal: 10,
  },

  gridImg: {
    width: 110,
    height: 110,
    borderRadius: 22,
    marginBottom: 20,
    opacity: 0.25,
    backgroundColor: '#E9F8E8',
    resizeMode: 'contain',
    padding: 16,

    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 4,
  },

  /* Gradient */
  gradientOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },

  /* Text */
  brand: {
    fontSize: 40,
    fontWeight: '700',
    color: '#000',
    marginTop: 320,
  },

  subtitle: {
    fontSize: 16,
    color: '#777',
    marginTop: 6,
    marginBottom: 30,
  },

  /* Input */
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '85%',
    height: 56,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#DDD',
    paddingHorizontal: 14,
    marginBottom: 18,
    backgroundColor: '#FFF',
  },

  countryCode: {
    fontSize: 18,
    fontWeight: '600',
    marginRight: 10,
    color: '#000',
  },

  input: {
    flex: 1,
    fontSize: 18,
    color: '#000',
  },

  /* Button */
  button: {
    width: '85%',
    height: 56,
    borderRadius: 14,
    backgroundColor: '#0A9F1C',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },

  buttonText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFF',
  },

  /* Terms */
  terms: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    paddingHorizontal: 30,
  },

  link: {
    textDecorationLine: 'underline',
    color: '#000',
  },
});

