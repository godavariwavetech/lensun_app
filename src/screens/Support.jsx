import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Linking,
  StatusBar,
  Platform,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import { useDispatch, useSelector } from 'react-redux';
import { getSupport } from '../redux/SupportSlice';
import SkeletonLoader from '../components/SkeletonLoader';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {AppAlert} from '../components/AppAlert';

const SupportScreen = () => {
  const dispatch = useDispatch();
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { supportData, loading } = useSelector(state => state.support);

  useEffect(() => {
    dispatch(getSupport());
  }, []);

  const support = supportData?.[0];

  // 🔹 Universal URL opener
  const openURL = async (url, errorMsg) => {
    try {
      await Linking.openURL(url);
    } catch (error) {
      AppAlert.alert("Couldn't Open", errorMsg, undefined, {type: 'error'});
    }
  };

  // 🔹 Clean phone number
  const formatPhoneNumber = number => {
    if (!number) return '';
    return number.replace(/\s+/g, '').replace('+', '');
  };

  if (loading && !supportData) {
    return (
      <LinearGradient colors={['#1CB5E0', '#000851']} style={styles.container}>
        <SkeletonLoader type="support" />
      </LinearGradient>
    );
  }

  return (
    <LinearGradient
      colors={['#86e0a7', '#30ad5e']}
      style={{flex: 1}}
    >
      {/* Status bar area — matches gradient top color, no gap */}
      <View style={[styles.statusBarFill, {height: insets.top}]} />

      <View style={styles.container}>
        <StatusBar barStyle="light-content" />

        {/* BACK BUTTON */}
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>

      <Text style={styles.heading}>We're Here To Help 💙</Text>
      <Text style={styles.subHeading}>
        Reach out to us anytime
      </Text>

      <View style={styles.card}>

        {/* CALL */}
        <TouchableOpacity
          activeOpacity={0.8}
          style={styles.button}
          onPress={() => {
            if (!support?.contact_number) {
              AppAlert.alert(
                'Phone Support Unavailable',
                'Our support phone number is not available right now. Please reach us by email or WhatsApp.',
                undefined,
                {type: 'info'},
              );
              return;
            }

            const phone = support.contact_number.replace(/\s+/g, '');
            openURL(`tel:${phone}`, "Calling isn't supported on this device.");
          }}
        >
          <LinearGradient
            colors={['#11998e', '#38ef7d']}
            style={styles.iconContainer}
          >
            <Icon name="call" size={22} color="#fff" />
          </LinearGradient>

          <View>
            <Text style={styles.label}>Call Us</Text>
            <Text style={styles.value}>
              {support?.contact_number}
            </Text>
          </View>
        </TouchableOpacity>

        {/* EMAIL */}
        <TouchableOpacity
          activeOpacity={0.8}
          style={styles.button}
          onPress={() => {
            if (!support?.mail_id) {
              AppAlert.alert(
                'Email Support Unavailable',
                'Our support email is not available right now. Please reach us by phone or WhatsApp.',
                undefined,
                {type: 'info'},
              );
              return;
            }

            const email = support.mail_id.trim();
            openURL(`mailto:${email}`, 'No email app was found on this device.');
          }}
        >
          <LinearGradient
            colors={['#ff512f', '#dd2476']}
            style={styles.iconContainer}
          >
            <Icon name="mail" size={22} color="#fff" />
          </LinearGradient>

          <View>
            <Text style={styles.label}>Email Us</Text>
            <Text style={styles.value}>
              {support?.mail_id}
            </Text>
          </View>
        </TouchableOpacity>

        {/* WHATSAPP */}
        <TouchableOpacity
          activeOpacity={0.8}
          style={styles.button}
          onPress={() => {
            if (!support?.whatsapp_number) {
              AppAlert.alert(
                'WhatsApp Support Unavailable',
                'Our WhatsApp number is not available right now. Please reach us by phone or email.',
                undefined,
                {type: 'info'},
              );
              return;
            }

            const phone = formatPhoneNumber(support.whatsapp_number);

            // Better compatibility for Android & iOS
            const url =
              Platform.OS === 'android'
                ? `whatsapp://send?phone=${phone}`
                : `https://wa.me/${phone}`;

            openURL(url, 'WhatsApp is not installed on this device.');
          }}
        >
          <LinearGradient
            colors={['#25D366', '#128C7E']}
            style={styles.iconContainer}
          >
            <Icon name="logo-whatsapp" size={22} color="#fff" />
          </LinearGradient>

          <View>
            <Text style={styles.label}>WhatsApp</Text>
            <Text style={styles.value}>
              {support?.whatsapp_number}
            </Text>
          </View>
        </TouchableOpacity>

      </View>
      </View>
    </LinearGradient>
  );
};

export default SupportScreen;

const styles = StyleSheet.create({
  /* Fills the status bar area with the gradient's top color to avoid a gap */
  statusBarFill: {
    backgroundColor: '#86e0a7',
  },

  container: {
    flex: 1,
    padding: 25,
    justifyContent: 'center',
  },

  backBtn: {
    position: 'absolute',
    top: 10,
    left: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.25)',
    justifyContent: 'center',
    alignItems: 'center',
  },

  heading: {
    fontSize: 26,
    fontWeight: '800',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 8,
  },

  subHeading: {
    fontSize: 15,
    color: '#ddd',
    textAlign: 'center',
    marginBottom: 30,
  },

  card: {
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: 25,
    paddingVertical: 20,
    paddingHorizontal: 15,
    elevation: 10,
  },

  button: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 18,
    paddingHorizontal: 10,
    marginBottom: 15,
    borderRadius: 18,
    backgroundColor: '#fff',
    elevation: 4,
  },

  iconContainer: {
    width: 50,
    height: 50,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },

  label: {
    fontSize: 14,
    color: '#777',
  },

  value: {
    fontSize: 17,
    fontWeight: '700',
    color: '#222',
    marginTop: 3,
  },
});