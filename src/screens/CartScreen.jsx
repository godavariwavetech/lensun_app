import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert,
  Dimensions,
  Platform,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {useDispatch, useSelector} from 'react-redux';
import {Calendar} from 'react-native-calendars';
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
import SkeletonLoader from '../components/SkeletonLoader';
import {getSavedCart, saveCart} from '../redux/cartSaveSlice';
import {removeCoupon} from '../redux/CouponSlice';
import {fetchSlotTimings} from '../redux/slotSlice';
import DatePicker from 'react-native-date-picker';
import {fetchFCMToken} from '../services/NotificationsService';

// Responsive layout helper - Layout fix
const {width: SCREEN_WIDTH, height: SCREEN_HEIGHT} = Dimensions.get('window');

const GREEN = '#16a34a';
const LIGHT_GREEN = '#e7f6ee';
const GRAY = '#f6f6f6';

const CartScreen = ({}) => {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const selectCoupon = useSelector(state => state.coupon.selectedCoupon);
  console.log(selectCoupon, '*************************ccccccccccccccccccccccc');

  const getNextSevenDays = () => {
    const today = new Date();
    let days = [];

    for (let i = 1; i <= 7; i++) {
      const nextDate = new Date(
        today.getFullYear(),
        today.getMonth(),
        today.getDate() + i,
      );
      days.push(nextDate);
    }

    return days;
  };
  const nextSevenDays = getNextSevenDays();

  /* ================= CART ================= */
  const cartItems = useSelector(selectCartItems);
  const totalItems = useSelector(selectCartTotalItems);

  console.log(totalItems, '-------------------------------');
  const totalAmount = useSelector(selectCartTotalAmount);

  console.log('CartItems:>>>>>>>>>>>>>>>>>>>>>>>>>>>>>', cartItems);
  const SavingAmount = cartItems.reduce(
    (total, item) =>
      parseInt(item.discount_amount) * parseInt(item.quantity) + total,
    0,
  );
  console.log(SavingAmount, 'ssssssavcsfckjbdsjbvckj>>>>>>>>>>>>>>>');
  /* ================= WAREHOUSE ================= */
  const warehouses = useSelector(state => state?.warehouse?.warehouses || []);
  const warehouse = warehouses[0] || {};
  console.log(warehouses, 'wwwwwwwwwwwwwwwwwwwwwweeeeeeeeeeeeeeeee');
  console.log(
    warehouse,
    'wwwwwwwwwwwwwwwwwwwwwweeeeeeeeeeeeeeeee+++++++++++++',
  );

  /* ================= CATEGORY ================= */
  const categoryId = useSelector(state => state?.category?.selectedCategory);

  const [selectedTip, setSelectedTip] = useState(null);
  const [customTip, setCustomTip] = useState('');
  const tipAmount =
    selectedTip === 'Other' ? Number(customTip) || 0 : Number(selectedTip) || 0;

  /* ================= DELIVERY FEE ================= */
  const deliveryFee = warehouse?.delivery_charges || 0;
  const grandTotal =
    Number(totalAmount || 0) +
    Number(deliveryFee || 0) +
    Number(tipAmount || 0);

  /* ================= AUTH ================= */
  const customer = useSelector(state => state.Auth?.customer);
  const customerId = customer?.id || customer?.customer_id;
  const {mobile} = useSelector(state => state.Auth);

  /* ================= ADDRESS ================= */
  const {
    addressList,
    loading: addressLoading,
    error: addressError,
    selectedAddress: reduxSelectedAddress,
  } = useSelector(state => state.address);
  const [orderInstructions, setOrderInstructions] = useState('');

  // Use Redux selected address, fallback to first address if available
  const selectedAddress =
    reduxSelectedAddress || (addressList?.length > 0 ? addressList[0] : null);

  /* ================= CUSTOMER INFO ================= */
  const [customerName, setCustomerName] = useState(
    customer?.name || selectedAddress?.customer_name || '',
  );
  const [customerPhone, setCustomerPhone] = useState(
    mobile || selectedAddress?.customer_mobile_number || '',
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
    dispatch(
      fetchSlotTimings({
        location_id: warehouse?.location_id || selectedAddress?.location_id,
      }),
    );
  }, [selectedAddress, customer, mobile]);

  /* ================= ORDER ================= */
  const {
    success,
    orderDetails,
    loading: orderLoading,
    error: orderError,
  } = useSelector(state => state.order);

  // coupons caluculation
  // coupons calculation
  const couponPercent = selectCoupon
    ? (grandTotal * selectCoupon.coupon_percentage) / 100
    : 0;

  const couponDiscount = selectCoupon
    ? Math.min(couponPercent, selectCoupon?.coupon_upto_price)
    : 0;
  /* ================= SLOT TIMINGS ================= */

  const deliverySlots = useSelector(state => state?.slots?.slots);
  const {Slots} = useSelector(state => state?.slots?.slots);

  const [selectedSlot, setSelectedSlot] = useState(null);
  const [selectedDate, setSelectedDate] = useState(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow;
  });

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
        const itemActualPrice = Number(
          item.actual_price || item.mrp || item.price,
        );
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
      const errorMessage =
        orderError?.message ||
        orderError?.error ||
        'Failed to place order. Please try again.';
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
      // const filter_two=item.filter_two
      console.log(
        item,
        '>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>itemmmmmmmmmmmmmmmmmmmmmmmm',
        item?.filter_two,
      );

      return {
        item_id: item.id,
        item_name: item.name,
        item_image: item.image || '',
        category_id: item.category_id,
        sub_category_id: item.sub_category_id || '',
        category_name: item.category_name || '',
        sub_category_name: item.sub_category_name || '',
        actual_price: actualPrice,
        selling_price: sellingPrice,
        itemscount: quantity,
        itemsamount: sellingPrice * quantity,
        filterone: item.filterone || '',
        filter_two: item?.filter_two,
        item_size: item.variant,
        item_description: item?.item_description,
        savingsamount: savingsPerItem * quantity,
        shop_id: item.shop_id || '',
        filter_one: item.filter_one || '',
        item_gst_amount: Number(item.item_gst_amount || 0),
        item_gst: Number(item.item_gst || 0),
      };
    });
  console.log(buildSubOrderArray, '>>>>>>>>>>>>>>>>>>>>>>>>>>.suborder');

  /* ================= PLACE ORDER ================= */
  const handlePlaceOrder = async () => {
    if (cartItems[0]?.prebookingstatus == 1 && !selectedSlot) {
      Alert.alert('Select Slot', 'Please select delivery slot');
      return;
    }
    const tipAmount = selectedTip === 'Other' ? customTip : selectedTip;
    const token = await fetchFCMToken();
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
      return sum + actualPrice * item.quantity;
    }, 0);

    const totalSavingAmount = cartItems.reduce((sum, item) => {
      const actualPrice = Number(item.actual_price || item.mrp || item.price);
      const sellingPrice = Number(item.price);
      return sum + (actualPrice - sellingPrice) * item.quantity;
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
    const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);

    // Build payload according to API spec
    const payload = {
      user_player_id: token,

      shop_id: warehouse?.id,

      location_id: selectedAddress?.location_id || warehouse?.location_id,

      customer_id: customerId,
      customer_name: customerName.trim(),
      customer_mobile_number: customerPhone.trim(),

      category_id: categoryId,

      deliveryType: '0',
      payment_type: 'Cash on Delivery',

      grand_total: grandTotal - couponDiscount,

      actual_total_amount: actualTotalAmount,
      total_amount: totalAmount,
      total_saving_amount: totalSavingAmount,

      coupon_amount: couponDiscount || 0,
      coupon_type: selectCoupon?.coupon_type || '',
      coupon_id: selectCoupon?.id || 0,
      coupon_category_id: selectCoupon?.coupon_category_id || 0,

      delivery_charges: deliveryFee || 0,
      packing_charges: warehouse?.packing_charges || 10,
      surcharges: warehouse?.surcharges || 0,
      tip_amount: tipAmount,
      platform_fee: warehouse?.platform_fee || 0,

      item_count: totalItems,

      order_instructions: orderInstructions || 'Leave at door',

      delivery_address: selectedAddress?.full_address || '',

      order_latitude: String(
        selectedAddress?.customer_latitude || warehouse?.latitude || '0',
      ),

      order_longitude: String(
        selectedAddress?.customer_longitude || warehouse?.longitude || '0',
      ),

      order_distance: warehouse?.distance_km || 5.5,

      order_image: warehouse?.image || '',

      item_total_gst_fee: warehouse?.item_total_gst_fee || 0,
      packing_gst_fee: warehouse?.packing_gst_fee || 0,

      slot_timings: selectedSlot?.slot_timings || '',
      slot_date: selectedDate?.toISOString().split('T')[0],

      order_type: cartItems[0]?.prebookingstatus == 0 ? 0 : 1,
      order_ind: Platform.OS == 'android' ? 0 : 1,

      sub_order_array: buildSubOrderArray(cartItems),
    };
    console.log('pppppppppppppppppppppppppppppppppp', payload);

    const res = await dispatch(placeOrder(payload));
    console.log(res, '>>>>>>>>>>>>>>>.reOrder');
  };
  const handleSaveCart = async () => {
    const token = await fetchFCMToken();

    console.log(cartItems, '><<<<<<<<<<<<<<<<<<<<<<<cartItems');

    const cartPayload = cartItems?.map(item => {
      return {
        item_id: item?.id,
        item_name: item?.name,
        item_image: item?.image,
        category_id: item?.category_id,
        sub_category_id: item?.sub_category_id,
        category_name: item?.category_name,
        sub_category_name: item?.sub_category_name,
        actual_price: item?.mrp,
        selling_price: item?.price,
        sub_item_count: item?.quantity,
        itemsamount: item?.selling_price * item?.quantity,
        filterone: item?.filter_one,
        item_description: item?.item_description,
        savingsamount: item?.discount_amount,
        shop_id: warehouse?.id,
        filter_one: item?.filter_one,
        item_gst_amount: 0,
        item_gst: 0,
        customer_id: customerId,
        slot_timings: selectedSlot?.slot_timings || '',
        slot_date: selectedDate.toISOString().split('T')[0],
        filter_two: item?.filter_two,
        item_size: item?.variant,
      };
    });

    console.log(cartPayload, '>>>>>>>>>>>>>>>>>saveLaterPayload');
    const response = await dispatch(saveCart(cartPayload));
    console.log(response, '********************');
    if (response?.payload?.status == 200) {
      Alert.alert('Success', 'Successfully added to cart', [{text: 'OK'}]);

      ///clear cart
      dispatch(clearCart());
      // navigation
      // alert
    }
    // console.log(response,"----------------------------rrrrrrrrrrr")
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
              onPress={() => dispatch(decrementQuantity(item))}
              style={styles.qtyBtnTouchable}>
              <Text style={styles.qtyBtn}>−</Text>
            </TouchableOpacity>
            <Text style={styles.qty}>{item.quantity}</Text>
            <TouchableOpacity
              onPress={() => dispatch(incrementQuantity(item))}
              style={styles.qtyBtnTouchable}>
              <Text style={styles.qtyBtn}>+</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );

  if (
    customerId &&
    addressLoading &&
    (!addressList || addressList.length === 0)
  ) {
    return (
      <View style={styles.container}>
        <SkeletonLoader type="cart" count={3} />
      </View>
    );
  }

  if (cartItems.length === 0) {
    return (
      <View style={styles.container}>
        <View style={styles.emptyContainer}>
          <View style={styles.iconWrapper}>
            <Ionicons name="cart-outline" size={70} color="#008314" />
          </View>

          <Text style={styles.emptyTitle}>Your Cart is Empty</Text>

          <Text style={styles.emptySubtitle}>
            Looks like you haven’t added anything yet.
          </Text>

          <TouchableOpacity
            style={styles.shopButton}
            onPress={() => navigation.navigate('BottomTabs')}>
            <Text style={styles.shopButtonText}>Start Shopping</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={{paddingBottom: SCREEN_HEIGHT * 0.15}}>
        {' '}
        {/* Layout fix: Responsive padding */}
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
            navigation.goBack();
          }}
          style={styles.addMore}>
          <Text style={styles.addMoreText}>+ Add more items</Text>
        </TouchableOpacity>
        {/* DELIVERY SLOT TIMINGS */}
        {cartItems[0]?.prebookingstatus == 1 && (
          <View style={styles.slotContainer}>
            <View style={styles.slotHeader}>
              <Ionicons name="time-outline" size={20} color={GREEN} />
              <Text style={styles.slotTitle}>Select Delivery Slot</Text>
            </View>

            {/* 7 DAYS ONLY */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{marginBottom: 15}}>
              {nextSevenDays.map((date, index) => {
                const isSelected =
                  date.toDateString() === selectedDate.toDateString();

                return (
                  <TouchableOpacity
                    key={index}
                    onPress={() => setSelectedDate(date)}
                    style={[
                      styles.datePickerButton,
                      isSelected && styles.activeSlotButton,
                    ]}>
                    <Text
                      style={[
                        styles.dateText,
                        isSelected && styles.activeSlotText,
                      ]}>
                      {date.toLocaleDateString('en-US', {
                        weekday: 'short',
                      })}
                    </Text>

                    <Text
                      style={[
                        styles.dateText,
                        isSelected && styles.activeSlotText,
                      ]}>
                      {date.getDate()}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {/* COMMON SLOT TIMINGS */}
            <View style={styles.slotRow}>
              {deliverySlots?.map(slot => {
                const isSelected = selectedSlot?.id === slot.id;

                return (
                  <TouchableOpacity
                    key={slot.id}
                    onPress={() => setSelectedSlot(slot)}
                    style={[
                      styles.slotButton,
                      isSelected && styles.activeSlotButton,
                    ]}>
                    <Text
                      style={[
                        styles.slotText,
                        isSelected && styles.activeSlotText,
                      ]}>
                      {slot.slot_timings}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={styles.slotNote}>
              Please book bulk orders 1 day in advance
            </Text>
          </View>
        )}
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
        <TouchableOpacity
          onPress={() => {
            {
              selectCoupon?.coupon_name
                ? dispatch(removeCoupon())
                : navigation.navigate('CouponScreen', {
                    location_id: warehouse?.location_id,
                    grandTotal,
                  });
            }
          }}>
          <View style={styles.rowBox}>
            <Ionicons name="pricetag-outline" size={20} color={GREEN} />

            <Text style={styles.rowText}>
              {selectCoupon?.coupon_name || ' Available coupons  '}
            </Text>

            <Text style={styles.applyText}>
              {selectCoupon?.coupon_name ? 'Remove coupon' : 'Apply'}
            </Text>
          </View>
        </TouchableOpacity>
        {/* TIP */}
        <View style={styles.tipBox}>
          <Text style={styles.tipTitle}>Tip Your Delivery Assistant</Text>
          <Text style={styles.tipSub}>
            Thank your delivery partner for helping you stay safe indoors.
          </Text>

          <View style={styles.tipRow}>
            {['10', '20', '30', 'Other'].map(item => (
              <TouchableOpacity
                key={item}
                style={[
                  styles.tipChip,
                  selectedTip === item && styles.tipChipActive,
                ]}
                onPress={() => {
                  if (selectedTip === item) {
                    setSelectedTip(null);
                    setCustomTip('');
                  } else {
                    setSelectedTip(item);
                  }
                }}>
                <Text
                  style={[
                    styles.tipText,
                    selectedTip === item && styles.tipTextActive,
                  ]}>
                  {item === 'Other' ? 'Other' : `₹${item}`}
                </Text>
              </TouchableOpacity>
            ))}
            {selectedTip === 'Other' && (
              <TextInput
                style={styles.tipInput}
                placeholder="Enter tip amount"
                placeholderTextColor={'black'}
                keyboardType="numeric"
                value={customTip}
                onChangeText={setCustomTip}
              />
            )}
          </View>
        </View>
        {/* BILL SUMMARY */}
        <View style={styles.billContainer}>
          {/* Header */}
          <View style={styles.billHeader}>
            <Text style={styles.billTitle}>Bill details</Text>
            {/* <TouchableOpacity style={styles.viewMoreRow}>
              <Text style={styles.viewMoreText}>View More</Text>
            </TouchableOpacity> */}
          </View>

          {/* Items Total */}
          <View style={styles.row}>
            <View style={styles.leftRow}>
              <Text style={styles.rowLabel}>Items total</Text>
              <View style={styles.savedBadge}>
                <Text style={styles.savedText}>
                  SAVED ₹ {SavingAmount > 0 ? SavingAmount : '0'}
                </Text>
              </View>
            </View>

            <View style={styles.rightRow}>
              {/* <Text style={styles.strikeText}>₹100</Text> */}
              <Text style={styles.priceText}> ₹{totalAmount.toFixed(2)}</Text>
            </View>
          </View>

          {/* Coupon */}
          {couponPercent > 0 && (
            <View style={styles.row}>
              <Text
                style={[
                  styles.rowLabel,
                  {color: '#0A8F2F', fontWeight: '600'},
                ]}>
                Flat ₹{couponDiscount} OFF
              </Text>
              <Text style={{color: '#0A8F2F', fontWeight: '600'}}>
                -₹{couponPercent}
              </Text>
            </View>
          )}
          {/* Delivery */}
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Delivery charge</Text>
            <View style={styles.rightRow}>
              {/* <Text style={styles.strikeText}>₹{deliveryFee.toFixed(2)}</Text> */}
              <Text style={styles.freeText}>
                {' '}
                ₹{deliveryFee.toFixed(2) > 0 ? deliveryFee.toFixed(2) : 'FREE'}
              </Text>
            </View>
          </View>

          {/* Handling */}
          {/* <View style={styles.row}>
            <Text style={styles.rowLabel}>Handling charge</Text>
            <Text style={styles.priceText}>₹{deliveryFee.toFixed(2)}</Text>
          </View> */}

          {/* Divider */}
          <View style={styles.divider} />

          {/* Grand Total */}
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Grand total</Text>
            <Text style={styles.totalValue}>
              ₹{(grandTotal - couponDiscount).toFixed(2)}
            </Text>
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
        {/* SAVE FOR LATER */}
        <TouchableOpacity onPress={handleSaveCart} style={styles.saveLaterBtn}>
          <Text style={styles.saveLaterText}>Save for later</Text>
        </TouchableOpacity>

        {/* PLACE ORDER */}
        <TouchableOpacity
          onPress={handlePlaceOrder}
          style={styles.placeOrderBtn}
          disabled={orderLoading || !selectedAddress}>
          <View style={styles.totalContainer}>
            <Text style={styles.totalAmount}>
              ₹{(grandTotal - couponDiscount).toFixed(2)}
            </Text>
            <Text style={styles.totalLabel}>Total</Text>
          </View>

          <View style={styles.placeRow}>
            <Text style={styles.placeOrderText}>
              {orderLoading ? 'Placing...' : 'Place Order'}
            </Text>
            <Ionicons
              name="chevron-forward"
              size={18}
              color="#fff"
              style={{marginLeft: 4}}
            />
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default CartScreen;
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'centre',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 30,
  },

  iconWrapper: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#61C570',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 25,
  },

  emptyTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1E1E1E',
    marginBottom: 8,
  },

  emptySubtitle: {
    fontSize: 14,
    color: '#777',
    textAlign: 'center',
    marginBottom: 30,
    lineHeight: 20,
  },

  shopButton: {
    backgroundColor: '#008314',
    paddingVertical: 14,
    paddingHorizontal: 40,
    borderRadius: 10,
    elevation: 3,
  },

  shopButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },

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
  /* ================= SLOT TIMING ================= */

  slotContainer: {
    backgroundColor: '#F6F6F6',
    marginHorizontal: SCREEN_WIDTH * 0.04,
    borderRadius: 16,
    padding: SCREEN_WIDTH * 0.04,
    marginBottom: 15,
  },

  slotHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },

  slotTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginLeft: 8,
  },

  slotRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  slotButton: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingVertical: 10,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    alignItems: 'center',
  },

  activeSlotButton: {
    backgroundColor: GREEN,
    borderColor: GREEN,
    justifyContent: 'center',
    alignContent: 'center',
    height: 'auto',
    width: 'auto',
  },

  slotText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },

  activeSlotText: {
    color: '#fff',
  },

  slotNote: {
    fontSize: 12,
    color: '#777',
    marginTop: 10,
  },
  datePickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#ddd',
    marginBottom: 15,
  },

  dateText: {
    marginLeft: 8,
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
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
    position: 'absolute',
    top: -25,
    left: 150,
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

  billContainer: {
    backgroundColor: '#F2F2F2',
    borderRadius: 20,
    padding: 16,
    margin: 16,
  },

  billHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },

  billTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#222',
  },

  viewMoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  viewMoreText: {
    color: '#0A8F2F',
    fontWeight: '600',
    fontSize: 14,
  },

  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },

  leftRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  rightRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  rowLabel: {
    fontSize: 15,
    color: '#444',
  },

  priceText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#222',
  },

  strikeText: {
    fontSize: 14,
    color: '#999',
    textDecorationLine: 'line-through',
  },

  savedBadge: {
    backgroundColor: '#0A8F2F',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginLeft: 8,
  },

  savedText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },

  freeText: {
    color: '#1E73FF',
    fontWeight: '600',
    fontSize: 14,
  },

  divider: {
    height: 1,
    backgroundColor: '#ddd',
    marginVertical: 10,
  },

  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  totalLabel: {
    fontSize: 18,
    fontWeight: '700',
    color: '#222',
  },

  totalValue: {
    fontSize: 20,
    fontWeight: '800',
    color: '#222',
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
  tipChip: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#ddd',
    marginRight: 10,
  },

  tipChipActive: {
    backgroundColor: '#27ae60',
    borderColor: '#27ae60',
  },

  tipText: {
    fontSize: 14,
  },

  tipTextActive: {
    color: '#fff',
    fontWeight: '600',
  },

  tipInput: {
    // marginTop: 10,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 10,
    padding: 10,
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

  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    padding: 16,
    backgroundColor: '#fff',
    height: '10%',
    width: '100%',
  },

  /* SAVE BUTTON */
  saveLaterBtn: {
    flex: 1,
    borderWidth: 1.5,
    borderColor: '#16a34a',
    backgroundColor: '#e7f6ee',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 5,
    paddingVertical: 8,
  },

  saveLaterText: {
    color: '#16a34a',
    fontSize: 16,
    fontWeight: '600',
  },

  /* PLACE ORDER BUTTON */
  placeOrderBtn: {
    flex: 1.4,
    backgroundColor: '#0f8f1f',
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },

  totalContainer: {
    justifyContent: 'center',
  },

  totalAmount: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '800',
    marginTop: 7,
  },

  placeRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  placeOrderText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});
