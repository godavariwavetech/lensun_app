import React from 'react';
import {Platform, StyleSheet} from 'react-native';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import Icon from 'react-native-vector-icons/Ionicons';

import Home from '../screens/Home';
import SubCategories from './SubCategories';
import Profile from '../screens/Profile';
import Categories from './BulkOrders';

const Tab = createBottomTabNavigator();

const BottomTabs = () => {
  return (
    <Tab.Navigator
      screenOptions={({route}) => ({
        headerShown: false,

        // Don't build Bulk Orders / Profile / Sub-categories until the user
        // actually opens them, and stop re-rendering a tab while it's hidden.
        lazy: true,
        freezeOnBlur: true,

        tabBarActiveTintColor: '#2ECC71',
        tabBarInactiveTintColor: '#9E9E9E',

        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
          marginBottom: Platform.OS === 'android' ? 6 : 0,
        },

        tabBarStyle: {
          height: Platform.OS === 'android' ? 74 : 84,
          paddingTop: 6,
          paddingBottom: 20,
          borderTopWidth: 0.5,
          borderTopColor: '#eee',
          backgroundColor: '#fff',
          elevation: 12,
        },

        tabBarIcon: ({focused, color, size}) => {
          let iconName = 'home-outline';

          switch (route.name) {
            case 'Home':
              iconName = focused ? 'home' : 'home-outline';
              break;
            case 'Bulk Orders':
              iconName = focused ? 'basket' : 'basket-outline';
              break;
            case 'Profile':
              iconName = focused ? 'person' : 'person-outline';
              break;
          }

          return <Icon name={iconName} size={22} color={color} />;
        },
      })}
    >
      <Tab.Screen
        name="Home"
        component={Home}
        options={{tabBarLabel: 'Home'}}
      />

      <Tab.Screen
        name="Bulk Orders"
        component={Categories}
        options={{tabBarLabel: 'BulkOrders'}}
      />

      <Tab.Screen
        name="Profile"
        component={Profile}
        options={{tabBarLabel: 'Profile'}}
      />
    </Tab.Navigator>
  );
};

export default BottomTabs;
