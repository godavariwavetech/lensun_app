import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  TextInput,
  Alert,
  Dimensions,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {useDispatch, useSelector} from 'react-redux';
import {
  incrementQuantity,
  decrementQuantity,
  removeFromCart,
  selectCartItems,
  selectCartTotalItems,
  selectCartTotalAmount,
  clearCart,
} from '../redux/CartSlice';
import {useNavigation} from '@react-navigation/native';
import {getCustomerAddresses} from '../redux/addressSlice';
import {placeOrder, resetOrderState} from '../redux/orderSlice';

// Responsive layout helper - Layout fix
const {width: SCREEN_WIDTH, height: SCREEN_HEIGHT} = Dimensions.get('window');

const GREEN = '#16a34a';
const LIGHT_GREEN = '#e7f6ee';
const GRAY = '#f6f6f6';

const CartScreen = ({}) => {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  
  /* ================= CART ================= */
  const cartItems = useSelector(selectCartItems);
  const totalItems = useSelector(selectCartTotalItems);
  const totalAmount = useSelector(selectCartTotalAmount);
  
  /* ================= WAREHOUSE ================= */
  const warehouses = useSelector(state => state?.warehouse?.warehouses || []);
  const warehouse = warehouses[0] || {};
  
  /* ================= CATEGORY ================= */
  const categoryId = useSelector(state => state?.category?.selectedCategory) || 1;
  
  /* ================= DELIVERY FEE ================= */
  const deliveryFee = warehouse?.delivery_charges || 0;
  const grandTotal = totalAmount + deliveryFee;

  /* ================= AUTH ================= */
  const customer = useSelector(state => state.Auth?.customer);
  const customerId = customer?.id || customer?.customer_id;
  const {mobile} = useSelector(state => state.Auth);

  /* ================= ADDRESS ================= */
  const {addressList, loading: addressLoading, error: addressError, selectedAddress: reduxSelectedAddress} = useSelector(state => state.address);
  const [orderInstructions, setOrderInstructions] = useState('');
  
  // Use Redux selected address, fallback to first address if available
  const selectedAddress = reduxSelectedAddress || (addressList?.length > 0 ? addressList[0] : null);

  /* ================= CUSTOMER INFO ================= */
  const [customerName, setCustomerName] = useState(
    customer?.name || selectedAddress?.customer_name || ''
  );
  const [customerPhone, setCustomerPhone] = useState(
    mobile || selectedAddress?.customer_mobile_number || ''
  );

  // Update customer info when address or customer changes
  useEffect(() => {
    if (selectedAddress?.customer_name && !customerName) {
      setCustomerName(selectedAddress.customer_name);
    }
    if (selectedAddress?.customer_mobile_number && !customerPhone) {
      setCustomerPhone(selectedAddress.customer_mobile_number);
    }
    if (customer?.name && !customerName) {
      setCustomerName(customer.name);
    }
    if (mobile && !customerPhone) {
      setCustomerPhone(mobile);
    }
  }, [selectedAddress, customer, mobile]);

  /* ================= ORDER ================= */
  const {success, orderDetails, loading: orderLoading, error: orderError} = useSelector(state => state.order);

  /* ================= FETCH ADDRESSES ================= */
  useEffect(() => {
    if (customerId) {
      dispatch(getCustomerAddresses(customerId));
    }
  }, [customerId, dispatch]);

  /* ================= SYNC SELECTED ADDRESS FROM REDUX ================= */
  useEffect(() => {
    // Address selection is now handled in Redux
    // This effect ensures we have a selected address when addresses are loaded
  }, [addressList, reduxSelectedAddress]);

  /* ================= ORDER SUCCESS ================= */
  useEffect(() => {
    if (success && orderDetails) {
      // Calculate total savings BEFORE clearing cart
      const totalSavings = cartItems.reduce((sum, item) => {
        const itemActualPrice = Number(item.actual_price || item.mrp || item.price);
        const itemSellingPrice = Number(item.price);
        const savings = (itemActualPrice - itemSellingPrice) * item.quantity;
        return sum + savings;
      }, 0);
      
      // Clear cart after successful order
      dispatch(clearCart());

      navigation.replace('orderPlaced', {
        address: selectedAddress,
        orderDetails: orderDetails,
        savings: totalSavings,
      });

      // Reset order state after navigation
      setTimeout(() => {
        dispatch(resetOrderState());
      }, 100);
    }
  }, [success, orderDetails, navigation, selectedAddress, dispatch, cartItems]);

  /* ================= ORDER ERROR ================= */
  useEffect(() => {
    if (orderError && !orderLoading) {
      const errorMessage = orderError?.message || orderError?.error || 'Failed to place order. Please try again.';
      Alert.alert('Order Failed', errorMessage, [
        {
          text: 'OK',
          onPress: () => dispatch(resetOrderState()),
        },
      ]);
    }
  }, [orderError, orderLoading, dispatch]);

  /* ================= HANDLE ADDRESS SELECTION ================= */
  const handleAddress = () => {
    navigation.navigate('AddressList', {
      selectedAddress: selectedAddress,
    });
  };

  /* ================= BUILD SUB ORDER ARRAY ================= */
  const buildSubOrderArray = items =>
    items.map(item => {
      const actualPrice = Number(item.actual_price || item.mrp || item.price);
      const sellingPrice = Number(item.price);
      const quantity = item.quantity;
      const savingsPerItem = actualPrice - sellingPrice;
      console.log(items,"+++++++++++++++++++++++++++++++++//////////////////////////////////")
      
      return {
        item_id: item.id,
        item_name: item.name || 'Unknown Product',
        item_image: item.image || '',
        category_id: item.category_id || 1,
        sub_category_id: item.sub_category_id || 1,
        category_name: item.category_name || '',
        sub_category_name: item.sub_category_name || '',
        actual_price: actualPrice,
        selling_price: sellingPrice,
        itemscount: quantity,
        itemsamount: sellingPrice * quantity,
        filterone: item.variant || item.filterone || '',
        item_description: item.description || '',
        savingsamount: savingsPerItem * quantity,
        shop_id: item.shop_id || 1,
        filter_one: item.variant || item.filter_one || '',
        item_gst_amount: Number(item.item_gst_amount || 0),
        item_gst: Number(item.item_gst || 0),
      };
    });

  /* ================= PLACE ORDER ================= */
  const handlePlaceOrder = () => {
    // Validation
    if (!selectedAddress) {
      Alert.alert('Address Required', 'Please select a delivery address');
      return;
    }

    if (cartItems.length === 0) {
      Alert.alert('Cart Empty', 'Please add items to your cart');
      return;
    }

    if (!customerId) {
      Alert.alert('Authentication Required', 'Please login to place an order');
      return;
    }

    if (!selectedAddress.full_address) {
      Alert.alert('Invalid Address', 'Please select a valid delivery address');
      return;
    }

    // Calculate amounts
    const actualTotalAmount = cartItems.reduce((sum, item) => {
      const actualPrice = Number(item.actual_price || item.mrp || item.price);
      return sum + (actualPrice * item.quantity);
    }, 0);

    const totalSavingAmount = cartItems.reduce((sum, item) => {
      const actualPrice = Number(item.actual_price || item.mrp || item.price);
      const sellingPrice = Number(item.price);
      return sum + ((actualPrice - sellingPrice) * item.quantity);
    }, 0);

    // Validation for customer info
    if (!customerName.trim()) {
      Alert.alert('Name Required', 'Please enter your name');
      return;
    }

    if (!customerPhone.trim()) {
      Alert.alert('Phone Required', 'Please enter your phone number');
      return;
    }

    // Build payload according to API spec
    const payload = {
      user_player_id: 'pid_sample',
      shop_id: warehouse?.shop_id || 1, 
      location_id: selectedAddress.location_id || warehouse?.location_id ,
      customer_id: customerId,
      customer_name: customerName.trim(),
      customer_mobile_number: customerPhone.trim(),
      category_id: categoryId, 
      deliveryType: '0',
      payment_type: 'Cash on Delivery',
      grand_total: grandTotal,
      actual_total_amount: actualTotalAmount,
      total_amount: totalAmount,
      total_saving_amount: totalSavingAmount,
      coupon_amount: 0,
      delivery_charges: deliveryFee,
      packing_charges: warehouse?.packing_charges || 10, 
      surcharges: warehouse?.surcharges || 0,
      tip_amount: 0,
      platform_fee: warehouse?.platform_fee || 0,
      item_count: totalItems,
      order_instructions: orderInstructions || 'Leave at door',
      coupon_type: 0,
      coupon_id: 0,
      delivery_address: selectedAddress.full_address || '',
      order_latitude: String(selectedAddress.customer_latitude || warehouse?.latitude || '0'),
      order_longitude: String(selectedAddress.customer_longitude || warehouse?.longitude || '0'),
      order_distance: warehouse?.distance_km || 5.5,
      order_image: warehouse?.image || '', 
      item_total_gst_fee: warehouse?.item_total_gst_fee || 0,
      packing_gst_fee: warehouse?.packing_gst_fee || 0,
      sub_order_array: buildSubOrderArray(cartItems),
    };
  // console.log("pppppppppppppppppppppppppppppppppp",payload)


    dispatch(placeOrder(payload));
  };




  const renderItem = ({item}) => (
    <View style={styles.card}>
      <Image
        source={
          item.image
            ? {uri: item.image}
            : require('../assets/mapplaceholder.png')
        }
        style={styles.image}
        resizeMode="cover" // Layout fix: Ensure proper image scaling
      />

      <View style={styles.details}>
        <View style={styles.detailsTop}>
          <Text style={styles.name} numberOfLines={2}>
            {item.name}
          </Text>
          {item.variant && <Text style={styles.variant}>{item.variant}</Text>}
        </View>

        <View style={styles.detailsBottom}>
          <View style={styles.priceRow}>
            {item.actual_price &&
              Number(item.actual_price) > Number(item.price) && (
                <Text style={styles.mrp}>₹{item.actual_price}</Text>
              )}
            <Text style={styles.price}>₹{item.price}</Text>
          </View>

          <View style={styles.qtyBox}>
            <TouchableOpacity
              onPress={() => dispatch(decrementQuantity(item.id))}
              style={styles.qtyBtnTouchable}>
              <Text style={styles.qtyBtn}>−</Text>
            </TouchableOpacity>
            <Text style={styles.qty}>{item.quantity}</Text>
            <TouchableOpacity
              onPress={() => dispatch(incrementQuantity(item.id))}
              style={styles.qtyBtnTouchable}>
              <Text style={styles.qtyBtn}>+</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );

  if (cartItems.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.emptyContainer}>
          <Ionicons name="cart-outline" size={80} color={GRAY} />
          <Text style={styles.emptyText}>Your cart is empty</Text>
          <Text style={styles.emptySubText}>
            Add items to your cart to get started
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={{paddingBottom: SCREEN_HEIGHT * 0.15}}> {/* Layout fix: Responsive padding */}
        {/* CART ITEMS */}
        <FlatList
          data={cartItems}
          renderItem={renderItem}
          keyExtractor={item => item.id.toString()}
          scrollEnabled={false}
        />

        {/* ADD MORE ITEMS */}
        <TouchableOpacity
          onPress={() => {
            navigation.navigate('Category');
          }}
          style={styles.addMore}>
          <Text style={styles.addMoreText}>+ Add more items</Text>
        </TouchableOpacity>

        {/* INSTRUCTIONS */}
        <View style={styles.rowBox}>
          <Ionicons name="create-outline" size={20} color={GREEN} />
          <TextInput
            style={styles.rowText}
            placeholder="write instructions"
            placeholderTextColor={'#111'}
            value={orderInstructions}
            onChangeText={setOrderInstructions}
          />
        </View>

        {/* DELIVERY ADDRESS */}
        <TouchableOpacity onPress={handleAddress}>
          <View style={styles.rowBox}>
            <Ionicons name="home-outline" size={20} color={GREEN} />
            <View style={{flex: 1}}>
              <Text style={styles.rowTitle}>
                {selectedAddress?.address_type || 'Select Address'}
              </Text>
              <Text style={styles.rowSub}>
                {selectedAddress?.full_address || 'Choose delivery address'}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} />
          </View>
        </TouchableOpacity>

        {/* NAME */}
        <View style={styles.rowBox}>
          <Ionicons name="person-outline" size={20} color={GREEN} />
          <TextInput
            style={styles.inputField}
            placeholder="Enter your name"
            placeholderTextColor="#999"
            value={customerName}
            onChangeText={setCustomerName}
          />
        </View>

        {/* PHONE */}
        <View style={styles.rowBox}>
          <Ionicons name="call-outline" size={20} color={GREEN} />
          <TextInput
            style={styles.inputField}
            placeholder="Enter phone number"
            placeholderTextColor="#999"
            value={customerPhone}
            onChangeText={setCustomerPhone}
            keyboardType="phone-pad"
            maxLength={10}
          />
        </View>

        {/* APPLY COUPON */}
        <TouchableOpacity onPress={()=>{
        navigation.navigate('CouponScreen',{location_id:warehouse?.location_id})

        }       }>
      
         <View style={styles.rowBox}>
          <Ionicons name="pricetag-outline" size={20} color={GREEN} />
           
          <Text style={styles.rowText}>Apply Coupons</Text>
          <Text style={styles.applyText}>Apply</Text>


        </View>
       </TouchableOpacity>


        {/* TIP */}
        {/* <View style={styles.tipBox}>
          <Text style={styles.tipTitle}>Tip Your Delivery Assistant</Text>
          <Text style={styles.tipSub}>
            Thank your delivery partner for helping you stay safe indoors.
          </Text>

          <View style={styles.tipRow}>
            {['₹10', '₹20', '₹30', 'Other'].map(item => (
              <View key={item} style={styles.tipChip}>
                <Text>{item}</Text>
              </View>
            ))}
          </View>
        </View> */}

        {/* BILL SUMMARY */}
        <View style={styles.billBox}>
          <Text style={styles.billTitle}>
            Bill Details
          </Text>
          <View style={styles.billRow}>
            <Text> Items Total ({totalItems})</Text>
            <Text>₹{totalAmount.toFixed(2)}</Text>
          </View>
          <View style={styles.billRow}>
            <Text>Delivery Fee</Text>
            <Text>₹{deliveryFee.toFixed(2)}</Text>
          </View>

          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>₹{grandTotal.toFixed(2)}</Text>
          </View>
        </View>

        {/* PAYMENT METHOD */}
        <View style={styles.rowBox}>
          <Ionicons name="wallet-outline" size={20} color={GREEN} />
          <Text style={styles.rowText}>Cash on Delivery</Text>
          <Ionicons name="chevron-down" size={20} />
        </View>
      </ScrollView>

      {/* PLACE ORDER */}
      <View style={styles.bottomBar}>
        <Text style={styles.bottomTotal}>₹{grandTotal.toFixed(2)}</Text>
        <TouchableOpacity 
          onPress={handlePlaceOrder} 
          style={styles.placeOrderBtn}
          disabled={orderLoading || !selectedAddress}>
          <Text style={styles.placeOrderText}>
            {orderLoading ? 'Placing...' : 'Place Order →'}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default CartScreen;
const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#fff'},

  addMore: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: GREEN,
    borderRadius: 12,
    padding: SCREEN_WIDTH * 0.035, // Layout fix: Responsive padding
    margin: SCREEN_WIDTH * 0.04, // Layout fix: Responsive margin
    alignItems: 'center', // Layout fix: Center align
    justifyContent: 'center', // Layout fix: Center align
  },

  addMoreText: {
    color: GREEN,
    fontWeight: '700',
    fontSize: Math.min(SCREEN_WIDTH * 0.038, 15), // Layout fix: Responsive font size
  },

  card: {
    flexDirection: 'row',
    padding: SCREEN_WIDTH * 0.03, // Layout fix: Responsive padding
    marginHorizontal: SCREEN_WIDTH * 0.04, // Layout fix: Responsive margin
    borderRadius: 16,
    backgroundColor: '#fff',
    elevation: 2,
    marginBottom: 12,
    marginTop: SCREEN_HEIGHT * 0.04, // Layout fix: Responsive top margin
    alignItems: 'flex-start', // Layout fix: Align items to top
  },

  image: {
    width: SCREEN_WIDTH * 0.18, // Layout fix: Responsive width
    height: SCREEN_WIDTH * 0.18, // Layout fix: Responsive height (square)
    borderRadius: 12,
    aspectRatio: 1, // Layout fix: Maintain square aspect ratio
    minWidth: 70, // Layout fix: Minimum size
    minHeight: 70,
  },

  details: {
    flex: 1,
    marginLeft: SCREEN_WIDTH * 0.03, // Layout fix: Responsive margin
    justifyContent: 'space-between', // Layout fix: Space between sections
    minHeight: SCREEN_WIDTH * 0.18, // Layout fix: Match image height
  },
  detailsTop: {
    flex: 1, // Layout fix: Take available space
  },
  detailsBottom: {
    flexDirection: 'row', // Layout fix: Horizontal layout
    justifyContent: 'space-between', // Layout fix: Space between price and qty
    alignItems: 'center', // Layout fix: Center align vertically
    marginTop: 'auto', // Layout fix: Push to bottom
    paddingTop: SCREEN_HEIGHT * 0.01, // Layout fix: Add spacing
  },

  offerPill: {
    backgroundColor: '#e0ecff',
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },

  offerText: {fontSize: 11, color: '#2563eb', fontWeight: '600'},

  name: {
    fontSize: Math.min(SCREEN_WIDTH * 0.038, 15), // Layout fix: Responsive font size
    fontWeight: '700',
    marginBottom: 4,
  },
  variant: {
    fontSize: Math.min(SCREEN_WIDTH * 0.033, 13), // Layout fix: Responsive font size
    color: '#666',
    marginTop: 2,
  },

  priceRow: {
    flexDirection: 'row', // Layout fix: Use flexbox instead of absolute
    alignItems: 'center',
    gap: 8, // Layout fix: Add gap between MRP and price
  },
  mrp: {
    textDecorationLine: 'line-through',
    color: '#999',
    fontSize: Math.min(SCREEN_WIDTH * 0.035, 14), // Layout fix: Responsive font size
    marginRight: 4,
  },
  price: {
    fontSize: Math.min(SCREEN_WIDTH * 0.04, 16), // Layout fix: Responsive font size
    fontWeight: '800',
  },

  qtyBox: {
    backgroundColor: GREEN,
    borderRadius: 12,
    flexDirection: 'row', // Layout fix: Use flexbox instead of absolute
    alignItems: 'center',
    justifyContent: 'center',
    width: SCREEN_WIDTH * 0.23, // Layout fix: Responsive width
    height: 30,
    minWidth: 90, // Layout fix: Minimum width
    paddingHorizontal: 4, // Layout fix: Add padding
    position:'absolute',
    top :-25,
    left:150
  },

  qtyBtnTouchable: {
    padding: 4,
    minWidth: SCREEN_WIDTH * 0.08, // Layout fix: Responsive min width
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1, // Layout fix: Equal distribution
  },
  qtyBtn: {
    color: '#fff',
    fontSize: Math.min(SCREEN_WIDTH * 0.04, 18), // Layout fix: Responsive font size
    fontWeight: '700',
    lineHeight: 18,
  },
  qty: {
    color: '#fff',
    fontWeight: '700',
    fontSize: Math.min(SCREEN_WIDTH * 0.035, 14), // Layout fix: Responsive font size
    marginHorizontal: SCREEN_WIDTH * 0.02, // Layout fix: Responsive margin
    minWidth: SCREEN_WIDTH * 0.06, // Layout fix: Minimum width for number
    textAlign: 'center',
  },

  rowBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: GRAY,
    padding: SCREEN_WIDTH * 0.035, // Layout fix: Responsive padding
    marginHorizontal: SCREEN_WIDTH * 0.04, // Layout fix: Responsive margin
    borderRadius: 12,
    marginBottom: 10,
    minHeight: 50, // Layout fix: Minimum height for touch targets
  },

  rowText: {
    flex: 1,
    marginLeft: SCREEN_WIDTH * 0.03, // Layout fix: Responsive margin
    fontWeight: '600',
    fontSize: Math.min(SCREEN_WIDTH * 0.038, 15), // Layout fix: Responsive font size
  },
  rowTitle: {
    fontWeight: '700',
    marginLeft: SCREEN_WIDTH * 0.038, // Layout fix: Responsive margin
    fontSize: Math.min(SCREEN_WIDTH * 0.04, 16), // Layout fix: Responsive font size
  },
  rowSub: {
    fontSize: Math.min(SCREEN_WIDTH * 0.03, 12), // Layout fix: Responsive font size
    color: '#777',
    marginLeft: SCREEN_WIDTH * 0.038, // Layout fix: Responsive margin
    marginTop: 2,
  },
  inputField: {
    flex: 1,
    marginLeft: SCREEN_WIDTH * 0.03, // Layout fix: Responsive margin
    fontSize: Math.min(SCREEN_WIDTH * 0.038, 15), // Layout fix: Responsive font size
    fontWeight: '600',
    color: '#000',
    paddingVertical: 0, // Layout fix: Remove extra padding
  },

  applyText: {
    color: GREEN,
    fontWeight: '700',
    fontSize: Math.min(SCREEN_WIDTH * 0.038, 15), // Layout fix: Responsive font size
  },

  tipBox: {
    backgroundColor: GRAY,
    margin: SCREEN_WIDTH * 0.04, // Layout fix: Responsive margin
    padding: SCREEN_WIDTH * 0.035, // Layout fix: Responsive padding
    borderRadius: 12,
  },

  tipTitle: {
    fontWeight: '700',
    marginBottom: 6,
    fontSize: Math.min(SCREEN_WIDTH * 0.04, 16), // Layout fix: Responsive font size
  },
  tipSub: {
    fontSize: Math.min(SCREEN_WIDTH * 0.03, 12), // Layout fix: Responsive font size
    color: '#666',
    marginBottom: 10,
  },

  tipRow: {flexDirection: 'row'},
  tipChip: {
    backgroundColor: '#fff',
    padding: SCREEN_WIDTH * 0.02, // Layout fix: Responsive padding
    borderRadius: 10,
    marginRight: SCREEN_WIDTH * 0.02, // Layout fix: Responsive margin
  },

  billBox: {
    backgroundColor: '#fff',
    margin: SCREEN_WIDTH * 0.04, // Layout fix: Responsive margin
    padding: SCREEN_WIDTH * 0.05, // Layout fix: Responsive padding
    borderRadius: 12,
    elevation: 5,
    justifyContent: 'center',
  },
  billTitle: {
    width: '100%', // Layout fix: Full width instead of fixed
    color: '#212121',
    fontWeight: '700',
    fontSize: Math.min(SCREEN_WIDTH * 0.05, 18), // Layout fix: Responsive font size
    marginBottom: SCREEN_HEIGHT * 0.015, // Layout fix: Responsive margin
    paddingBottom: SCREEN_HEIGHT * 0.01, // Layout fix: Add padding bottom
  },

  billRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center', // Layout fix: Center align vertically
    marginBottom: 8,
    paddingVertical: 2, // Layout fix: Add vertical padding
  },

  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#111',
    padding: SCREEN_WIDTH * 0.03, // Layout fix: Responsive padding
    borderRadius: 12,
  },

  totalLabel: {
    color: '#fff',
    fontWeight: '600',
    fontSize: Math.min(SCREEN_WIDTH * 0.038, 16), // Layout fix: Responsive font size
  },
  totalValue: {
    color: '#fff',
    fontWeight: '800',
    fontSize: Math.min(SCREEN_WIDTH * 0.04, 18), // Layout fix: Responsive font size
  },

  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: GREEN,
    paddingHorizontal: SCREEN_WIDTH * 0.04, // Layout fix: Responsive horizontal padding
    paddingVertical: SCREEN_HEIGHT * 0.02, // Layout fix: Responsive vertical padding
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    minHeight: 60, // Layout fix: Minimum height for touch targets
  },

  bottomTotal: {
    color: '#fff',
    fontSize: Math.min(SCREEN_WIDTH * 0.045, 18), // Layout fix: Responsive font size
    fontWeight: '800',
    flex: 1, // Layout fix: Take available space
  },
  placeOrderBtn: {
    paddingHorizontal: SCREEN_WIDTH * 0.04, // Layout fix: Responsive padding
    paddingVertical: SCREEN_HEIGHT * 0.01, // Layout fix: Responsive padding
  },
  placeOrderText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: Math.min(SCREEN_WIDTH * 0.038, 16), // Layout fix: Responsive font size
  },

  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SCREEN_WIDTH * 0.05, // Layout fix: Responsive padding
  },
  emptyText: {
    fontSize: Math.min(SCREEN_WIDTH * 0.05, 20), // Layout fix: Responsive font size
    fontWeight: '700',
    color: '#333',
    marginTop: SCREEN_HEIGHT * 0.025, // Layout fix: Responsive margin
  },
  emptySubText: {
    fontSize: Math.min(SCREEN_WIDTH * 0.035, 14), // Layout fix: Responsive font size
    color: '#666',
    marginTop: 8,
    textAlign: 'center',
  },
});
