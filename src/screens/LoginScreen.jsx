import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TextInput,
  TouchableOpacity,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableWithoutFeedback,
  Keyboard,
  Linking,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import {useDispatch, useSelector} from 'react-redux';
import {requestLoginOtp} from '../redux/reducers/auth';
import ScreenLoader from '../components/ScreenLoader';

const LoginScreen = ({route}) => {
  const [mobileNumber, setMobileNumber] = useState('');
  const [error, setError] = useState('');
  const redirectTo = route?.params?.redirectTo || 'HomeScreen';

  const navigation = useNavigation();
  const dispatch = useDispatch();
  const {loading} = useSelector(state => state.Auth);

  // ✅ Indian Mobile Validation
  const validateMobile = number => {
    const regex = /^[6-9]\d{9}$/;

    if (!number) return 'Mobile number is required';
    if (!regex.test(number))
      return 'Enter valid 10-digit mobile number';

    return '';
  };

  const handleLogin = async () => {
    const validationError = validateMobile(mobileNumber);

    if (validationError) {
      setError(validationError);
      return;
    }

    setError('');

    const response = await dispatch(requestLoginOtp(mobileNumber));

    if (response.payload?.status === 200) {
      navigation.navigate('Otp', {
        mobile: mobileNumber,
        otpValue: response.payload.loginotp,
        redirectTo,
      });
    }
  };

  if (loading) {
    return <ScreenLoader message="Sending OTP..." />;
  }

  const isValid = /^[6-9]\d{9}$/.test(mobileNumber);

  return (
    <KeyboardAvoidingView
      style={{flex: 1}}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <ScrollView
          contentContainerStyle={{flexGrow: 1}}
          keyboardShouldPersistTaps="handled">
          <View style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

            {/* Background Grid */}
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

            <View style={styles.content}>
              <Text style={styles.brand}>LenSun</Text>
              <Text style={styles.subtitle}>
                Login with your mobile number
              </Text>

              <View style={[
                styles.inputWrapper,
                error ? {borderColor: 'red'} : null,
              ]}>
                <Text style={styles.countryCode}>+91</Text>
                <TextInput
                  value={mobileNumber}
                  onChangeText={text => {
                    const cleaned = text.replace(/[^0-9]/g, '');
                    setMobileNumber(cleaned);
                    setError('');
                  }}
                  placeholder="Enter mobile number"
                  keyboardType="number-pad"
                  style={styles.input}
                  placeholderTextColor="#999"
                  maxLength={10}
                />
              </View>

              {error ? (
                <Text style={styles.errorText}>{error}</Text>
              ) : null}

              <TouchableOpacity
                onPress={handleLogin}
                disabled={!isValid}
                style={[
                  styles.button,
                  {opacity: isValid ? 1 : 0.5},
                ]}>
                <Text style={styles.buttonText}>Continue</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() =>
                  Linking.openURL('https://lensun.in/terms-of-use')
                }>
                <Text style={styles.terms}>
                  By continuing, you agree to our{' '}
                  <Text style={styles.link}>Terms of Services</Text> &{' '}
                  <Text style={styles.link}>Privacy Policy</Text>
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.guestBtn}
                onPress={() => navigation.navigate('HomeScreen')}>
                <Text style={styles.guestText}>Continue as Guest</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
};

export default LoginScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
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

  gradientOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },

  content: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingTop: 380,
  },

  brand: {
    fontSize: 40,
    fontWeight: '700',
    color: '#000',
  },

  subtitle: {
    fontSize: 16,
    color: '#777',
    marginTop: 6,
    marginBottom: 30,
  },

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
  guestBtn: {
    marginTop: 16,
  },
  guestText: {
    fontSize: 15,
    color: '#555',
    textDecorationLine: 'underline',
  },
  errorText: {
  color: 'red',
  fontSize: 13,
  marginTop: -10,
  marginBottom: 10,
  alignSelf: 'flex-start',
  marginLeft: '8%',
},
});
