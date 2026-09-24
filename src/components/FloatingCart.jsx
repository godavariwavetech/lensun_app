import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import {useSelector} from 'react-redux';
import {useNavigation} from '@react-navigation/native';
import OptimizedImage from './OptimizedImage';
import {
  selectCartItems,
  selectCartTotalItems,
  selectCartTotalAmount,
} from '../redux/CartSlice';
import { responsiveWidth } from 'react-native-responsive-dimensions';

import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';

const FloatingCart = ({customeContainerStyle={}}) => {
  const navigation = useNavigation();
  const cartItems = useSelector(selectCartItems);
  const cartTotalItems = useSelector(selectCartTotalItems);
  const cartTotalAmount = useSelector(selectCartTotalAmount);

  const displayImages = cartItems.slice(0, 3);

  if (cartTotalItems === 0) {
    return null;
  }

  return (
    <TouchableOpacity
      style={[styles.cartBar,customeContainerStyle]}
      activeOpacity={0.9}
      onPress={() => navigation.navigate('CartScreen')}>
      
      {/* Product Images */}
      {displayImages.length > 0 && (
        <View style={styles.imageContainer}>
          {displayImages.map((item, index) => (
            <OptimizedImage
              key={item.id}
              uri={item.image}
              fallback={require('../assets/mapplaceholder.png')}
              style={[
                styles.productImage,
                {
                  marginLeft: index > 0 ? -12 : 0,
                  zIndex: displayImages.length - index,
                },
              ]}
            />
          ))}

          {cartItems.length > 3 && (
            <View
              style={[
                styles.productImage,
                styles.moreIndicator,
                {marginLeft: -12},
              ]}>
              <Text style={styles.moreText}>
                +{cartItems.length - 3}
              </Text>
            </View>
          )}
        </View>
      )}

      {/* Cart Summary */}
      <View style={styles.cartInfo}>
        <Text style={styles.cartItemText}>
          {cartTotalItems} {cartTotalItems === 1 ? 'Item' : 'Items'}
        </Text>
        <Text style={styles.viewCartText}>
          View Cart
        </Text>
      </View>

      {/* Arrow Button */}
      <View style={styles.circularButton}>
        <Icon name="chevron-forward" size={20} color="#000" />
      </View>
    </TouchableOpacity>
  );
};

export default FloatingCart;

const styles = StyleSheet.create({
  cartBar: {
    position: 'absolute',
    bottom: 10,
    left: 60,
    right: 10,

    backgroundColor: '#16a34a',
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 50,

    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',

    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    zIndex: 1000,
    minHeight: 50,
    width: '75%'
  
  },

  imageContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 8,
    flexShrink: 1,
  },

  productImage: {
    width: 50,
    height: 50,
    borderRadius: 50,
    borderWidth: 1.5,
    borderColor: '#ffffffff',
    backgroundColor: '#333',
  },

  moreIndicator: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#444',
    borderColor: '#fff',
  },

  moreText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
  },

  cartInfo: {
    flex: 1,
    marginLeft: 8,
    minWidth: 0,
  },

  cartItemText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
    marginBottom: 2,
  },

  viewCartText: {
    color: '#fff',
    fontSize: 12,
    opacity: 0.9,
  },

  circularButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
    flexShrink: 0,
  },
});