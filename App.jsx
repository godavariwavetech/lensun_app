import React, { useEffect, useState } from 'react';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import Toast from 'react-native-toast-message';
import { View, Text, AppState } from 'react-native';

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
import TrackOrder from './src/screens/TrackOrder';
import HomeScreen from './src/screens/HomeScreen';
import CouponScreen from './src/screens/CouponScreen';
import CartScreen from './src/screens/CartScreen';
import ProfileScreen from './src/screens/MyProfile';
import Wishlist from './src/screens/Wishlist';
import SavedListScreen from './src/screens/SavedListScreen';
import VersionCheck from 'react-native-version-check';
import { Linking } from 'react-native';
import CustomModal from './src/components/CustomModal';
import SupportScreen from './src/screens/Support';


const Stack = createNativeStackNavigator();

const App = () => {
  const [showUpdateModal, setShowUpdateModal] = useState(false);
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
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistorStore}>
        <NavigationContainer>
      
      <Stack.Navigator
        initialRouteName="Splash"
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: '#FFFFFF' }, // prevents dark bleed
        }}
      >
        <Stack.Screen name="Splash" component={Splash} />
        <Stack.Screen name="BottomTabs" component={BottomTabs} />

        <Stack.Screen name="Page" component={Page} />
        <Stack.Screen name="Page2" component={Page2} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Otp" component={Otp} />
        <Stack.Screen name="HomeScreen" component={HomeScreen} />

        <Stack.Screen name="Home" component={Home} />
        <Stack.Screen name="Search" component={Search} />
       
        <Stack.Screen name="SubCategories" component={SubCategories} />
        <Stack.Screen name="products" component={ProductsScreen} />
        <Stack.Screen name="productDetails" component={ProductDetails} />
        <Stack.Screen name="Category" component={Categories} />
        <Stack.Screen name="Address" component={AddressScreen} />
        <Stack.Screen name="AddressList" component={AddressListScreen} />
        <Stack.Screen name="orderPlaced" component={OrderPlacedScreen} />
        <Stack.Screen name="Myorders" component={MyOrderScreen} />
        <Stack.Screen name="OrderDetails" component={OrderDetails} />
        <Stack.Screen name='trackOrder' component={TrackOrder}/>
        <Stack.Screen name='CartScreen' component={CartScreen}/>
        <Stack.Screen name='CouponScreen' component={CouponScreen}/>
        <Stack.Screen name='ProfileScreen' component={ProfileScreen}/> 
        <Stack.Screen name='WishList' component={Wishlist}/> 
        <Stack.Screen name='savedList' component={SavedListScreen}/> 
        <Stack.Screen name='support' component={SupportScreen}/> 
        

      </Stack.Navigator>
        </NavigationContainer>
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
    </Provider>
  );
};
export default App;

