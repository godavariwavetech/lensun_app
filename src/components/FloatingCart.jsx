import React, {useCallback, useState} from 'react';
import {View, Text, StyleSheet, TouchableOpacity} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import {useDispatch, useSelector} from 'react-redux';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import OptimizedImage from './OptimizedImage';
import {selectCartItems, selectCartTotalItems} from '../redux/CartSlice';
import {fetchOrderList, selectOngoingOrderCount} from '../redux/orderListSlice';

const FloatingCart = ({customeContainerStyle = {}}) => {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const customer = useSelector(state => state.Auth?.customer);
  const customerId = customer?.customer_id || customer?.id;
  const cartItems = useSelector(selectCartItems);
  const cartTotalItems = useSelector(selectCartTotalItems);
  const ongoingOrderCount = useSelector(selectOngoingOrderCount);
  const [isCartMinimized, setIsCartMinimized] = useState(true);

  useFocusEffect(
    useCallback(() => {
      if (customerId) {
        dispatch(fetchOrderList({customer_id: customerId}));
      }
    }, [customerId, dispatch]),
  );

  const displayImages = cartItems.slice(0, 3);
  const showOrderBadge = !!customerId && ongoingOrderCount > 0;

  if (cartTotalItems === 0 && !showOrderBadge) {
    return null;
  }

  return (
    <>
      {showOrderBadge && (
        <TouchableOpacity
          style={[styles.orderBadge, customeContainerStyle]}
          activeOpacity={0.9}
          accessibilityRole="button"
          accessibilityLabel={`${ongoingOrderCount} ongoing orders. View orders`}
          onPress={() => navigation.navigate('Myorders')}>
          <Icon name="receipt-outline" size={18} color="#16a34a" />
          <Text style={styles.orderBadgeCount}>{ongoingOrderCount}</Text>
          <Text style={styles.orderBadgeLabel}>Ongoing</Text>
        </TouchableOpacity>
      )}
      {cartTotalItems > 0 && (
        <View
          style={[
            styles.cartBar,
            isCartMinimized ? styles.minimizedCartBar : styles.expandedCartBar,
            customeContainerStyle,
          ]}>
          {isCartMinimized ? (
            <>
              <TouchableOpacity
                style={styles.minimizedCartButton}
                activeOpacity={0.9}
                accessibilityRole="button"
                accessibilityLabel={`Open cart, ${cartTotalItems} items`}
                onPress={() => navigation.navigate('CartScreen')}>
                <Icon name="bag-handle-outline" size={25} color="#fff" />
                <Text style={styles.minimizedCartCount}>{cartTotalItems}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.circularButton}
                activeOpacity={0.8}
                accessibilityRole="button"
                accessibilityLabel="Expand cart bar"
                onPress={() => setIsCartMinimized(false)}>
                <Icon name="chevron-back" size={20} color="#000" />
              </TouchableOpacity>
            </>
          ) : (
            <>
              <TouchableOpacity
                style={styles.expandedCartButton}
                activeOpacity={0.9}
                accessibilityRole="button"
                accessibilityLabel={`Open cart, ${cartTotalItems} items`}
                onPress={() => navigation.navigate('CartScreen')}>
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
                        <Text style={styles.moreText}>+{cartItems.length - 3}</Text>
                      </View>
                    )}
                  </View>
                )}
                <View style={styles.cartInfo}>
                  <Text style={styles.cartItemText}>
                    {cartTotalItems} {cartTotalItems === 1 ? 'Item' : 'Items'}
                  </Text>
                  <Text style={styles.viewCartText}>View Cart</Text>
                </View>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.circularButton}
                activeOpacity={0.8}
                accessibilityRole="button"
                accessibilityLabel="Minimize cart bar"
                onPress={() => setIsCartMinimized(true)}>
                <Icon name="chevron-forward" size={20} color="#000" />
              </TouchableOpacity>
            </>
          )}
        </View>
      )}
    </>
  );
};

export default FloatingCart;

const styles = StyleSheet.create({
  orderBadge: {
    position: 'absolute',
    bottom: 10,
    left: 8,
    width: 48,
    height: 66,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#16a34a',
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
    zIndex: 1000,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.2,
    shadowRadius: 6,
  },
  orderBadgeCount: {
    color: '#16a34a',
    fontSize: 14,
    fontWeight: '700',
    marginTop: 2,
  },
  orderBadgeLabel: {
    color: '#16a34a',
    fontSize: 8,
    fontWeight: '600',
  },
  cartBar: {
    position: 'absolute',
    bottom: 10,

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
  },
  expandedCartBar: {
    left: '12.5%',
    width: '75%',
  },
  minimizedCartBar: {
    right: 10,
    width: 112,
  },
  expandedCartButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    minWidth: 0,
  },
  minimizedCartButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  minimizedCartCount: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
    marginLeft: 4,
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
