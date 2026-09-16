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
  Modal,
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
import {updatePaymentDetails} from '../redux/updatePaymentSlice';
import RazorpayCheckout from 'react-native-razorpay';
import {getProfile} from '../redux/profileSlice';
import {getChargesInfo, getChargesData} from '../redux/chargesSlice';
import {fetchWarehouseDetails} from '../redux/warehouseSlice';

// Responsive layout helper - Layout fix
const {width: SCREEN_WIDTH, height: SCREEN_HEIGHT} = Dimensions.get('window');

const GREEN = '#16a34a';
const LIGHT_GREEN = '#e7f6ee';
const GRAY = '#f6f6f6';

const CartScreen = ({route}) => {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const selectCoupon = useSelector(state => state.coupon.selectedCoupon);
  console.log(selectCoupon, '*************************ccccccccccccccccccccccc');
  /* ================= charges ================= */
  const {chargesInfo, chargesData, loading} = useSelector(state => state.charges);
  console.log(
    chargesInfo?.data[0]?.min_order_val_handling,
    '>>>>>>>>>>>>>>>>>>>>>>>>>>>>>charges',
  );

  // active_status: 0 = enabled (charge applies), 1 = disabled (FREE) — matches website/backend
  // chargesData is the full { status, data: [...] } response body, same shape as chargesInfo
  const chargesToggle = chargesData?.data?.[0] || {};
  const chargesInfoRow = chargesInfo?.data?.[0] || {};
  const getChargeValue = key => {
    const v = chargesToggle?.[key];
    return v != null ? v : chargesInfoRow?.[key];
  };
  const isChargeActive = status => status == null || Number(status) === 0;
  const deliveryChargeActive = isChargeActive(chargesToggle?.delivery_charges_active_status);
  const platformFeeActive = isChargeActive(chargesToggle?.platform_fee_active_status);
  const perKmChargeActive = isChargeActive(chargesToggle?.per_km_charge_active_status);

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
  const TotalActual = useSelector(selectCartTotalAmount);

  console.log(totalItems, '-------------------------------');
  const totalAmount = useSelector(selectCartTotalAmount);

  console.log('CartItems:>>>>>>>>>>>>>>>>>>>>>>>>>>>>>', cartItems);
  console.log('totalAmount:>>>>>>>>>>>>>>>>>>>>>>>>>>>>>', totalAmount);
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
    selectedTip === 'Other'
      ? Math.max(0, parseInt(customTip) || 0)
      : Math.max(0, parseInt(selectedTip) || 0);

  /* ================= DELIVERY FEE ================= */
  const baseDeliveryFee = deliveryChargeActive
    ? getChargeValue('delivery_charges') != null
      ? Number(getChargeValue('delivery_charges'))
      : Number(warehouse?.delivery_charges || 0)
    : 0;
  const minKm = Number(getChargeValue('min_km')) || 0;
  const perKmCharge = perKmChargeActive ? Number(getChargeValue('per_km_charge')) || 0 : 0;
  const distanceKm = Number(warehouse?.distance_km) || 0;
  const extraDistanceCharge = distanceKm > minKm ? perKmCharge : 0;
  const deliveryFee = baseDeliveryFee + extraDistanceCharge;
  const grandTotal =
    Number(totalAmount || 0) +
    Number(deliveryFee || 0) +
    Number(tipAmount || 0);
  // ================= GST + FINAL TOTAL =================
  const totalGstAmount = cartItems.reduce(
    (sum, item) =>
      sum + Number(item?.gst_amount || 0) * Number(item?.quantity || 0),
    0,
  );
  const totalAcutalAmount = cartItems.reduce(
    (sum, item) =>
      sum + Number(item?.actual_price || 0) * Number(item?.quantity || 0),
    0,
  );

  /* ================= EXTRA CHARGES ================= */

  const platformFee = platformFeeActive ? Number(getChargeValue('platform_fee')) || 0 : 0;

  const surchargeAmount = Number(getChargeValue('surcharge_amount')) || 0;

  const donationFee = Number(getChargeValue('donation_charges')) || 0;
  /* ================= AUTH ================= */
  const customer = useSelector(state => state.Auth?.customer);
  const customerId = customer?.id || customer?.customer_id;
  const {mobile} = useSelector(state => state.Auth);
  const {from} = route.params || {};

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
  console.log(selectedAddress, '>>>>>>>>>123');

  /* ================= CUSTOMER INFO ================= */
  const [customerName, setCustomerName] = useState(
    selectedAddress?.customer_name || '',
  );
  const [customerPhone, setCustomerPhone] = useState(
    selectedAddress?.customer_mobile_number || '',
  );
  const profileUser = useSelector(state => state.profile?.user);
  console.log(profileUser, '>>>>>>>>>>>>>>>>>>>>>>>>>>>>user');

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

  // Re-fetch warehouse details (distance_km, delivery_charges, etc.) for the
  // selected delivery address's coordinates, not just the initial GPS location —
  // otherwise delivery charges stay stale when checking out to a different saved address.
  useEffect(() => {
    const latitude = selectedAddress?.customer_latitude;
    const longitude = selectedAddress?.customer_longitude;
    if (!latitude || !longitude || Number(latitude) === 0 || Number(longitude) === 0) {
      return;
    }
    dispatch(fetchWarehouseDetails({latitude, longitude}));
  }, [selectedAddress?.customer_latitude, selectedAddress?.customer_longitude, dispatch]);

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

  console.log(couponPercent, 'couponPercent', couponDiscount);

  /* ================= SLOT TIMINGS ================= */

  const deliverySlots = useSelector(state => state?.slots?.slots);
  // const {Slots} = useSelector(state => state?.slots?.slots);
  console.log(deliverySlots, '>>>>>>>>>>>>>>>>>>>>slots');

  const [selectedSlot, setSelectedSlot] = useState(null);
  const [selectedDate, setSelectedDate] = useState(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow;
  });

  const [showOptions, setShowOptions] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('Payment Method');

  const selectPayment = method => {
    setPaymentMethod(method);
    setShowOptions(false);
  };

  const [showBillDetails, setShowBillDetails] = useState(false);
  const [billModalVisible, setBillModalVisible] = useState(false);
  /* ================= FETCH ADDRESSES ================= */
  useEffect(() => {
    if (customerId) {
      dispatch(getCustomerAddresses(customerId));
    }
    dispatch(getChargesInfo());
    dispatch(getChargesData());
  }, [customerId, dispatch]);

  /* ================= SYNC SELECTED ADDRESS FROM REDUX ================= */
  useEffect(() => {
    // Address selection is now handled in Redux
    // This effect ensures we have a selected address when addresses are loaded
    dispatch(getProfile(customerId));
  }, [addressList, reduxSelectedAddress]);

  /* ================= ORDER ERROR ================= */
  useEffect(() => {
    if (orderError && !orderLoading) {
      const rawMessage = orderError?.message || orderError?.error;
      const errorMessage =
        typeof rawMessage === 'string' && rawMessage.trim() !== ''
          ? rawMessage
          : 'Failed to place order. Please try again.';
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
  const getAddressIcon = type => {
    switch (type?.toLowerCase()) {
      case 'home':
        return 'home';
      case 'work':
        return 'briefcase';
      case 'friends & family':
        return 'people';
      case 'hotel':
        return 'bed-outline';
      default:
        return 'location-outline';
    }
  };

  /* ================= FINAL TOTAL ================= */

  const overallTotalAmount =
    Number(totalAmount || 0) -
    Number(couponDiscount || 0) +
    Number(deliveryFee || 0) +
    Number(tipAmount || 0) +
    Number(platformFee || 0) +
    Number(surchargeAmount || 0) +
    Number(donationFee || 0) +
    Number(totalGstAmount || 0);

  console.log(
    overallTotalAmount,
    '//////////////////////////////////////////////////',
    totalAmount,
    couponDiscount,
    deliveryFee,
  );
  const overAllAmount =
    totalAcutalAmount +
    tipAmount +
    platformFee +
    surchargeAmount +
    deliveryFee +
    totalGstAmount;
  const YourTotal =
    totalAmount +
    tipAmount +
    platformFee +
    surchargeAmount +
    deliveryFee +
    totalGstAmount;
  const OverallSavedAmount = overAllAmount - YourTotal + couponDiscount;

  /* ================= BUILD SUB ORDER ARRAY ================= */

  const buildSubOrderArray = items =>
    items.map(item => {
      const actualPrice = Number(item?.actual_price || item?.mrp || item?.price);
      const sellingPrice = Number(item?.price);
      const quantity = item?.quantity;
      const savingsPerItem = actualPrice - sellingPrice;
      // const filter_two=item.filter_two
      console.log(
        item,
        '>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>itemmmmmmmmmmmmmmmmmmmmmmmm',
        item?.filter_two,
      );

      return {
        item_id: item?.id,
        item_name: item?.name,
        item_image: item?.image || '',
        category_id: item?.category_id,
        sub_category_id: item?.sub_category_id || '',
        category_name: item?.category_name || '',
        sub_category_name: item?.sub_category_name || '',
        actual_price: actualPrice,
        selling_price: sellingPrice,
        itemscount: quantity,
        itemsamount: sellingPrice * quantity,
        filterone: item?.filterone || '',
        filter_two: item?.filter_two,
        item_size: item?.variant,
        item_description: item?.item_description,
        savingsamount: savingsPerItem * quantity,
        shop_id: item?.shop_id || '',
        filter_one: item?.filter_one || '',
        item_gst_amount: Number(item?.gst_amount * quantity || 0),
        item_gst: Number(item?.gst || 0),
      };
    });
  console.log(buildSubOrderArray, '>>>>>>>>>>>>>>>>>>>>>>>>>>.suborder');

  /* ================= PLACE ORDER ================= */
  const handlePlaceOrder = async () => {
    const totalGstAmount = cartItems?.reduce(
      (sum, item) => sum + item?.gst_amount * item?.quantity,
      0,
    );
    console.log(totalGstAmount, 'gggggggggst');

    if (cartItems[0]?.prebookingstatus == 0 && !selectedSlot) {
      Alert.alert('Select Slot', 'Please select delivery slot');
      return;
    }
    const tipAmount =
      selectedTip === 'Other'
        ? Number(customTip || 0)
        : Number(selectedTip || 0);
    const token = await fetchFCMToken();
    // Validation
    if (!selectedAddress) {
      Alert.alert('Address Required', 'Please select a delivery address');
      return;
    }

    if (cartItems?.length === 0) {
      Alert.alert('Cart Empty', 'Please add items to your cart');
      return;
    }

    if (!customerId) {
      Alert.alert('Authentication Required', 'Please login to place an order');
      return;
    }

    if (!selectedAddress?.full_address) {
      Alert.alert('Invalid Address', 'Please select a valid delivery address');
      return;
    }
    if (paymentMethod === 'Payment Method') {
      Alert.alert(
        'Select Payment Method',
        'Please select Cash on Delivery or Online Payment',
      );
      return;
    }

    // Calculate amounts
    const actualTotalAmount = cartItems?.reduce((sum, item) => {
      const actualPrice = Number(item?.actual_price || item?.mrp || item?.price);
      return sum + actualPrice * item?.quantity;
    }, 0);

    const totalSavingAmount = cartItems?.reduce((sum, item) => {
      const actualPrice = Number(item?.actual_price || item?.mrp || item?.price);
      const sellingPrice = Number(item?.price);
      return sum + (actualPrice - sellingPrice) * item?.quantity;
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
    const totalItems = cartItems?.reduce((sum, item) => sum + item?.quantity, 0);
    const cartTotalAmount = cartItems?.reduce(
      (sum, item) => sum + item?.totalPrice,
      0,
    );

    // platformFee, surchargeAmount, donationFee are computed
    // once above from chargesData/chargesInfo — reused here for the payload.

    // Build payload according to API spec
    const payload = {
      user_player_id: token,

      shop_id: warehouse?.id,

      location_id: selectedAddress?.location_id || warehouse?.location_id,

      customer_id: customerId,
      customer_name: customerName?.trim(),
      customer_mobile_number: customerPhone?.trim(),

      category_id: categoryId,

      deliveryType: selectedAddress?.address_type,
      payment_type: paymentMethod,

      grand_total: overallTotalAmount,

      actual_total_amount: actualTotalAmount,
      total_amount: totalAmount,
      total_saving_amount: totalSavingAmount,

      coupon_amount: couponDiscount || 0,
      coupon_type: selectCoupon?.coupon_type || 0,
      coupon_id: selectCoupon?.id || 0,
      coupon_category_id: selectCoupon?.coupon_category_id || 0,

      delivery_charges: deliveryFee || 0,
      min_km: minKm || 0,
      per_km_charge: perKmCharge || 0,
      packing_charges: warehouse?.packing_charges || 10,
      surcharges: surchargeAmount || 0,
      donation_charges: donationFee || 0,
      tip_amount: tipAmount,
      platform_fee: platformFee,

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

      item_total_gst_fee: totalGstAmount || 0,
      packing_gst_fee: warehouse?.packing_gst_fee || 0,

      slot_timings: selectedSlot?.slot_timings || '',
      slot_date: selectedDate?.toISOString().split('T')[0],

      order_type: cartItems[0]?.prebookingstatus == 0 ? 0 : 1,
      order_ind: Platform.OS == 'android' ? 0 : 1,

      sub_order_array: buildSubOrderArray(cartItems),
    };
    console.log('pppppppppppppppppppppppppppppppppp', payload);

    const res = await dispatch(placeOrder(payload));
    console.log(
      res,
      '>>>>>>>>>>>>>>>.reOrder',
      paymentMethod === 'Online Payment' && res.payload?.status == 200,
    );

    if (paymentMethod === 'Cash on Delivery' && res.payload?.status == 200) {
      dispatch(clearCart());
      navigation.replace('orderPlaced', {res});
      dispatch(removeCoupon());
      return;
    }

    if (paymentMethod === 'Online Payment' && res.payload?.status == 200) {
      const options = {
        description: 'LenSun',
        image:
          'https://cabrastey.com/dev/Cab-Rastey/public/assets/images/logo.png',
        currency: res?.payload?.paymentinfo?.orderId?.currency || 'INR',
        key: res?.payload?.paymentinfo?.payment_key_id,
        amount: res?.payload?.paymentinfo?.orderId?.amount,
        order_id: res?.payload?.paymentinfo?.orderId?.id,
        name: 'LenSun',
        prefill: {
          email: profileUser?.customer_email || '',
          contact: profileUser?.customer_mobile_number || '',
          name: customerName || '',
        },
        theme: {color: '#FFA500'},
      };
      console.log(options, '>>>>>>>>>>>>>>>>>>>>>>razorpay');

      RazorpayCheckout.open(options)
        .then(async data => {
          const payload = {
            payment_id: data?.razorpay_payment_id,
            razorpay_order_id: res?.payload?.paymentinfo?.orderId?.id,
            id: res?.payload?.id,
          };
          const paymentResult = await dispatch(updatePaymentDetails(payload));
          console.log(paymentResult, '>>>>>>>>>>>>>>>>>>>>>>>>>result');
          if (updatePaymentDetails.fulfilled.match(paymentResult)) {
            dispatch(clearCart());
            navigation.replace('orderPlaced');
          } else {
            Alert.alert(
              'Payment Confirmation Failed',
              'Your payment was successful but we could not confirm it. Please contact support.',
            );
          }
        })
        .catch(async error => {
          // Step 3 (Failure): Hit updatepaymentstatus with failed status
          // const paymentPayload = {
          //   booking_id: booking_id,
          //   payment_id: null, // No payment ID on failure
          //   payment_status: 1, // 1 for failed
          // };
          // await dispatch(updatePaymentStatus(paymentPayload));
          Alert.alert(
            'Payment Failed',
            'Your payment could not be processed. Please try again.',
          );
        });
    }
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
        actual_price: item?.actual_price,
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
        ...item,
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
            if (from == 'savedList') {
              navigation.navigate('products');
            } else {
              navigation.navigate('products');
            }
          }}
          style={styles.addMore}>
          <Text style={styles.addMoreText}>+ Add more items</Text>
        </TouchableOpacity>
        {/* DELIVERY SLOT TIMINGS */}
        {cartItems[0]?.prebookingstatus == 0 && (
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
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.slotRow}>
              {deliverySlots?.map(slot => {
                const isSelected = selectedSlot?.id === slot.id;

                return (
                  <TouchableOpacity
                    key={slot.id}
                    onPress={() => setSelectedSlot(slot)}
                    style={[
                      styles.slotButton,
                      isSelected && styles.activeSlotButton,
                      {marginRight: 10}, // gap between slots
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
            </ScrollView>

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
            placeholder="Write instructions"
            placeholderTextColor={'#111'}
            value={orderInstructions}
            onChangeText={setOrderInstructions}
          />
        </View>
        {/* DELIVERY ADDRESS */}
        <TouchableOpacity onPress={handleAddress}>
          <View style={styles.rowBox}>
            {/* Address Icon Box */}
            <View style={styles.addressIconBox}>
              <Ionicons
                name={getAddressIcon(selectedAddress?.address_type)}
                size={18}
                color="#fff"
              />
            </View>

            {/* Address Info */}
            <View style={{flex: 1}}>
              <Text style={styles.rowTitle}>
                {selectedAddress?.address_type || 'Select Address'}
              </Text>

              <Text style={styles.rowSub} numberOfLines={2}>
                {selectedAddress?.full_address || 'Choose delivery address'}
              </Text>
            </View>

            <Ionicons name="chevron-forward" size={20} color="#888" />
          </View>
        </TouchableOpacity>
        {/* NAME */}
        <View style={styles.rowBox}>
          <Ionicons name="person-outline" size={20} color={GREEN} />
          <TextInput
            style={styles.inputField}
            placeholder="Enter your name"
            placeholderTextColor="#999"
            value={selectedAddress?.customer_name}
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
            value={selectedAddress?.customer_mobile_number}
            onChangeText={setCustomerPhone}
            keyboardType="phone-pad"
            maxLength={10}
          />
        </View>
        {/* APPLY COUPON */}
        <TouchableOpacity
          onPress={() => {
            selectCoupon?.coupon_name
              ? dispatch(removeCoupon())
              : navigation.navigate('CouponScreen', {
                  location_id: warehouse?.location_id,
                  grandTotal,
                  customerId
                });
          }}>
          <View
            style={[
              styles.rowBox,
              selectCoupon?.coupon_name && styles.appliedBox2,
            ]}>
            <Ionicons
              name={
                selectCoupon?.coupon_name
                  ? 'checkmark-circle'
                  : 'pricetag-outline'
              }
              size={20}
              color={selectCoupon?.coupon_name ? '#16A34A' : GREEN}
            />

            <View style={{flex: 1, marginLeft: 10}}>
              <Text style={styles.rowText}>
                {selectCoupon?.coupon_name || 'Available Coupons'}
              </Text>

              {selectCoupon?.coupon_name && (
                <Text style={styles.appliedText2}>
                  Coupon Applied Successfully
                </Text>
              )}
            </View>

            <Text
              style={[
                styles.applyText2,
                selectCoupon?.coupon_name && styles.removeText2,
              ]}>
              {selectCoupon?.coupon_name ? 'Remove' : 'Apply'}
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
            <Text style={styles.billTitle}>Bill Details</Text>
          </View>

          {/* Items total */}
          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Items Total</Text>

            <View style={{flexDirection: 'row', alignItems: 'center'}}>
              <Text
                style={{
                  textDecorationLine: 'line-through',
                  fontWeight: '700',
                  color: '#888',
                  marginRight: 6,
                }}>
                ₹{totalAcutalAmount.toFixed(2)}
              </Text>

              <Text style={styles.billPrice}>₹{totalAmount.toFixed(2)}</Text>
            </View>
          </View>

          {/* Overall total */}
          {/* <View style={styles.billRow}>
            <Text style={styles.billLabel}>Overall total</Text>

            <Text style={styles.billPrice1}>₹{overAllAmount}</Text>
          </View> */}

          {/* Coupon */}
          {/* {couponDiscount > 0 && (
            <View style={styles.billRow}>
              <Text style={[styles.billLabel, {color: '#16a34a'}]}>
                Coupon Discount
              </Text>
              <Text style={[styles.billPrice, {color: '#16a34a'}]}>
                -₹{couponDiscount.toFixed(2)}
              </Text>
            </View>
          )} */}

          {/* Delivery Fee */}
          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Delivery Fee</Text>
            <Text style={styles.billPrice}>
              {baseDeliveryFee > 0 ? `₹${baseDeliveryFee}` : 'FREE'}
            </Text>
          </View>

          {extraDistanceCharge > 0 && (
            <View style={styles.billRow}>
              <Text style={styles.billLabel}>
                Extra Distance Charge (beyond {minKm} km)
              </Text>
              <Text style={styles.billPrice}>₹{extraDistanceCharge}</Text>
            </View>
          )}

          {/* Platform Fee */}
          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Platform Fee</Text>
            <Text style={styles.billPrice}>
              {platformFee > 0 ? `₹${platformFee}` : 'FREE'}
            </Text>
          </View>

          {/* Your Price */}
          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Your Price</Text>
            <Text style={styles.billPrice}>{YourTotal}</Text>
          </View>

          {/* Tip */}
          {/* {tipAmount > 0 && (
            <View style={styles.billRow}>
              <Text style={styles.billLabel}>Tip</Text>
              <Text style={styles.billPrice}>₹{tipAmount}</Text>
            </View>
          )} */}

          <View style={styles.saved}>
            <Text style={styles.savedname}>Total Saved</Text>

            <Text style={styles.savedprice}>
              ₹{Number(OverallSavedAmount).toFixed(2)}
            </Text>
          </View>

          {/* EXTRA DETAILS */}
          {/* {showBillDetails && (
            <>
              {platformFee > 0 && (
                <View style={styles.billRow}>
                  <Text style={styles.billLabel}>Platform fee</Text>
                  <Text style={styles.billPrice}>₹{platformFee}</Text>
                </View>
              )}

              {surchargeAmount > 0 && (
                <View style={styles.billRow}>
                  <Text style={styles.billLabel}>Surcharge</Text>
                  <Text style={styles.billPrice}>₹{surchargeAmount}</Text>
                </View>
              )}

              {donationFee > 0 && (
                <View style={styles.billRow}>
                  <Text style={styles.billLabel}>Donation</Text>
                  <Text style={styles.billPrice}>₹{donationFee}</Text>
                </View>
              )}

              {totalGstAmount > 0 && (
                <View style={styles.billRow}>
                  <Text style={styles.billLabel}>GST</Text>
                  <Text style={styles.billPrice}>₹{totalGstAmount}</Text>
                </View>
              )}
            </>
          )} */}

          {/* Divider */}
          <View style={styles.billDivider} />

          {/* Grand total */}
          <View style={styles.billTotalRow}>
            <Text style={styles.billTotalLabel}>Grand Total</Text>
            <Text style={styles.billTotalPrice}>
              ₹{Number(overallTotalAmount).toFixed(2)}
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => setBillModalVisible(true)}
            style={styles.detailsBtn}>
            <Text style={styles.detailsText}>
              <Text>All taxes</Text>
            </Text>
            <Ionicons name="chevron-forward" size={16} color="#16a34a" />
          </TouchableOpacity>
        </View>
        {/* PAYMENT METHOD */}
        <View style={styles.paymentContainer}>
          {/* Main Row */}
          <TouchableOpacity
            style={styles.rowBox1}
            activeOpacity={0.8}
            onPress={() => setShowOptions(!showOptions)}>
            <View style={styles.leftRow}>
              {/* <Ionicons name="wallet-outline" size={20} color={GREEN} /> */}
              <Ionicons
                name={
                  paymentMethod === 'Cash on Delivery'
                    ? 'cash-outline'
                    : 'card-outline'
                }
                size={18}
                color={GREEN}
              />
              <Text style={styles.rowText1}>{paymentMethod}</Text>
            </View>

            <Ionicons
              name={showOptions ? 'chevron-up' : 'chevron-down'}
              size={20}
              color="#555"
            />
          </TouchableOpacity>

          {/* Options */}
          {showOptions && (
            <View style={styles.optionBox1}>
              <TouchableOpacity
                style={styles.optionRow1}
                onPress={() => selectPayment('Cash on Delivery')}>
                <Ionicons name="cash-outline" size={18} color={GREEN} />
                <Text style={styles.optionText1}>Cash on Delivery</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.optionRow1}
                onPress={() => selectPayment('Online Payment')}>
                <Ionicons name="card-outline" size={18} color={GREEN} />
                <Text style={styles.optionText1}>Online Payment</Text>
              </TouchableOpacity>
            </View>
          )}
          <Modal
            animationType="slide"
            transparent={true}
            visible={billModalVisible}
            onRequestClose={() => setBillModalVisible(false)}>
            <View style={styles.modalOverlay}>
              <View style={styles.billModalContainer}>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>Tax Details</Text>

                  <TouchableOpacity onPress={() => setBillModalVisible(false)}>
                    <Ionicons name="close" size={24} />
                  </TouchableOpacity>
                </View>

                <View style={styles.billRow}>
                  <Text>Item GST</Text>
                  <Text>₹{totalGstAmount.toFixed(2)}</Text>
                </View>

                {surchargeAmount > 0 && (
                  <View style={styles.billRow}>
                    <Text>Surcharge</Text>
                    <Text>₹{surchargeAmount}</Text>
                  </View>
                )}

                {couponDiscount > 0 && (
                  <View style={styles.billRow}>
                    <Text>Coupon Discount</Text>
                    <Text>-₹{couponDiscount.toFixed(2)}</Text>
                  </View>
                )}

                {tipAmount > 0 && (
                  <View style={styles.billRow}>
                    <Text>Tip</Text>
                    <Text>₹{tipAmount}</Text>
                  </View>
                )}

                {donationFee > 0 && (
                  <View style={styles.billRow}>
                    <Text>Donation</Text>
                    <Text>₹{donationFee}</Text>
                  </View>
                )}

                <View style={styles.billDivider} />

                <View style={styles.billRow}>
                  <Text style={{fontWeight: '700'}}>Grand Total</Text>
                  <Text style={{fontWeight: '700'}}>
                    ₹{Number(overallTotalAmount).toFixed(2)}
                  </Text>
                </View>
              </View>
            </View>
          </Modal>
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
              ₹{Number(overallTotalAmount || 0).toFixed(2)}
            </Text>
            <Text style={styles.totalAmount}>Total</Text>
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
  },

  /* EMPTY CART */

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
  },

  shopButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },

  /* ADD MORE */

  addMore: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: GREEN,
    borderRadius: 12,
    padding: SCREEN_WIDTH * 0.035,
    margin: SCREEN_WIDTH * 0.04,
    alignItems: 'center',
  },

  addMoreText: {
    color: GREEN,
    fontWeight: '700',
    fontSize: 15,
  },

  /* SLOT */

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
  },

  slotButton: {
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: '#ddd',
    alignItems: 'center',
    marginRight: 8,
  },

  activeSlotButton: {
    backgroundColor: GREEN,
    borderColor: GREEN,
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
    marginRight: 8,
  },

  dateText: {
    marginLeft: 6,
    fontSize: 14,
    fontWeight: '600',
  },

  /* CART CARD */

  card: {
    flexDirection: 'row',
    padding: SCREEN_WIDTH * 0.03,
    marginHorizontal: SCREEN_WIDTH * 0.04,
    borderRadius: 16,
    backgroundColor: '#fff',
    elevation: 2,
    marginBottom: 12,
    marginTop: SCREEN_HEIGHT * 0.03,
  },

  image: {
    width: SCREEN_WIDTH * 0.18,
    height: SCREEN_WIDTH * 0.18,
    borderRadius: 12,
  },

  details: {
    flex: 1,
    marginLeft: SCREEN_WIDTH * 0.03,
    justifyContent: 'space-between',
  },

  name: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 4,
  },

  variant: {
    fontSize: 13,
    color: '#666',
  },

  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  mrp: {
    textDecorationLine: 'line-through',
    color: '#999',
    fontSize: 14,
    marginRight: 6,
  },

  price: {
    fontSize: 16,
    fontWeight: '800',
  },

  /* QUANTITY */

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
    flex: 1,
    alignItems: 'center',
  },

  qtyBtn: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },

  qty: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
    marginHorizontal: 8,
  },

  /* BILL */

  billContainer: {
    backgroundColor: '#F6F6F6',
    padding: 16,
    margin: 16,
    borderRadius: 16,
  },

  billHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },

  billTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#222',
  },

  detailsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  detailsText: {
    color: GREEN,
    fontWeight: '600',
    marginRight: 4,
  },
  saved: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    // backgroundColor:"#e8f8ec",
    // marginHorizontal:16,
    marginTop: 10,
    // paddingVertical:12,
    // paddingHorizontal:16,
    // borderRadius:12,
    // borderWidth:1,
    // borderColor:"#b7e4c7"
  },

  savedname: {
    fontSize: 15,
    fontWeight: '600',
    color: '#130f8f',
  },

  savedprice: {
    fontSize: 16,
    fontWeight: '700',
    color: '#130f8f',
  },
  billRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
  },

  billLabel: {
    fontSize: 14,
    color: '#444',
  },

  billPrice1: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111',
    textDecorationLine: 'line-through',
  },
  billPrice: {
    fontSize: 14,
    fontWeight: '700',
    color: '#111',
  },

  billDivider: {
    height: 1,
    backgroundColor: '#ddd',
    marginVertical: 12,
  },

  billTotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  billTotalLabel: {
    fontSize: 18,
    fontWeight: '700',
  },

  billTotalPrice: {
    fontSize: 20,
    fontWeight: '800',
  },
  // coupoon
  rowBox2: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff',
    borderRadius: 12,
    marginVertical: 10,
  },

  appliedBox2: {
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#16A34A',
  },

  rowText2: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
  },

  appliedText2: {
    fontSize: 12,
    color: '#16A34A',
    marginTop: 2,
  },

  applyText2: {
    fontSize: 14,
    fontWeight: '700',
    color: GREEN,
  },

  removeText2: {
    color: '#EF4444',
  },

  /* INPUT ROW */

  rowBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: GRAY,
    padding: SCREEN_WIDTH * 0.035,
    marginHorizontal: SCREEN_WIDTH * 0.04,
    borderRadius: 12,
    marginBottom: 10,
  },

  addressIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },

  rowText: {
    flex: 1,
    marginLeft: SCREEN_WIDTH * 0.03,
    fontWeight: '600',
    fontSize: 15,
  },

  rowTitle: {
    fontWeight: '700',
    marginLeft: SCREEN_WIDTH * 0.03,
    fontSize: 16,
  },

  rowSub: {
    fontSize: 12,
    color: '#777',
    marginLeft: SCREEN_WIDTH * 0.03,
  },

  /* TIP */

  tipBox: {
    backgroundColor: GRAY,
    margin: SCREEN_WIDTH * 0.04,
    padding: SCREEN_WIDTH * 0.035,
    borderRadius: 12,
  },

  tipTitle: {
    fontWeight: '700',
    marginBottom: 6,
    fontSize: 16,
  },

  tipSub: {
    fontSize: 12,
    color: '#666',
    marginBottom: 10,
  },

  tipRow: {
    flexDirection: 'row',
  },

  tipChip: {
    backgroundColor: '#fff',
    padding: 10,
    borderRadius: 10,
    marginRight: 8,
  },

  tipChipActive: {
    backgroundColor: '#27ae60',
  },

  tipText: {
    fontSize: 14,
  },

  tipTextActive: {
    color: '#fff',
    fontWeight: '600',
  },

  tipInput: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 10,
    padding: 10,
  },

  /* PAYMENT */

  paymentContainer: {
    marginTop: 15,
  },

  rowBox1: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    paddingVertical: 14,
    paddingHorizontal: 15,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e5e5e5',
  },
  leftRow: {flex: 1, flexDirection: 'row', alignItems: 'center'},

  rowText1: {
    fontSize: 15,
    marginLeft: 10,
    fontWeight: '500',
  },

  optionBox1: {
    backgroundColor: '#fff',
    borderRadius: 10,
    marginTop: 6,
    borderWidth: 1,
    borderColor: '#e5e5e5',
  },

  optionRow1: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 13,
    paddingHorizontal: 15,
    borderBottomWidth: 0.5,
    borderColor: '#eee',
  },

  optionText1: {
    fontSize: 15,
    marginLeft: 10,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },

  billModalContainer: {
    backgroundColor: '#fff',
    padding: 20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },

  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },

  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
  },

  /* BOTTOM BAR */

  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    padding: 16,
    backgroundColor: '#fff',
  },

  saveLaterBtn: {
    flex: 1,
    borderWidth: 1.5,
    borderColor: GREEN,
    backgroundColor: LIGHT_GREEN,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 5,
    paddingVertical: 10,
  },

  saveLaterText: {
    color: GREEN,
    fontSize: 15,
    fontWeight: '800',
  },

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
    fontSize: 15,
    fontWeight: '800',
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
