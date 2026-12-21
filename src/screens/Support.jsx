import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Linking,
  StatusBar,
  Platform,
  Image,
  ScrollView,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { getSupport } from '../redux/SupportSlice';
import SkeletonLoader from '../components/SkeletonLoader';
import {AppAlert} from '../components/AppAlert';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { 
  widthPercentageToDP as wp, 
  heightPercentageToDP as hp 
} from 'react-native-responsive-screen';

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
      <View style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#f8f9fa" />
        <View style={[styles.header, {paddingTop: insets.top + 10}]}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}
            style={styles.backBtn}>
            <Icon name="arrow-back" size={22} color="#000" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Help & Support</Text>
          <View style={{width: 22}} />
        </View>
        <SkeletonLoader type="support" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#f8f9fa" />

      {/* HEADER */}
      <View style={[styles.header, {paddingTop: insets.top + 10}]}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}
          style={styles.backBtn}>
          <Icon name="arrow-back" size={22} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Help & Support</Text>
        <View style={{width: 22}} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{paddingBottom: 40}}>
        {/* LOGO SECTION */}
        <View style={styles.logoSection}>
          <Image 
            source={require('../assets/Logo.png')} 
            style={styles.logo}
            resizeMode="contain"
          />
          {/* <Text style={styles.tagline}>It's Fresh... It's Healthy... It's LenSun...</Text> */}
        </View>

        {/* HEADER SECTION */}
        <View style={styles.headerSection}>
          <Text style={styles.mainTitle}>Customer Support</Text>
          <Text style={styles.subtitle}>We're here to help you 24/7</Text>
        </View>

        {/* DIVIDER WITH QUESTION MARK */}
        <View style={styles.dividerSection}>
          <View style={styles.line} />
          <View style={styles.questionCircle}>
            <Text style={styles.questionMark}>?</Text>
          </View>
          <View style={styles.line} />
        </View>

        {/* ASSISTANCE TEXT */}
        <View style={styles.assistanceSection}>
          <Text style={styles.assistanceTitle}>Need Assistance?</Text>
          <Text style={styles.assistanceText}>
            Connect with our support team through any of the channels below. We'll get back to you as soon as possible.
          </Text>
        </View>

        {/* SUPPORT CARDS */}
        <View style={styles.cardsContainer}>
          {/* CALL BUTTON */}
          <TouchableOpacity
            activeOpacity={0.7}
            style={styles.supportCard}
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
            <View style={[styles.cardIcon, {backgroundColor: '#16a34a'}]}>
              <Icon name="call" size={24} color="#fff" />
            </View>

            <View style={styles.cardContent}>
              <Text style={styles.cardLabel}>Call Us</Text>
              <Text style={styles.cardValue}>
                {support?.contact_number || 'Not available'}
              </Text>
              <Text style={styles.cardHint}>Available 24/7</Text>
            </View>

            <Icon name="chevron-forward" size={24} color="#FF5900" />
          </TouchableOpacity>

          {/* EMAIL BUTTON */}
          <TouchableOpacity
            activeOpacity={0.7}
            style={styles.supportCard}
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
            <View style={[styles.cardIcon, {backgroundColor: '#ef4444'}]}>
              <Icon name="mail" size={24} color="#fff" />
            </View>

            <View style={styles.cardContent}>
              <Text style={styles.cardLabel}>Email Us</Text>
              <Text style={styles.cardValue}>
                {support?.mail_id || 'Not available'}
              </Text>
              <Text style={styles.cardHint}>We'll respond within 24 hours</Text>
            </View>

            <Icon name="chevron-forward" size={24} color="#FF5900" />
          </TouchableOpacity>

          {/* WHATSAPP BUTTON */}
          <TouchableOpacity
            activeOpacity={0.7}
            style={styles.supportCard}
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
            <View style={[styles.cardIcon, {backgroundColor: '#16a34a'}]}>
              <Icon name="logo-whatsapp" size={24} color="#fff" />
            </View>

            <View style={styles.cardContent}>
              <Text style={styles.cardLabel}>WhatsApp</Text>
              <Text style={styles.cardValue}>
                {support?.whatsapp_number || 'Not available'}
              </Text>
              <Text style={styles.cardHint}>Quick & convenient support</Text>
            </View>

            <Icon name="chevron-forward" size={24} color="#FF5900" />
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};

export default SupportScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: wp('4%'),
    paddingBottom: 12,
    backgroundColor: '#f8f9fa',
  },
  backBtn: {
    width: 22,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000',
  },

  logoSection: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: hp('3%'),
    marginTop: hp('2%'),
    marginBottom: hp('0%'),
    minHeight: hp('20%'),
  },

  logo: {
    width: wp('50%'),
    height: hp('12%'),
    resizeMode: 'contain',
  },

  tagline: {
    fontSize: 13,
    color: '#1e3a8a',
    fontStyle: 'italic',
    fontWeight: '500',
  },

  headerSection: {
    alignItems: 'center',
    paddingHorizontal: wp('5%'),
    marginBottom: hp('3%'),
    marginTop: hp('1%'),
  },

  mainTitle: {
    fontSize: 32,
    fontWeight: '800',
    color: '#0f172a',
    marginBottom: 4,
  },

  subtitle: {
    fontSize: 15,
    color: '#9ca3af',
    marginBottom: 8,
  },

  dividerSection: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 80,
    marginBottom: 24,
  },

  line: {
    flex: 1,
    height: 1.5,
    backgroundColor: '#e5e7eb',
  },

  questionCircle: {
    width: 40,
    height: 40,
    borderRadius: 25,
    backgroundColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 12,
    borderWidth: 2,
    borderColor: '#FF5900'
  },

  questionMark: {
    fontSize: 26,
    fontWeight: '500',
    color: '#FF5900',
  },

  assistanceSection: {
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 28,
  },

  assistanceTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#0f172a',
    marginBottom: 10,
  },

  assistanceText: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    lineHeight: 22,
  },

  cardsContainer: {
    paddingHorizontal: 16,
    gap: 12,
  },

  supportCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 14,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 3,
    shadowOffset: {width: 0, height: 1},
  },

  cardIcon: {
    width: 50,
    height: 50,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    flexShrink: 0,
  },

  cardContent: {
    flex: 1,
  },

  cardLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 2,
  },

  cardValue: {
    fontSize: 13,
    color: '#6b7280',
    fontWeight: '500',
  },

  cardHint: {
    fontSize: 12,
    color: '#9ca3af',
    marginTop: 2,
    fontStyle: 'italic',
  },
});
