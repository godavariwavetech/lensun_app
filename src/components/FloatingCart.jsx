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
import {
  selectCartItems,
  selectCartTotalItems,
  selectCartTotalAmount,
} from '../redux/CartSlice';

const FloatingCart = () => {
  const navigation = useNavigation();
  const cartItems = useSelector(selectCartItems);
  const cartTotalItems = useSelector(selectCartTotalItems);
  const cartTotalAmount = useSelector(selectCartTotalAmount);

  // Get first 3 cart items for images
  const displayImages = cartItems.slice(0, 3);

  // Don't render if cart is empty
  if (cartTotalItems === 0) {
    return null;
  }

  return (
    <TouchableOpacity
      style={styles.cartBar}
      activeOpacity={0.9}
      onPress={() => {
      navigation.navigate('CartScreen');
      }}>
      {/* Product Images (first 3) - Left Section */}
      {displayImages.length > 0 && (
        <View style={styles.imageContainer}>
          {displayImages.map((item, index) => (
            <Image
              key={item.id}
              source={
                item.image
                  ? {uri: item.image}
                  : require('../assets/mapplaceholder.png')
              }
              style={[
                styles.productImage,
                {
                  marginLeft: index > 0 ? -12 : 0, // Overlap images
                  zIndex: displayImages.length - index, // Ensure proper stacking
                },
              ]}
            />
          ))}
          {cartItems.length > 3 && (
            <View
              style={[
                styles.productImage,
                styles.moreIndicator,
                {marginLeft: -12, zIndex: 0},
              ]}>
              <Text style={styles.moreText}>+{cartItems.length - 3}</Text>
            </View>
          )}
        </View>
      )}

      {/* Cart Summary Text - Middle Section */}
      <View style={styles.cartInfo}>
        <Text style={styles.cartItemText}>
          {cartTotalItems} {cartTotalItems === 1 ? 'Item' : 'Items'}
        </Text>
        <Text style={styles.viewCartText}>View Cart</Text>
      </View>

      {/* Circular Button with Arrow - Right Section */}
      <TouchableOpacity
        onPress={() => {
          navigation.navigate('CartScreen');
        }}
        style={styles.circularButton}>
        <Icon name="chevron-forward" size={20} color="#000" />
      </TouchableOpacity>
    </TouchableOpacity>
  );
};

export default FloatingCart;

const styles = StyleSheet.create({
  cartBar: {
    position: 'relative',
    bottom: 90,
    left: 80,
    right: 16,
    backgroundColor: '#000',
    padding: 14,
    borderRadius: 30,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    zIndex: 1000,
    width:200,
    height:60
  },
  imageContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  },
  productImage: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 3,
    borderColor: '#fff',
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
    fontSize: 50,
    fontWeight: '700',
  },
  cartInfo: {
    flex: 1,
    marginLeft: 8,
  },
  cartItemText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 10,
    marginBottom: 2,
  },
  viewCartText: {
    color: '#fff',
    fontSize: 6,
    opacity: 0.9,
  },
  circularButton: {
    width: 24,
    height: 24,
    borderRadius: 22,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
  },
});
