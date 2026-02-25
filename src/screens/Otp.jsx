import React, {useRef, useState, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { requestLoginOtp } from '../redux/reducers/auth';
import { CommonActions } from '@react-navigation/native';
import {customerLogin} from '../redux/reducers/auth';
import ScreenLoader from '../components/ScreenLoader';

const Otp = ({navigation, route}) => {
  const mobile = route?.params?.mobile ;
  // const otpValue=route?.params?.otpValue;

  const [otp, setOtp] = useState('');
  const [otpValue,setotpValue]=useState(route?.params?.otpValue);
  const [timer, setTimer] = useState(5);
  const inputRef = useRef(null);
  const dispatch = useDispatch();
  // Countdown timer
  useEffect(() => {
    console.log(otp,otpValue)
    if (otp.length === 4 && otp ==otpValue) {
      dispatch(customerLogin({ mobile, locationId: 1 }))
      navigation.dispatch(
                CommonActions.reset({
                  index: 0,
                  routes: [{ name: 'HomeScreen' }],
                })
              )

      
    }else if(otp.length ===4 && otp !=otpValue){
      alert('Invalid OTP. Please try again.');
      setOtp('');
    }

    if (timer === 0) return;
    const interval = setInterval(() => {
      setTimer(t => t - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [timer,otp]);


  const authLoading = useSelector(state => state.Auth?.loading);

  const reSend = async () => {
    const response = await dispatch(requestLoginOtp(mobile));
    if (response.payload?.status === 200 ) {
      setotpValue(response.payload.loginotp);
      setTimer(5);
    }
  }

  if (authLoading && otp.length !== 4) {
    return <ScreenLoader message="Verifying..." />;
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backArrow}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>OTP Verification</Text>
        <View style={{width: 30}} />
      </View>

      {/* Brand */}
      <Text style={styles.brand}>LenSun</Text>

      {/* Info */}
      <Text style={styles.info}>We Have Sent a verification code to</Text>
      <Text style={styles.mobile}>{mobile}</Text>

      {/* OTP Boxes */}
      <TouchableOpacity
        activeOpacity={1}
        onPress={() => inputRef.current.focus()}
        style={styles.otpRow}>
        {[0, 1, 2, 3].map(index => (
          <View
            key={index}
            style={[styles.otpBox, otp.length === index && styles.activeBox]}>
            <Text style={styles.otpText}>{otp[index] || ''}</Text>
          </View>
        ))}
      </TouchableOpacity>

      {/* Hidden Input */}
      <TextInput
        ref={inputRef}
        value={otp}
        onChangeText={text => {
          if (text.length <= 4) setOtp(text.replace(/[^0-9]/g, ''));
        }}
        keyboardType="number-pad"
        maxLength={4}
        style={styles.hiddenInput}
        autoFocus
      />

      {/* Resend */}
     <TouchableOpacity
     onPress={reSend}>

      <Text style={styles.resend}>
        {timer > 0 ? `Resend OTP in ${timer}` : 'Resend OTP'}
      </Text>
     </TouchableOpacity>

    </View>
  );
};

export default Otp;

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    height: '100%',
    width: '100%',
    paddingHorizontal: 24,
  },

  /* Header */
  header: {
    marginTop: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  backArrow: {
    fontSize: 24,
    color: '#000',
  },

  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
  },

  /* Brand */
  brand: {
    marginTop: 80,
    fontSize: 40,
    fontWeight: '800',
    color: '#000',
    textAlign: 'center',
  },

  /* Info */
  info: {
    marginTop: 40,
    fontSize: 16,
    color: '#777',
    textAlign: 'center',
  },

  mobile: {
    marginTop: 6,
    fontSize: 18,
    fontWeight: '700',
    color: '#000',
    textAlign: 'center',
  },

  /* OTP */
  otpRow: {
    marginTop: 40,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 30,
  },

  otpBox: {
    width: 56,
    height: 56,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#D0D0D0',
    justifyContent: 'center',
    alignItems: 'center',
  },

  activeBox: {
    borderColor: '#000',
  },

  otpText: {
    fontSize: 22,
    fontWeight: '700',
    color: '#000',
  },

  hiddenInput: {
    position: 'absolute',
    opacity: 0,
  },

  /* Resend */
  resend: {
    marginTop: 30,
    fontSize: 16,
    color: '#0d0d0d',
    textAlign: 'center',
    alignContent:'center',  
    alignItems:'center',
    justifyContent:'center',
    
    height: 50,
    width: '100%',
    backgroundColor: '#06f335',
    padding:12,
    borderRadius:8,
  },
});
