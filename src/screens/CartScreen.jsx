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
import {useSafeAreaInsets} from 'react-native-safe-area-context';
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
import {getChargesInfo} from '../redux/chargesSlice';

// Responsive layout helper - Layout fix
const {width: SCREEN_WIDTH, height: SCREEN_HEIGHT} = Dimensions.get('window');

const GREEN = '#16a34a';
const LIGHT_GREEN = '#e7f6ee';
const GRAY = '#f6f6f6';

const CartScreen = ({route}) => {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const insets = useSafeAreaInsets();
  const selectCoupon = useSelector(state => state.coupon.selectedCoupon);
  console.log(selectCoupon, '*************************ccccccccccccccccccccccc');
  /* ================= charges ================= */
  const {chargesInfo, loading} = useSelector(state => state.charges);
  console.log(
    chargesInfo?.data[0]?.min_order_val_handling,
    '>>>>>>>>>>>>>>>>>>>>>>>>>>>>>charges',
  );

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
      (Number(item.discount_amount) || 0) * (Number(item.quantity) || 0) + total,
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
  const from = route?.params?.from;
  console.log(from, '<<<<<<<<<<<<<<<<<<<<<<<<<<<from');

  const {user: profileUser} = useSelector(state => state.profile);

  const customer = useSelector(state => state.Auth?.customer);
  const customerId = customer?.id || customer?.customer_id;
  const {
    addressList,
    loading: addressLoading,
    error: addressError,
    selectedAddress,
  } = useSelector(state => state.address);
  // selectAddress: reduxSelectedAddress,
  /* ================= STATE ================= */
  const [paymentMethod, setPaymentMethod] = useState('Payment Method');
  const [orderInstructions, setOrderInstructions] = useState('');
  const [selectedTip, setSelectedTip] = useState(null);
  const [customTip, setCustomTip] = useState('');
  const [selectedDate, setSelectedDate] = useState(nextSevenDays[0]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [showSlotModal, setShowSlotModal] = useState(false);
  const [customerName, setCustomerName] = useState(profileUser?.customer_name);
  const [customerPhone, setCustomerPhone] = useState(
    profileUser?.customer_mobile_number,
  );

  const slots = useSelector(state => state.slots?.slots);
  const slotLoading = useSelector(state => state.slots?.loading);

  console.log(slots, '>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>slots');
  const couponDiscount = selectCoupon?.discount_amount || 0;
  const deliveryFee = Number(warehouse?.delivery_charges || 40);
  const platformFee = Number(warehouse?.packing_charges || 10);
  const totalGstAmount = cartItems?.reduce(
    (sum, item) => sum + item?.gst_amount * item?.quantity,
    0,
  );
  const overallTotalAmount =
    Number(totalAmount) -
    Number(couponDiscount) +
    Number(deliveryFee) +
    Number(platformFee) +
    Number(totalGstAmount || 0) +
    Number(chargesInfo?.data?.[0]?.surcharge_amount || 0) +
    Number(chargesInfo?.data?.[0]?.donation_charges || 0);

  const grandTotal = overallTotalAmount;

  /* ================= INITIAL LOAD ================= */
  useEffect(() => {
    if (customerId) {
      dispatch(getCustomerAddresses(customerId));
      dispatch(getSavedCart(customerId));
      dispatch(getProfile({customer_id: customerId}));
    }
    dispatch(getChargesInfo());
  }, [dispatch, customerId]);

  useEffect(() => {
    if (selectedDate) {
      dispatch(
        fetchSlotTimings({
          shopId: warehouse?.id,
          slotDate: selectedDate.toISOString().split('T')[0],
        }),
      );
    }
  }, [selectedDate, warehouse?.id]);

  /* ================= HELPERS ================= */
  const getAddressIcon = type => {
    switch (type?.toLowerCase()) {
      case 'home':
        return 'home';
      case 'work':
        return 'briefcase';
      default:
        return 'location';
    }
  };

  const handleAddress = () => {
    navigation.navigate('AddressList');
  };

  const categoryId = useSelector(state => state?.category?.selectedCategory);

  const buildSubOrderArray = cartItems => {
    return cartItems.map(item => ({
      item_id: item.id,
      item_name: item.name,
      item_image: item.image,
      category_id: item.category_id,
      sub_category_id: item.sub_category_id,
      category_name: item.category_name,
      sub_category_name: item.sub_category_name,
      actual_price: item.actual_price,
      selling_price: item.price,
      sub_item_count: item.quantity,
      itemsamount: item.price * item.quantity,
      filterone: item.filter_one,
      item_description: item.item_description,
      savingsamount: item.discount_amount,
      shop_id: warehouse?.id,
      filter_one: item.filter_one,
      item_gst_amount: 0,
      item_gst: 0,
      customer_id: customerId,
      slot_timings: selectedSlot?.slot_timings || '',
      slot_date: selectedDate.toISOString().split('T')[0],
      filter_two: item.filter_two,
      item_size: item.variant,
    }));
  };

  const renderItem = ({item}) => (
    <View style={styles.cartItem}>
      <Image source={{uri: item.image}} style={styles.itemImage} />
      <View style={styles.itemInfo}>
        <Text style={styles.itemName} numberOfLines={1}>
          {item.name}
        </Text>
        <Text style={styles.itemWeight}>{item.weight}</Text>
        <View style={styles.priceRow}>
          <Text style={styles.itemPrice}>₹{item.price}</Text>
          {Number(item.actual_price) > Number(item.price) && (
            <Text style={styles.itemMrp}>₹{item.actual_price}</Text>
          )}
        </View>
      </View>

      <View style={styles.qtyContainer}>
        <TouchableOpacity
          onPress={() => dispatch(decrementQuantity(item))}
          style={styles.qtyBtn}>
          <Ionicons name="remove" size={18} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.qtyText}>{item.quantity}</Text>
        <TouchableOpacity
          onPress={() => dispatch(incrementQuantity(item))}
          style={styles.qtyBtn}>
          <Ionicons name="add" size={18} color="#fff" />
        </TouchableOpacity>
      </View>
    </View>
  );

  console.log(buildSubOrderArray, '>>>>>>>>>>>>>>>>>>>>>>>>>>.suborder');

  /* ================= PLACE ORDER ================= */
  const handlePlaceOrder = async () => {
    const totalGstAmount = cartItems?.reduce(
      (sum, item) => sum + item?.gst_amount * item?.quantity,
      0,
    );
    console.log(totalGstAmount, 'gggggggggst');

    if (cartItems[0]?.prebookingstatus == 1 && !selectedSlot) {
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
      Alert.alert(
        'Login Required',
        "You haven't logged in. Please login to place your order.",
        [
          {text: 'Cancel', style: 'cancel'},
          {text: 'Login', onPress: () => navigation.navigate('Login', {redirectTo: 'CartScreen'})},
        ],
      );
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

    const platformFee =
      Number(totalAmount || 0) <
      Number(chargesInfo?.data?.[0]?.min_order_val_handling || 0)
        ? Number(chargesInfo?.data?.[0]?.handling_charges || 0)
        : 0;

    const surchargeAmount = Number(
      chargesInfo?.data?.[0]?.surcharge_amount || 0,
    );
    const donationFee = Number(chargesInfo?.data?.[0]?.donation_charges || 0);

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
        currency: 'INR',
        key: 'rzp_live_zpQnUA710PO9qo',
        amount: 10000,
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
    const token = "Test"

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
    console.log(cartPayload, '<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<cartPayload');

    const savePayload = {
      customer_id: customerId,
      user_player_id: token,
      shop_id: warehouse?.id,
      item_details: cartPayload,
    };
    console.log(savePayload, '<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<savePayload');

    const res = await dispatch(saveCart(savePayload));
    console.log(res,">>>>>>>RESSS")
    if (saveCart.fulfilled.match(res)) {
      Alert.alert('Success', 'Cart saved successfully');
    } else {
      Alert.alert('Error', 'Failed to save cart');
    }
  };

  if (cartItems?.length === 0) {
    return (
      <View style={[styles.emptyContainer, {paddingTop: Math.max(insets.top, 16)}]}>
        {/* HEADER */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color="#333" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>My Cart</Text>
        </View>
        {/* EMPTY CONTENT */}
        <View style={styles.emptyContent}>
          <Ionicons name="cart-outline" size={80} color="#ccc" />
          <Text style={styles.emptyTitle}>Your cart is empty</Text>
          <Text style={styles.emptySub}>
            Looks like you haven't added anything to your cart yet.
          </Text>
          <TouchableOpacity
            style={styles.browseBtn}
            onPress={() => navigation.navigate('Home')}>
            <Text style={styles.browseText}>Browse Products</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, {paddingTop: Math.max(insets.top, 16)}]}>
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        {/* <Text style={styles.headerTitle}>My Cart</Text> */}
      </View>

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
                      styles.dateBtn,
                      isSelected && styles.dateBtnSelected,
                    ]}>
                    <Text
                      style={[
                        styles.dateDay,
                        isSelected && styles.dateTextSelected,
                      ]}>
                      {date.toLocaleDateString('en-US', {weekday: 'short'})}
                    </Text>
                    <Text
                      style={[
                        styles.dateNum,
                        isSelected && styles.dateTextSelected,
                      ]}>
                      {date.getDate()}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {/* SLOTS */}
            {slotLoading ? (
              <SkeletonLoader type="slots" count={3} />
            ) : (
              <View style={styles.slotsGrid}>
                {slots?.map((slot, index) => {
                  const isSelected = selectedSlot?.id === slot.id;
                  const isAvailable = slot.slot_status === 0;

                  return (
                    <TouchableOpacity
                      key={index}
                      disabled={!isAvailable}
                      onPress={() => setSelectedSlot(slot)}
                      style={[
                        styles.slotBtn,
                        isSelected && styles.slotBtnSelected,
                        !isAvailable && styles.slotDisabled,
                      ]}>
                      <Text
                        style={[
                          styles.slotTime,
                          isSelected && styles.slotTextSelected,
                          !isAvailable && styles.slotTextDisabled,
                        ]}>
                        {slot.slot_timings}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}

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

            {selectCoupon?.coupon_name ? (
              <Text style={styles.removeText}>Remove</Text>
            ) : (
              <Ionicons name="chevron-forward" size={18} color="#999" />
            )}
          </View>
        </TouchableOpacity>
        {/* PAYMENT METHOD */}
        <TouchableOpacity onPress={() => setShowSlotModal(true)}>
          <View style={styles.rowBox}>
            <Ionicons name="card-outline" size={20} color={GREEN} />
            <Text style={styles.rowText}>{paymentMethod}</Text>
            <Ionicons name="chevron-forward" size={18} color="#999" />
          </View>
        </TouchableOpacity>
        {/* BILLING DETAILS */}
        <View style={styles.billCard}>
          <Text style={styles.billTitle}>Bill Details</Text>

          <View style={styles.billRow}>
            <View style={{flexDirection: 'row', alignItems: 'center'}}>
              <Ionicons name="receipt-outline" size={16} color="#666" />
              <Text style={styles.billLabel}>Item Total</Text>
            </View>
            <Text style={styles.billValue}>₹{totalAmount}</Text>
          </View>

          {/* SAVINGS */}

          <View style={styles.billRow}>
            <View style={{flexDirection: 'row', alignItems: 'center'}}>
              <Ionicons name="gift-outline" size={16} color="#16A34A" />
              <Text style={[styles.billLabel, {color: '#16A34A'}]}>
                Total Savings
              </Text>
            </View>
            <Text style={[styles.billValue, {color: '#16A34A'}]}>
              − ₹{SavingAmount}
            </Text>
          </View>

          {couponDiscount > 0 && (
            <View style={styles.billRow}>
              <View style={{flexDirection: 'row', alignItems: 'center'}}>
                <Ionicons name="pricetag-outline" size={16} color="#16A34A" />
                <Text style={[styles.billLabel, {color: '#16A34A'}]}>
                  Coupon Discount
                </Text>
              </View>
              <Text style={[styles.billValue, {color: '#16A34A'}]}>
                − ₹{couponDiscount}
              </Text>
            </View>
          )}

          <View style={styles.billRow}>
            <View style={{flexDirection: 'row', alignItems: 'center'}}>
              <Ionicons name="bicycle-outline" size={16} color="#666" />
              <Text style={styles.billLabel}>Delivery Fee</Text>
            </View>
            <Text style={styles.billValue}>₹{deliveryFee}</Text>
          </View>

          {/* Packaging & GST */}
          <View style={styles.billRow}>
            <View style={{flexDirection: 'row', alignItems: 'center'}}>
              <Ionicons name="cube-outline" size={16} color="#666" />
              <Text style={styles.billLabel}>Packaging Charges</Text>
            </View>
            <Text style={styles.billValue}>₹{platformFee}</Text>
          </View>

          <View style={styles.billRow}>
            <View style={{flexDirection: 'row', alignItems: 'center'}}>
              <Ionicons name="receipt-outline" size={16} color="#666" />
              <Text style={styles.billLabel}>Item Total GST</Text>
            </View>
            <Text style={styles.billValue}>₹{totalGstAmount}</Text>
          </View>

          {chargesInfo?.data?.[0]?.surcharge_amount > 0 && (
            <View style={styles.billRow}>
              <View style={{flexDirection: 'row', alignItems: 'center'}}>
                <Ionicons name="alert-circle-outline" size={16} color="#666" />
                <Text style={styles.billLabel}>Surcharges</Text>
              </View>
              <Text style={styles.billValue}>
                ₹{chargesInfo?.data?.[0]?.surcharge_amount}
              </Text>
            </View>
          )}

          {chargesInfo?.data?.[0]?.donation_charges > 0 && (
            <View style={styles.billRow}>
              <View style={{flexDirection: 'row', alignItems: 'center'}}>
                <Ionicons name="heart-outline" size={16} color="#666" />
                <Text style={styles.billLabel}>Donation Charges</Text>
              </View>
              <Text style={styles.billValue}>
                ₹{chargesInfo?.data?.[0]?.donation_charges}
              </Text>
            </View>
          )}

          <View style={styles.divider} />

          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Grand Total</Text>
            <Text style={styles.totalValue}>₹{overallTotalAmount}</Text>
          </View>
        </View>
        {/* SAVED FOR LATER */}
        <TouchableOpacity style={styles.saveBtn} onPress={handleSaveCart}>
          <Ionicons name="bookmark-outline" size={20} color={GREEN} />
          <Text style={styles.saveText}>Save Cart for Later</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* FOOTER - PLACE ORDER */}
      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 20) }]}>
        <View>
          <Text style={styles.footerTotal}>₹{overallTotalAmount}</Text>
          <TouchableOpacity onPress={() => {}}>
            <Text style={styles.viewBill}>View Detailed Bill</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.placeOrderBtn} onPress={handlePlaceOrder}>
          <Text style={styles.placeOrderText}>Place Order</Text>
          <Ionicons name="chevron-forward" size={20} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* PAYMENT METHOD MODAL */}
      <Modal
        visible={showSlotModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowSlotModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Choose Payment Method</Text>
              <TouchableOpacity onPress={() => setShowSlotModal(false)}>
                <Ionicons name="close" size={24} color="#000" />
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={styles.methodBtn}
              onPress={() => {
                setPaymentMethod('Cash on Delivery');
                setShowSlotModal(false);
              }}>
              <Ionicons name="cash-outline" size={24} color={GREEN} />
              <Text style={styles.methodText}>Cash on Delivery</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.methodBtn}
              onPress={() => {
                setPaymentMethod('Online Payment');
                setShowSlotModal(false);
              }}>
              <Ionicons name="globe-outline" size={24} color={GREEN} />
              <Text style={styles.methodText}>Online Payment</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default CartScreen;

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#F6F6F6'},
  cartItem: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    padding: 12,
    marginHorizontal: 12,
    marginTop: 12,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  itemImage: {width: 60, height: 60, borderRadius: 10},
  itemInfo: {flex: 1, marginLeft: 12},
  itemName: {fontSize: 14, fontWeight: '600', color: '#000'},
  itemWeight: {fontSize: 12, color: '#666', marginTop: 2},
  priceRow: {flexDirection: 'row', alignItems: 'center', marginTop: 4},
  itemPrice: {fontSize: 14, fontWeight: '700', color: '#000'},
  itemMrp: {
    fontSize: 12,
    color: '#999',
    textDecorationLine: 'line-through',
    marginLeft: 6,
  },
  qtyContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: GREEN,
    borderRadius: 20,
    padding: 4,
  },
  qtyBtn: {padding: 4},
  qtyText: {
    color: '#fff',
    fontWeight: '700',
    paddingHorizontal: 8,
    minWidth: 24,
    textAlign: 'center',
  },
  addMore: {
    backgroundColor: '#fff',
    padding: 12,
    marginHorizontal: 12,
    marginTop: 12,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderStyle: 'dashed',
  },
  addMoreText: {color: GREEN, fontWeight: '600'},
  rowBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 16,
    marginHorizontal: 12,
    marginTop: 12,
    borderRadius: 16,
  },
  rowText: {flex: 1, marginLeft: 12, fontSize: 14, color: '#000'},
  inputField: {flex: 1, marginLeft: 12, fontSize: 14, color: '#000', padding: 0},
  addressIconBox: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowTitle: {fontSize: 14, fontWeight: '700', color: '#000', marginLeft: 12},
  rowSub: {fontSize: 12, color: '#666', marginLeft: 12, marginTop: 2},
  billCard: {
    backgroundColor: '#fff',
    padding: 16,
    marginHorizontal: 12,
    marginTop: 12,
    borderRadius: 16,
  },
  billTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#000',
    marginBottom: 16,
  },
  billRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  billLabel: {fontSize: 14, color: '#666', marginLeft: 8},
  billValue: {fontSize: 14, fontWeight: '600', color: '#000'},
  divider: {height: 1, backgroundColor: '#eee', marginVertical: 12},
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalLabel: {fontSize: 16, fontWeight: '800', color: '#000'},
  totalValue: {fontSize: 18, fontWeight: '900', color: '#000'},
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  saveText: {color: GREEN, fontWeight: '600', marginLeft: 8},
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  footerTotal: {fontSize: 20, fontWeight: '900', color: '#000'},
  viewBill: {fontSize: 12, color: GREEN, fontWeight: '600', marginTop: 2},
  placeOrderBtn: {
    backgroundColor: GREEN,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  placeOrderText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    marginRight: 8,
  },
  emptyContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },
  emptyContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  backBtn: {
    // position: 'absolute',
    left: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f5f5f5',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  emptyTitle: {fontSize: 20, fontWeight: '700', marginTop: 20, color: '#000'},
  emptySub: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
  },
  browseBtn: {
    backgroundColor: GREEN,
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 30,
    marginTop: 24,
  },
  browseText: {color: '#fff', fontWeight: '700', fontSize: 16},
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 40,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {fontSize: 18, fontWeight: '700', color: '#000'},
  methodBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#F9FAFB',
    borderRadius: 16,
    marginBottom: 12,
  },
  methodText: {fontSize: 16, fontWeight: '600', color: '#000', marginLeft: 12},
  appliedBox2: {
    backgroundColor: '#F0FDF4',
    borderColor: '#BBF7D0',
    borderWidth: 1,
  },
  appliedText2: {
    fontSize: 11,
    color: '#16A34A',
    marginTop: 2,
    fontWeight: '500',
  },
  removeText: {
    fontSize: 12,
    color: '#DC2626',
    fontWeight: '600',
  },
  slotContainer: {
    backgroundColor: '#fff',
    padding: 16,
    marginHorizontal: 12,
    marginTop: 12,
    borderRadius: 16,
  },
  slotHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  slotTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#000',
    marginLeft: 8,
  },
  dateBtn: {
    width: 60,
    height: 70,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  dateBtnSelected: {
    backgroundColor: GREEN,
    borderColor: GREEN,
  },
  dateDay: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  dateNum: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000',
  },
  dateTextSelected: {
    color: '#fff',
  },
  slotsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  slotBtn: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    minWidth: '30%',
    alignItems: 'center',
  },
  slotBtnSelected: {
    backgroundColor: GREEN,
    borderColor: GREEN,
  },
  slotDisabled: {
    opacity: 0.5,
    backgroundColor: '#eee',
  },
  slotTime: {
    fontSize: 12,
    color: '#000',
    fontWeight: '500',
  },
  slotTextSelected: {
    color: '#fff',
  },
  slotTextDisabled: {
    color: '#999',
  },
  slotNote: {
    fontSize: 11,
    color: '#666',
    marginTop: 15,
    fontStyle: 'italic',
  },
});
