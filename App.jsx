import React, { useEffect, useRef, useState } from 'react';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import Toast from 'react-native-toast-message';
import { View, Text, AppState, Platform, StyleSheet, TouchableOpacity } from 'react-native';
import { requestNotificationPermission } from './src/services/NotificationsService';

import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Splash from './src/screens/Splash';
import Page from './src/screens/page';
import Page2 from './src/screens/Page2';
import LoginScreen from './src/screens/LoginScreen';
import Home from './src/screens/Home';
import Otp from './src/screens/Otp';
import { store, persistorStore } from './src/redux/store';
import SubCategories from './src/screens/SubCategories';
import ProductsScreen from './src/screens/Grocery/ProductsScreen';
import ProductDetails from './src/screens/Grocery/ProductDetails';
import BottomTabs from './src/screens/BottomTabs';
import Search from './src/screens/Search';
import Categories from './src/screens/BulkOrders';
import AddressScreen from './src/screens/AddressScreen';
import AddressListScreen from './src/screens/AddressListScreen';
import OrderPlacedScreen from './src/screens/OrderPlacedScreen';
import MyOrderScreen from './src/screens/MyOrderScreen';
import OrderDetails from './src/screens/OrderDetails';
import HomeScreen from './src/screens/HomeScreen';
import CouponScreen from './src/screens/CouponScreen';
import CartScreen from './src/screens/CartScreen';
import ProfileScreen from './src/screens/MyProfile';
import Wishlist from './src/screens/Wishlist';
import SavedListScreen from './src/screens/SavedListScreen';
import VersionCheck from 'react-native-version-check';
import { Linking } from 'react-native';
import {AppAlertHost} from './src/components/AppAlert';
import SupportScreen from './src/screens/Support';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import MainNavigation from './src/navigation/MainNavigation';
import { fetchFCMToken } from './src/services/NotificationsService';


const Stack = createNativeStackNavigator();

// LenSun's App Store listing. Used when the version check couldn't hand us a
// store URL (e.g. the lookup failed on the second call). itms-apps opens the
// App Store app directly; the https link is the fallback if that is refused.
const IOS_APP_ID = '6769783061';
const IOS_STORE_URL = `itms-apps://apps.apple.com/app/id${IOS_APP_ID}`;
const IOS_STORE_WEB_URL = `https://apps.apple.com/app/id${IOS_APP_ID}`;

const App = () => {
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  // Store link from the last successful version check, so "Update Now" doesn't
  // depend on a second network round trip.
  const storeUrlRef = useRef(null);

  // Request notification permission as early as possible so the
  // system prompt appears and FCM token fetching can succeed.
  // Deferred slightly to avoid racing with store rehydration.
  useEffect(() => {
    const timer = setTimeout(() => {
      requestNotificationPermission().catch(err =>
        console.warn('Notification permission request failed:', err),
      );
    }, 500);
    return () => clearTimeout(timer);
  }, []);
const checkForUpdate = async () => {
    try {
      const res = await VersionCheck.needUpdate();
      if (res?.isNeeded) {
        storeUrlRef.current = res.storeUrl || null;
        setShowUpdateModal(true);
      } else {
        setShowUpdateModal(false);
      }
    } catch (error) {
      console.log('Error checking for updates:', error);
    }
  };
  useEffect(()  => {
    fetchFCMToken()
    // Check on cold start too; the listener below only fires on foreground.
    checkForUpdate();
  const subscription = AppState.addEventListener('change', (nextAppState) => {
      if (nextAppState === 'active') {
        checkForUpdate();
      }
    });
    return () => {
      subscription.remove();
    };
  }, []);

  const handleUpdate = async () => {
    try {
      let storeUrl = storeUrlRef.current;
      if (!storeUrl) {
        storeUrl =
          Platform.OS === 'ios'
            ? IOS_STORE_URL
            : (await VersionCheck.needUpdate())?.storeUrl;
      }
      if (!storeUrl) {
        return;
      }

      try {
        await Linking.openURL(storeUrl);
      } catch (openError) {
        if (Platform.OS !== 'ios') {
          throw openError;
        }
        await Linking.openURL(IOS_STORE_WEB_URL);
      }
    } catch (error) {
      console.log('Store link error:', error);
    } finally {
      setShowUpdateModal(false);
    }
  };


  return (
      <SafeAreaProvider>
    <Provider  store={store}>
      <View style={{flex:1}}>
      <PersistGate loading={null} persistor={persistorStore}>
       <MainNavigation  />
        <Toast
          config={{
            success: ({text1, text2}) => (
              <View
                style={{
                  height: 60,
                  width: '90%',
                  backgroundColor: '#2ECC71',
                  borderRadius: 12,
                  padding: 16,
                  flexDirection: 'row',
                  alignItems: 'center',
                  shadowColor: '#000',
                  shadowOffset: {width: 0, height: 4},
                  shadowOpacity: 0.3,
                  shadowRadius: 8,
                  elevation: 8,
                }}>
                <View
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 16,
                    backgroundColor: '#fff',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginRight: 12,
                  }}>
                  <Text style={{fontSize: 18}}>✓</Text>
                </View>
                <View style={{flex: 1}}>
                  <Text
                    style={{
                      color: '#fff',
                      fontSize: 16,
                      fontWeight: '700',
                      marginBottom: 2,
                    }}>
                    {text1}
                  </Text>
                  {text2 && (
                    <Text style={{color: '#fff', fontSize: 13, opacity: 0.9}}>
                      {text2}
                    </Text>
                  )}
                </View>
              </View>
            ),
          }}
        />
      </PersistGate>
      {/* Plain overlay instead of a native <Modal>: a native modal fails to
          present (and is left half-mounted) if it fires while another
          controller is mid-presentation, e.g. during the Splash transition. */}
      {showUpdateModal && (
        <View style={styles.updateOverlay}>
          <View style={styles.updateCard}>
            <Text style={styles.updateTitle}>Update Available</Text>
            <Text style={styles.updateMessage}>
              A new version of the app is available. Please update to continue using all features.
            </Text>
            <TouchableOpacity style={styles.updateButton} onPress={handleUpdate}>
              <Text style={styles.updateButtonText}>Update Now</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
      <AppAlertHost />

            </View>
    </Provider>
            </SafeAreaProvider>
  );
};
const styles = StyleSheet.create({
  updateOverlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 1000,
    elevation: 1000,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  updateCard: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 20,
    width: '80%',
    alignItems: 'center',
  },
  updateTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#4D5A16',
    marginBottom: 8,
  },
  updateMessage: {
    fontSize: 16,
    color: '#333',
    textAlign: 'center',
    marginBottom: 16,
  },
  updateButton: {
    width: '100%',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    backgroundColor: '#16a34a',
  },
  updateButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default App;

