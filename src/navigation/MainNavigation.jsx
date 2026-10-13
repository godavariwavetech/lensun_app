import {Platform, StatusBar} from 'react-native';
import React from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {
  SafeAreaProvider,
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';

import Splash from '../screens/Splash';
import BottomTabs from '../screens/BottomTabs';
import Page from '../screens/page';
import LoginScreen from '../screens/LoginScreen';
import Otp from '../screens/Otp';
import HomeScreen from '../screens/HomeScreen';
import Home from '../screens/Home';
import Search from '../screens/Search';
import SubCategories from '../screens/SubCategories';
import ProductsScreen from '../screens/Grocery/ProductsScreen';
import ProductDetails from '../screens/Grocery/ProductDetails';
import BulkOrders from '../screens/BulkOrders';
import AddressScreen from '../screens/AddressScreen';
import AddressListScreen from '../screens/AddressListScreen';
import OrderPlacedScreen from '../screens/OrderPlacedScreen';
import MyOrderScreen from '../screens/MyOrderScreen';
import OrderDetails from '../screens/OrderDetails';
import CartScreen from '../screens/CartScreen';
import CouponScreen from '../screens/CouponScreen';
import ProfileScreen from '../screens/MyProfile';
import Wishlist from '../screens/Wishlist';
import SavedListScreen from '../screens/SavedListScreen';
import SupportScreen from '../screens/Support';
import Page2 from '../screens/Page2';
import DeliveryTracking from '../screens/deliveryTracking';
import Notifications from '../screens/Notifications';
import PreBooking from '../screens/PreBooking';
import CompleteProfileModal from '../components/CompleteProfileModal';

const Stack = createNativeStackNavigator();

const MainNavigation = () => {
  const insets = useSafeAreaInsets();
  const android = Platform.OS === 'android';
  const InsetsProvider = android ? SafeAreaProvider : React.Fragment;

  return (
    <SafeAreaView
      style={{
        flex: 1,
        paddingBottom: insets.bottom,
        backgroundColor: '#fff',
      }}
      edges={android ? ['top'] : []}>
      {android && <StatusBar barStyle="dark-content" backgroundColor="#fff" />}
      <InsetsProvider>
      <NavigationContainer>
        <Stack.Navigator
          initialRouteName="Splash"
          screenOptions={{
            headerShown: false,
            // The Android navigator is inset once above; its nested safe-area
            // provider reports the remaining inset to individual screens.
            contentStyle: {backgroundColor: '#FFFFFF'},
            animation: 'slide_from_right', // default animation
            // Screens you've navigated away from stay mounted, so without this
            // every Redux update re-rendered Home (and every other background
            // screen) behind whatever you were looking at.
            freezeOnBlur: true,
          }}>

          {/* Splash */}
          <Stack.Screen
            name="Splash"
            component={Splash}
          />

          {/* Auth */}
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Otp" component={Otp} />

          {/* Main */}
          <Stack.Screen name="BottomTabs" component={BottomTabs} />
          <Stack.Screen name="HomeScreen" component={HomeScreen} />
          <Stack.Screen name="Home" component={Home} />
          <Stack.Screen name="Search" component={Search} />

          {/* Pages */}
          <Stack.Screen
            name="Page"
            component={Page}
          />
          <Stack.Screen
            name="Page2"
            component={Page2}
          />

          {/* Categories */}
          <Stack.Screen name="SubCategories" component={SubCategories} />
          <Stack.Screen name="products" component={ProductsScreen} />

          {/* Product Details (Bottom Animation) */}
          <Stack.Screen
            name="productDetails"
            component={ProductDetails}
            options={{
              animation: 'slide_from_bottom',
              presentation: 'card',
              gestureEnabled: true,
              animationDuration: 350,
            }}
          />

          {/* Orders */}
          <Stack.Screen name="Myorders" component={MyOrderScreen} />
          <Stack.Screen name="OrderDetails" component={OrderDetails} />
          <Stack.Screen name="orderPlaced" component={OrderPlacedScreen} />
          <Stack.Screen
            name="tracking"
            component={DeliveryTracking}
          />

          {/* Cart */}
          <Stack.Screen name="CartScreen" component={CartScreen} />
          <Stack.Screen name="CouponScreen" component={CouponScreen} />

          {/* Address */}
          <Stack.Screen
            name="Address"
            component={AddressScreen}
          />
          <Stack.Screen name="AddressList" component={AddressListScreen} />

          {/* Profile */}
          <Stack.Screen name="ProfileScreen" component={ProfileScreen} />
          <Stack.Screen name="WishList" component={Wishlist} />
          <Stack.Screen name="savedList" component={SavedListScreen} />
          <Stack.Screen name="support" component={SupportScreen} />
          <Stack.Screen name="Notifications" component={Notifications} />
          <Stack.Screen name="PreBooking" component={PreBooking} />

          {/* Bulk */}
          <Stack.Screen name="Category" component={BulkOrders} />

        </Stack.Navigator>
      </NavigationContainer>
      <CompleteProfileModal />
      </InsetsProvider>
    </SafeAreaView>
  );
};

export default MainNavigation;
