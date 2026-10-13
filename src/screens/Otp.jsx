import React, {useRef, useState, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  StatusBar,
  Image,
} from 'react-native';
import {useDispatch, useSelector} from 'react-redux';
import {requestLoginOtp, customerLogin} from '../redux/reducers/auth';
import {CommonActions} from '@react-navigation/native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import ScreenLoader from '../components/ScreenLoader';
import Icon from 'react-native-vector-icons/Ionicons';

const Otp = ({navigation, route}) => {
  const mobile = route?.params?.mobile;
  const [otpValue, setOtpValue] = useState(String(route?.params?.otpValue));

  const [otp, setOtp] = useState(['', '', '', '']);

  const [timer, setTimer] = useState(30);

  const inputs = useRef([]);

  const dispatch = useDispatch();
  const insets = useSafeAreaInsets();
  const authLoading = useSelector(state => state.Auth?.loading);

  /* TIMER */
  useEffect(() => {
    if (timer === 0) return;

    const interval = setInterval(() => {
      setTimer(t => t - 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [timer]);

  /* VERIFY OTP */
  useEffect(() => {
    const enteredOtp = otp.join('').trim();
    const serverOtp = String(otpValue).trim();

    if (enteredOtp.length == 4) {
      if (enteredOtp == serverOtp) {
        dispatch(customerLogin({mobile, locationId: 1})).then(action => {
          if (customerLogin.fulfilled.match(action) && action.payload?.data) {
            navigation.dispatch(
              CommonActions.reset({
                index: 0,
                routes: [{name: 'HomeScreen'}],
              }),
            );
          } else {
            alert('Login failed. Please try again.');
            setOtp(['', '', '', '']);
            inputs.current[0]?.focus();
          }
        });
      } else {
        alert('Invalid OTP');
        setOtp(['', '', '', '']);
        inputs.current[0]?.focus();
      }
    }
  }, [dispatch, mobile, navigation, otp, otpValue]);

  /* HANDLE INPUT */
  const handleChange = (text, index) => {
    const cleaned = text.replace(/[^0-9]/g, '');

    if (cleaned.length > 1) return;

    const newOtp = [...otp];
    newOtp[index] = cleaned;
    setOtp(newOtp);

    if (cleaned && index < 3) {
      inputs.current[index + 1]?.focus();
    }
  };

  /* BACKSPACE SUPPORT */
  const handleKeyPress = (e, index) => {
    if (e.nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
      inputs.current[index - 1]?.focus();
    }
  };

  /* RESEND OTP */
  const reSend = async () => {
    const response = await dispatch(requestLoginOtp(mobile));

    if (response.payload?.status === 200) {
      setOtpValue(String(response.payload.loginotp));
      setTimer(30);
      setOtp(['', '', '', '']);
      inputs.current[0]?.focus();
    }
  };

  if (authLoading) {
    return <ScreenLoader message="Verifying..." />;
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      {/* HEADER */}
      <View style={[styles.header, {paddingTop: insets.top}]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={24} />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>OTP Verification</Text>

        <View style={{width: 30}} />
      </View>

      {/* LOGO */}
      <View style={styles.logoContainer}>
        <Image
          source={require('../assets/Logo.png')}
          style={styles.logo}
          resizeMode="contain"
        />
      </View>

      {/* INFO */}
      <Text style={styles.info}>
        We Have Sent a verification code to
      </Text>

      <Text style={styles.mobile}>{mobile}</Text>

      {/* OTP INPUT */}
      <View style={styles.otpRow}>
        {otp.map((digit, index) => (
          <TextInput
            key={index}
            ref={ref => (inputs.current[index] = ref)}
            value={digit}
            onChangeText={text => handleChange(text, index)}
            onKeyPress={e => handleKeyPress(e, index)}
            keyboardType="number-pad"
            maxLength={1}
            style={styles.otpBox}
            autoFocus={index === 0}
          />
        ))}
      </View>

      {/* RESEND */}
      <TouchableOpacity disabled={timer > 0} onPress={reSend}>
        <Text style={styles.resend}>
          {timer > 0 ? `Resend OTP in ${timer}s` : 'Resend OTP'}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

export default Otp;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 24,
  },

  header: {
    marginTop: 50,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
  },

  logoContainer: {
    alignItems: 'center',
    marginTop: 70,
  },

  logo: {
    width: 260,
    height: 120,
  },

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
    textAlign: 'center',
  },

  otpRow: {
    marginTop: 40,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },

  otpBox: {
    width: 60,
    height: 60,
    borderWidth: 1.5,
    borderColor: '#D0D0D0',
    borderRadius: 12,
    textAlign: 'center',
    fontSize: 22,
    fontWeight: '700',
  },

  resend: {
    marginTop: 30,
    fontSize: 16,
    textAlign: 'center',
    backgroundColor: '#06f335',
    padding: 14,
    borderRadius: 8,
  },
});
