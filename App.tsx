import React from 'react';
import { Provider } from 'react-redux';

import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Splash from './src/screens/Splash';
import Page from './src/screens/page';
import Page2 from './src/screens/Page2';
import LoginScreen from './src/screens/LoginScreen';
import Home from './src/screens/Home';
import Otp from './src/screens/Otp';
import { store } from './src/redux/store';
import SubCategories from './src/screens/Grocery/SubCategories';
import ProductsScreen from './src/screens/Grocery/ProductsScreen';
import ProductDetails from './src/screens/Grocery/ProductDetails';
import MeatHome from './src/screens/Meat/MeatHome';
import BottomTabs from './src/screens/BottomTabs';
import Search from './src/screens/Search';



const Stack = createNativeStackNavigator();

const App = () => {
  return (
    <Provider store={store}>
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

        <Stack.Screen name="Home" component={Home} />
        <Stack.Screen name="Search" component={Search} />
       
        <Stack.Screen name="SubCategories" component={SubCategories} />
        <Stack.Screen name="products" component={ProductsScreen} />
        <Stack.Screen name="productDetails" component={ProductDetails} />
        <Stack.Screen name="MeatHome" component={MeatHome} />

      </Stack.Navigator>
    </NavigationContainer>
    </Provider>
  );
};
export default App;

