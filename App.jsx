import React, { useEffect, useState } from 'react';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import Toast from 'react-native-toast-message';
import { View, Text, AppState } from 'react-native';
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
import CustomModal from './src/components/CustomModal';
import {AppAlertHost} from './src/components/AppAlert';
import SupportScreen from './src/screens/Support';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import MainNavigation from './src/navigation/MainNavigation';
import { fetchFCMToken } from './src/services/NotificationsService';


const Stack = createNativeStackNavigator();

const App = () => {
  const [showUpdateModal, setShowUpdateModal] = useState(false);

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
      const res = await VersionCheck.needUpdate();
      const supported = await Linking.canOpenURL(res.storeUrl);
      if (supported) {
        await Linking.openURL(res.storeUrl);
      } else {
        await Linking.openURL(res.storeUrl);
      }
    } catch (error) {
      console.log('Play Store link error:', error);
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
      <CustomModal
              visible={showUpdateModal}
              title="Update Available"
              message="A new version of the app is available. Please update to continue using all features."
              confirmText="Update Now"
              onConfirm={handleUpdate}
              cancelText=''
            />
      <AppAlertHost />

            </View>
    </Provider>
            </SafeAreaProvider>
  );
};
export default App;

