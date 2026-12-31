import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Dimensions,
  Platform,
  Modal,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {useDispatch, useSelector} from 'react-redux';
import OptimizedImage from '../components/OptimizedImage';
import {Calendar} from 'react-native-calendars';
import {
  incrementQuantity,
  decrementQuantity,
  removeFromCart,
  selectCartItems,
  selectCartTotalItems,
  selectCartTotalAmount,
  clearCart,
  isPrebookableCartItem,
} from '../redux/CartSlice';
import {useNavigation} from '@react-navigation/native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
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
import {fetchPrebookingItems} from '../redux/prebookingSlice';
import {syncCartWithCatalogue} from '../redux/cartSync';
import useProductStatus from '../hooks/useProductStatus';
import {SoldOutBadge} from '../components/SoldOutBadge';
import {AppAlert} from '../components/AppAlert';
import useRemoveFromCart from '../hooks/useRemoveFromCart';

// Responsive layout helper - Layout fix
const {width: SCREEN_WIDTH, height: SCREEN_HEIGHT} = Dimensions.get('window');

const GREEN = '#16a34a';
const LIGHT_GREEN = '#e7f6ee';
const GRAY = '#f6f6f6';

// Values are sent to the API as payment_type, so keep them unchanged
const PAYMENT_OPTIONS = [
  {
    value: 'Cash on Delivery',
    icon: 'cash-outline',
    subtitle: 'Pay when your order is delivered',
  },
  {
    value: 'Online Payment',
    icon: 'card-outline',
    subtitle: 'Pay securely now with UPI, card or net banking',
  },
];

const CartScreen = ({route}) => {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const dispatch = useDispatch();
  const {handleDecrementQuantity} = useRemoveFromCart();
  const selectCoupon = useSelector(state => state.coupon.selectedCoupon);
  /* ================= charges ================= */
  const {chargesInfo, chargesData, loading} = useSelector(state => state.charges);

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

  const nextSevenDays = useMemo(() => {
    const today = new Date();
    const days = [];
    for (let i = 1; i <= 7; i++) {
      days.push(
        new Date(today.getFullYear(), today.getMonth(), today.getDate() + i),
      );
    }
    return days;
  }, []);

  /* ================= CART ================= */
  const cartItems = useSelector(selectCartItems);
  const {isSoldOut, isUnavailable} = useProductStatus();
  const totalItems = useSelector(selectCartTotalItems);
  const totalAmount = useSelector(selectCartTotalAmount);

  const SavingAmount = useMemo(
    () =>
      cartItems.reduce(
        (total, item) =>
          parseInt(item.discount_amount) * parseInt(item.quantity) + total,
        0,
      ),
    [cartItems],
  );
  /* ================= WAREHOUSE ================= */
  const warehouses = useSelector(state => state?.warehouse?.warehouses || []);
  const warehouse = warehouses[0] || {};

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

  const platformFee = platformFeeActive ? Number(getChargeValue('platform_fee')) || 0 : 0;
  const surchargeAmount = Number(getChargeValue('surcharge_amount')) || 0;
  const donationFee = Number(getChargeValue('donation_charges')) || 0;

  // ================= GST + totals (memoized) =================
  const {totalGstAmount, totalAcutalAmount} = useMemo(() => {
    let gst = 0;
    let actual = 0;
    cartItems.forEach(item => {
      gst += Number(item?.gst_amount || 0) * Number(item?.quantity || 0);
      actual += Number(item?.actual_price || 0) * Number(item?.quantity || 0);
    });
    return {totalGstAmount: gst, totalAcutalAmount: actual};
  }, [cartItems]);

  const grandTotal = useMemo(
    () =>
      Number(totalAmount || 0) +
      Number(deliveryFee || 0) +
      Number(tipAmount || 0),
    [totalAmount, deliveryFee, tipAmount],
  );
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

  /* ================= CUSTOMER INFO ================= */
  const [customerName, setCustomerName] = useState(
    selectedAddress?.customer_name || '',
  );
  const [customerPhone, setCustomerPhone] = useState(
    selectedAddress?.customer_mobile_number || '',
  );
  const profileUser = useSelector(state => state.profile?.user);
  
  // Debug: Log profile user data
  useEffect(() => {
    console.log('[CartScreen] profileUser:', profileUser);
    console.log('[CartScreen] profileUser.customer_mobile_number:', profileUser?.customer_mobile_number);
  }, [profileUser]);

  // Update customer info when address or customer changes
  useEffect(() => {
    console.log('[CartScreen] selectedAddress:', selectedAddress);
    console.log('[CartScreen] selectedAddress.customer_mobile_number:', selectedAddress?.customer_mobile_number);
    
    if (selectedAddress?.customer_name && !customerName) {
      setCustomerName(selectedAddress.customer_name);
    }
    if (selectedAddress?.customer_mobile_number && !customerPhone) {
      console.log('[CartScreen] Setting customerPhone from address:', selectedAddress.customer_mobile_number);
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
    let stale = false;
    setAreaServiceable(null);
    dispatch(fetchWarehouseDetails({latitude, longitude})).then(result => {
      // Only a completed lookup says anything; a network error stays unknown.
      if (!stale && fetchWarehouseDetails.fulfilled.match(result)) {
        setAreaServiceable(!!result.payload?.[0]?.id);
      }
    });
    return () => {
      stale = true;
    };
  }, [selectedAddress?.customer_latitude, selectedAddress?.customer_longitude, dispatch]);

  /* ================= ORDER ================= */
  const {
    success,
    orderDetails,
    loading: orderLoading,
    error: orderError,
  } = useSelector(state => state.order);

  // coupons calculation
  const couponPercent = useMemo(
    () =>
      selectCoupon ? (grandTotal * selectCoupon.coupon_percentage) / 100 : 0,
    [selectCoupon, grandTotal],
  );

  const couponDiscount = useMemo(
    () =>
      selectCoupon
        ? Math.min(couponPercent, selectCoupon?.coupon_upto_price)
        : 0,
    [selectCoupon, couponPercent],
  );

  /* ================= SLOT TIMINGS ================= */

  const deliverySlots = useSelector(state => state?.slots?.slots);

  const [selectedSlot, setSelectedSlot] = useState(null);
  const [selectedDate, setSelectedDate] = useState(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow;
  });

  const [paymentMethod, setPaymentMethod] = useState('Payment Method');

  /* ================= PRE-BOOKING / INSTANT ================= */
  // Carts with pre-booking items can be delivered on a chosen date (pre-book)
  // or like a normal order (instant).
  // Covers both kinds of pre-bookable product: the getprebookingitems
  // catalogue, and products tagged prebookingstatus = 1. Only the first was
  // detected before, so tagged items never showed the Delivery Type choice.
  const hasPrebookingItems = cartItems.some(isPrebookableCartItem);
  // Nothing is pre-selected: a Pre-Book default left customers who wanted
  // instant delivery stuck on the slot picker.
  const [bookingMode, setBookingMode] = useState(null); // null | 'prebook' | 'instant'
  const isPrebookOrder = hasPrebookingItems && bookingMode === 'prebook';
  // Existing slot flow for bulk carts (prebookingstatus == 0) is unchanged;
  // for pre-booking carts slots only show in Pre-Book mode, never for Instant.
  const showDeliverySlots = hasPrebookingItems
    ? isPrebookOrder
    : cartItems[0]?.prebookingstatus == 0;

  // Refresh pre-booking stock when the cart opens: sold-out items are removed
  useEffect(() => {
    if (hasPrebookingItems) {
      dispatch(fetchPrebookingItems());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const isPaymentSelected = PAYMENT_OPTIONS.some(o => o.value === paymentMethod);

  // The inline payment section sits below the bill, so users kept missing it.
  // Tapping Place Order without a method now opens the options as a bottom
  // sheet right where the user is looking, instead of an alert telling them to
  // go find something off-screen.
  const [paymentSheetVisible, setPaymentSheetVisible] = useState(false);
  // Set when a method is picked inside the sheet, so the order continues on
  // the next render - once the new method is actually committed to state.
  const [continueAfterPayment, setContinueAfterPayment] = useState(false);

  const selectPayment = method => {
    setPaymentMethod(method);
  };


  // Continue the order once the method picked in the sheet has landed in
  // state. Doing it here (instead of from the sheet's onPress) means we always
  // run the current handler, never a closure captured before the update.
  useEffect(() => {
    if (!continueAfterPayment) {
      return;
    }
    if (!isPaymentSelected) {
      return;
    }
    setContinueAfterPayment(false);
    // Let the sheet finish closing before any further modal/alert appears.
    const timer = setTimeout(() => handlePlaceOrder(paymentMethod), 350);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [continueAfterPayment, isPaymentSelected, paymentMethod]);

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
      AppAlert.alert(
        "Couldn't Place Order",
        errorMessage,
        [
          {
            text: 'OK',
            onPress: () => dispatch(resetOrderState()),
          },
        ],
        {type: 'error'},
      );
    }
  }, [orderError, orderLoading, dispatch]);

  /* ================= SERVICEABILITY ================= */
  const [notServiceableVisible, setNotServiceableVisible] = useState(false);
  // null = unknown (not checked yet / lookup failed), false = no warehouse here
  const [areaServiceable, setAreaServiceable] = useState(null);
  const [checkingServiceability, setCheckingServiceability] = useState(false);
  const [validatingCart, setValidatingCart] = useState(false);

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

  const overallTotalAmount = useMemo(
    () =>
      Number(totalAmount || 0) -
      Number(couponDiscount || 0) +
      Number(deliveryFee || 0) +
      Number(tipAmount || 0) +
      Number(platformFee || 0) +
      Number(surchargeAmount || 0) +
      Number(donationFee || 0) +
      Number(totalGstAmount || 0),
    [totalAmount, couponDiscount, deliveryFee, tipAmount, platformFee, surchargeAmount, donationFee, totalGstAmount],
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

  /* ================= PLACE ORDER ================= */
  const handlePlaceOrder = async methodOverride => {
    // The sheet passes the method it just picked, because the state update
    // hasn't landed yet when we continue placing the order.
    const method =
      typeof methodOverride === 'string' ? methodOverride : paymentMethod;

    // Both checks run before any network work: the FCM token and warehouse
    // lookups below are async and can reject, which would leave the tap doing
    // nothing at all. Address first - it's the more fundamental of the two.
    if (!selectedAddress) {
      AppAlert.alert(
        'Delivery Address Needed',
        'Please choose where you want your order delivered.',
        [
          {text: 'Cancel', style: 'cancel'},
          {text: 'Choose Address', onPress: handleAddress},
        ],
        {type: 'warning'},
      );
      return;
    }

    if (hasPrebookingItems && !bookingMode) {
      AppAlert.alert(
        'Choose Delivery Type',
        'Do you want Instant delivery, or Pre-Book for a later date and slot?',
        [
          {text: 'Instant', onPress: () => setBookingMode('instant')},
          {text: 'Pre-Book', onPress: () => setBookingMode('prebook')},
        ],
        {type: 'warning'},
      );
      return;
    }

    if (method === 'Payment Method') {
      setPaymentSheetVisible(true);
      return;
    }

    const totalGstAmount = cartItems?.reduce(
      (sum, item) => sum + item?.gst_amount * item?.quantity,
      0,
    );

    // Serviceability comes first, before the slot check: an address with no
    // warehouse has no delivery slots either, so checking slots first trapped
    // the user on "Choose a Delivery Slot" with nothing to choose.
    // Re-check the warehouse for the selected address right
    // now (not the possibly stale store value). The API returns an empty list
    // when no warehouse serves that location.
    let orderWarehouse = warehouse;
    const addressLat = Number(selectedAddress?.customer_latitude);
    const addressLng = Number(selectedAddress?.customer_longitude);
    if (addressLat && addressLng) {
      setCheckingServiceability(true);
      const warehouseResult = await dispatch(
        fetchWarehouseDetails({latitude: addressLat, longitude: addressLng}),
      );
      setCheckingServiceability(false);

      if (fetchWarehouseDetails.rejected.match(warehouseResult)) {
        AppAlert.alert(
          "Couldn't Check Delivery Area",
          "We couldn't confirm delivery to this address right now. Please check your internet connection and try again.",
          undefined,
          {type: 'error'},
        );
        return;
      }
      orderWarehouse = warehouseResult.payload?.[0];
    }

    if (!orderWarehouse?.id) {
      setNotServiceableVisible(true);
      return;
    }

    if (showDeliverySlots && !selectedSlot) {
      AppAlert.alert(
        'Choose a Delivery Slot',
        'Please pick a delivery date and time slot for your pre-booking order.',
        undefined,
        {type: 'warning'},
      );
      return;
    }
    // Cart lines are a persisted snapshot from when the item was added, so
    // check them against the live catalogue now, at the moment of ordering.
    // If anything was repriced or removed the totals on screen are wrong, so
    // stop here (the sync already told the user what changed) and let them
    // review the updated cart instead of ordering at the old figures.
    setValidatingCart(true);
    let syncResult;
    try {
      syncResult = await dispatch(syncCartWithCatalogue());
    } finally {
      setValidatingCart(false);
    }
    if (
      syncResult?.payload?.removed?.length ||
      syncResult?.payload?.repriced
    ) {
      return;
    }

    const tipAmount =
      selectedTip === 'Other'
        ? Number(customTip || 0)
        : Number(selectedTip || 0);
    const token = await fetchFCMToken();
    // Validation
    if (cartItems?.length === 0) {
      AppAlert.alert(
        'Your Cart Is Empty',
        'Add some items to your cart before placing an order.',
        undefined,
        {type: 'info'},
      );
      return;
    }

    if (!customerId) {
      AppAlert.alert(
        'Login Required',
        'Please log in to place your order.',
        undefined,
        {type: 'warning'},
      );
      return;
    }

    if (!selectedAddress?.full_address) {
      AppAlert.alert(
        'Incomplete Address',
        'The selected address is missing some details. Please choose another address or add a new one.',
        [
          {text: 'Cancel', style: 'cancel'},
          {text: 'Choose Address', onPress: handleAddress},
        ],
        {type: 'warning'},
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
      AppAlert.alert(
        'Name Required',
        'Please enter the name for this order.',
        undefined,
        {type: 'warning'},
      );
      return;
    }

    if (!customerPhone.trim()) {
      AppAlert.alert(
        'Phone Number Required',
        'Please enter a phone number so our delivery partner can reach you.',
        undefined,
        {type: 'warning'},
      );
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

      shop_id: orderWarehouse?.id,

      location_id: selectedAddress?.location_id || orderWarehouse?.location_id,

      customer_id: customerId,
      customer_name: customerName?.trim(),
      customer_mobile_number: customerPhone?.trim(),

      category_id: categoryId,

      deliveryType: selectedAddress?.address_type,
      payment_type: method,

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
      packing_charges: orderWarehouse?.packing_charges || 10,
      surcharges: surchargeAmount || 0,
      donation_charges: donationFee || 0,
      tip_amount: tipAmount,
      platform_fee: platformFee,

      item_count: totalItems,

      order_instructions: orderInstructions || 'Leave at door',

      delivery_address: selectedAddress?.full_address || '',

      order_latitude: String(
        selectedAddress?.customer_latitude || orderWarehouse?.latitude || '0',
      ),

      order_longitude: String(
        selectedAddress?.customer_longitude || orderWarehouse?.longitude || '0',
      ),

      order_distance: orderWarehouse?.distance_km || 5.5,

      order_image: orderWarehouse?.image || '',

      item_total_gst_fee: totalGstAmount || 0,
      packing_gst_fee: orderWarehouse?.packing_gst_fee || 0,

      slot_timings: selectedSlot?.slot_timings || '',
      slot_date: selectedDate?.toISOString().split('T')[0],

      // order_type: 1 = instant order, 0 = pre-booking or bulk order
      order_type: hasPrebookingItems
        ? isPrebookOrder
          ? 0
          : 1
        : cartItems[0]?.prebookingstatus == 0
        ? 0
        : 1,
      // prebookingstatus: 1 = pre-booking order, 0 = otherwise
      ...(hasPrebookingItems && {prebookingstatus: isPrebookOrder ? 1 : 0}),
      order_ind: Platform.OS == 'android' ? 0 : 1,

      sub_order_array: buildSubOrderArray(cartItems),
    };

    const res = await dispatch(placeOrder(payload));

    if (method === 'Cash on Delivery' && res.payload?.status == 200) {
      dispatch(clearCart());
      navigation.replace('orderPlaced', {res});
      dispatch(removeCoupon());
      return;
    }

    if (method === 'Online Payment' && res.payload?.status == 200) {
      const options = {
        description: 'LenSun',
        image:
          '',
        currency: res?.payload?.paymentinfo?.orderId?.currency || 'INR',
        key: res?.payload?.paymentinfo?.payment_key_id,
        amount: res?.payload?.paymentinfo?.orderId?.amount,
        order_id: res?.payload?.paymentinfo?.orderId?.id,
        name: 'LenSun',
        prefill: {
          email: profileUser?.customer_email || '',
          contact: customerPhone || profileUser?.customer_mobile_number || '',
          name: customerName || profileUser?.customer_name || '',
        },
        theme: {color: '#FFA500'},
      };

      console.log('[CartScreen] Razorpay options being sent:');
      console.log('[CartScreen] - customerPhone:', customerPhone);
      console.log('[CartScreen] - profileUser.customer_mobile_number:', profileUser?.customer_mobile_number);
      console.log('[CartScreen] - final contact value:', options.prefill.contact);
      console.log('[CartScreen] - customerName:', customerName);
      console.log('[CartScreen] - final name value:', options.prefill.name);

      RazorpayCheckout.open(options)
        .then(async data => {
          const payload = {
            payment_id: data?.razorpay_payment_id,
            razorpay_order_id: res?.payload?.paymentinfo?.orderId?.id,
            id: res?.payload?.id,
          };
          const paymentResult = await dispatch(updatePaymentDetails(payload));
          if (updatePaymentDetails.fulfilled.match(paymentResult)) {
            dispatch(clearCart());
            navigation.replace('orderPlaced', {res});
          } else {
            AppAlert.alert(
              'Payment Received, Order Not Confirmed',
              "Your payment went through, but we couldn't confirm your order. Please contact support before paying again.",
              undefined,
              {type: 'warning'},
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
          AppAlert.alert(
            'Payment Not Completed',
            'Your payment was not completed. Please try again or choose Cash on Delivery.',
            undefined,
            {type: 'error'},
          );
        });
    }
  };

  const handleSaveCart = async () => {
    const token = await fetchFCMToken();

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

    const response = await dispatch(saveCart(cartPayload));
    if (response?.payload?.status == 200) {
      AppAlert.alert(
        'Saved for Later',
        'Your cart items have been saved. You can find them anytime in Saved Lists.',
        [{text: 'OK'}],
        {type: 'success'},
      );

      ///clear cart
      dispatch(clearCart());
      // navigation
      // alert
    }
    // console.log(response,"----------------------------rrrrrrrrrrr")
  };

  const renderItem = useCallback(
    ({item}) => (
      <TouchableOpacity
        style={styles.card}
        activeOpacity={0.85}
        onPress={() =>
          navigation.navigate('productDetails', {
            UniqueCode: item.unique_code,
            itemId: item.id,
            categoryId: item.category_id,
            subCategoryId: item.sub_category_id,
            soldOut: isSoldOut(item),
          })
        }>
        {/* Status is shown here so it is visible before Place Order, which
            removes these lines when it re-checks the catalogue. */}
        <View style={styles.imageBox}>
          <OptimizedImage
            uri={item.image}
            fallback={require('../assets/mapplaceholder.png')}
            style={styles.image}
          />
          {isUnavailable(item) ? (
            <SoldOutBadge compact label="UNAVAILABLE" />
          ) : isSoldOut(item) ? (
            <SoldOutBadge compact />
          ) : null}
        </View>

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
                  <Text style={styles.mrp}>₹{Number(item.actual_price).toFixed(2)}</Text>
                )}
              <Text style={styles.price}>₹{Number(item.price).toFixed(2)}</Text>
            </View>

            <View style={styles.qtyBox}>
              <TouchableOpacity
                onPress={event => {
                  event.stopPropagation();
                  handleDecrementQuantity(item);
                }}
                style={styles.qtyBtnTouchable}>
                <Text style={styles.qtyBtn}>−</Text>
              </TouchableOpacity>
              <Text style={styles.qty}>{item.quantity}</Text>
              <TouchableOpacity
                onPress={event => {
                  event.stopPropagation();
                  dispatch(incrementQuantity(item));
                }}
                style={styles.qtyBtnTouchable}>
                <Text style={styles.qtyBtn}>+</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [cartItems, isSoldOut, isUnavailable, navigation],
  );

  // Screen header. The navigator applies the status-bar inset to every screen,
  // so this only needs its own spacing.
  const header = (
    <View style={[styles.screenHeader, {paddingTop: insets.top}]}>
      <TouchableOpacity
        onPress={() => navigation.goBack()}
        style={styles.screenHeaderBack}
        hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
        <Ionicons name="arrow-back" size={22} color="#111" />
      </TouchableOpacity>
      <View style={styles.screenHeaderTitleBox}>
        <Text style={styles.screenHeaderTitle}>My Cart</Text>
        {totalItems > 0 && (
          <Text style={styles.screenHeaderSubtitle}>
            {totalItems} {totalItems === 1 ? 'item' : 'items'}
          </Text>
        )}
      </View>
      <View style={styles.screenHeaderSpacer} />
    </View>
  );

  if (
    customerId &&
    addressLoading &&
    (!addressList || addressList.length === 0)
  ) {
    return (
      <View style={styles.container}>
        {header}
        <SkeletonLoader type="cart" count={3} />
      </View>
    );
  }

  if (cartItems.length === 0) {
    return (
      <View style={styles.container}>
        {header}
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
      {header}
      <ScrollView contentContainerStyle={{paddingBottom: SCREEN_HEIGHT * 0.15}}>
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
        {/* DELIVERY TYPE: only for carts with pre-booking items */}
        {hasPrebookingItems && (
          <View style={styles.bookingModeContainer}>
            <Text style={styles.bookingModeHeading}>Delivery Type</Text>
            <View style={styles.bookingModeRow}>
              {[
                {
                  mode: 'instant',
                  icon: 'flash-outline',
                  title: 'Instant',
                  subtitle: 'Deliver as soon as possible',
                },
                {
                  mode: 'prebook',
                  icon: 'calendar-outline',
                  title: 'Pre-Book',
                  subtitle: 'Pick a delivery date & slot',
                },
              ].map(option => {
                const selected = bookingMode === option.mode;
                return (
                  <TouchableOpacity
                    key={option.mode}
                    activeOpacity={0.85}
                    onPress={() => {
                      setBookingMode(option.mode);
                      if (option.mode === 'instant') setSelectedSlot(null);
                    }}
                    style={[
                      styles.bookingModeOption,
                      selected && styles.bookingModeOptionSelected,
                    ]}>
                    <View style={styles.bookingModeTop}>
                      <Ionicons
                        name={option.icon}
                        size={18}
                        color={selected ? GREEN : '#666'}
                      />
                      <Text
                        style={[
                          styles.bookingModeTitle,
                          selected && styles.bookingModeTitleSelected,
                        ]}>
                        {option.title}
                      </Text>
                      <Ionicons
                        name={selected ? 'radio-button-on' : 'radio-button-off'}
                        size={18}
                        color={selected ? GREEN : '#B5B5B5'}
                        style={styles.bookingModeRadio}
                      />
                    </View>
                    <Text style={styles.bookingModeSubtitle}>
                      {option.subtitle}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}
        {/* DELIVERY SLOT TIMINGS */}
        {showDeliverySlots && (
          <View style={styles.slotContainer}>
            <View style={styles.slotHeader}>
              <Ionicons name="time-outline" size={20} color={GREEN} />
              <Text style={styles.slotTitle}>Select Delivery Slot</Text>
            </View>

            {areaServiceable === false && (
              <View style={styles.slotNotServed}>
                <Ionicons name="location-outline" size={20} color="#B45309" />
                <View style={styles.slotNotServedText}>
                  <Text style={styles.slotNotServedTitle}>
                    We're not serving this location yet
                  </Text>
                  <Text style={styles.slotNotServedBody}>
                    Delivery slots aren't available for the selected address.
                    Choose an address inside our delivery area to book a slot.
                  </Text>
                  <TouchableOpacity onPress={handleAddress}>
                    <Text style={styles.slotNotServedLink}>
                      Choose another address
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {/* 7 DAYS ONLY */}
            {areaServiceable !== false && (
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
            )}

            {/* COMMON SLOT TIMINGS */}
            {areaServiceable !== false && (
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
            )}

            <Text style={styles.slotNote}>
              {isPrebookOrder
                ? 'Your pre-booking will be delivered on the date and slot you choose'
                : 'Please book bulk orders 1 day in advance'}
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
                  location_id:
                    warehouse?.location_id || selectedAddress?.location_id,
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
              {baseDeliveryFee > 0 ? `₹${Number(baseDeliveryFee).toFixed(2)}` : 'FREE'}
            </Text>
          </View>

          {extraDistanceCharge > 0 && (
            <View style={styles.billRow}>
              <Text style={styles.billLabel}>
                Extra Distance Charge (beyond {minKm} km)
              </Text>
              <Text style={styles.billPrice}>₹{Number(extraDistanceCharge).toFixed(2)}</Text>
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
            <Text style={styles.billPrice}>₹{Number(YourTotal).toFixed(2)}</Text>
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
        {/* PAYMENT METHOD (always visible, so Cash on Delivery is easy to find) */}
        <View style={styles.paymentContainer}>
          <Text style={styles.paymentHeading}>Payment Method</Text>
          {!isPaymentSelected && (
            <Text style={styles.paymentHint}>
              Choose how you'd like to pay for this order
            </Text>
          )}

          {PAYMENT_OPTIONS.map(option => {
            const selected = paymentMethod === option.value;
            return (
              <TouchableOpacity
                key={option.value}
                style={[styles.paymentOption, selected && styles.paymentOptionSelected]}
                activeOpacity={0.8}
                onPress={() => selectPayment(option.value)}>
                <View
                  style={[
                    styles.paymentIconCircle,
                    selected && styles.paymentIconCircleSelected,
                  ]}>
                  <Ionicons
                    name={option.icon}
                    size={20}
                    color={selected ? '#fff' : GREEN}
                  />
                </View>
                <View style={styles.paymentTextBox}>
                  <Text style={styles.paymentTitle}>{option.value}</Text>
                  <Text style={styles.paymentSubtitle}>{option.subtitle}</Text>
                </View>
                <Ionicons
                  name={selected ? 'radio-button-on' : 'radio-button-off'}
                  size={22}
                  color={selected ? GREEN : '#B5B5B5'}
                />
              </TouchableOpacity>
            );
          })}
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
                    <Text>₹{Number(surchargeAmount).toFixed(2)}</Text>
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
                    <Text>₹{Number(tipAmount).toFixed(2)}</Text>
                  </View>
                )}

                {donationFee > 0 && (
                  <View style={styles.billRow}>
                    <Text>Donation</Text>
                    <Text>₹{Number(donationFee).toFixed(2)}</Text>
                  </View>
                )}

                {/* <View style={styles.billDivider} />

                <View style={styles.billRow}>
                  <Text style={{fontWeight: '700'}}>Grand Total</Text>
                  <Text style={{fontWeight: '700'}}>
                    ₹{Number(overallTotalAmount).toFixed(2)}
                  </Text>
                </View> */}
              </View>
            </View>
          </Modal>
        </View>
      </ScrollView>

      {/* COMING SOON (address outside delivery area) MODAL */}
      <Modal
        animationType="fade"
        transparent
        statusBarTranslucent
        visible={notServiceableVisible}
        onRequestClose={() => setNotServiceableVisible(false)}>
        <View style={styles.nsOverlay}>
          <View style={styles.nsCard}>
            <View style={styles.nsIconCircle}>
              <Ionicons name="rocket-outline" size={34} color={GREEN} />
            </View>

            <View style={styles.nsPill}>
              <Text style={styles.nsPillText}>COMING SOON</Text>
            </View>

            <Text style={styles.nsTitle}>We're Coming to Your Area Soon!</Text>
            <Text style={styles.nsMessage}>
              LenSun doesn't deliver to this address yet. We're expanding to new
              areas and hope to bring fresh groceries to your doorstep very
              soon.
            </Text>

            {!!selectedAddress?.full_address && (
              <View style={styles.nsAddressBox}>
                <Ionicons name="location-outline" size={18} color={GREEN} />
                <View style={styles.nsAddressContent}>
                  <Text style={styles.nsAddressLabel}>Selected address</Text>
                  <Text style={styles.nsAddressText} numberOfLines={2}>
                    {selectedAddress.full_address}
                  </Text>
                </View>
              </View>
            )}

            <View style={styles.nsTipRow}>
              <Ionicons name="bulb-outline" size={16} color="#B7791F" />
              <Text style={styles.nsTipText}>
                Ordering for someone else? Choose an address in our delivery
                area to place your order now.
              </Text>
            </View>

            <TouchableOpacity
              style={styles.nsPrimaryBtn}
              activeOpacity={0.85}
              onPress={() => {
                setNotServiceableVisible(false);
                handleAddress();
              }}>
              <Text style={styles.nsPrimaryText}>Choose Another Address</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.nsSecondaryBtn}
              onPress={() => setNotServiceableVisible(false)}>
              <Text style={styles.nsSecondaryText}>Okay, Got It</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* PAYMENT METHOD SHEET - shown when Place Order is tapped without one */}
      <Modal
        animationType="slide"
        transparent
        statusBarTranslucent
        visible={paymentSheetVisible}
        onRequestClose={() => setPaymentSheetVisible(false)}>
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setPaymentSheetVisible(false)}>
          <TouchableOpacity activeOpacity={1} style={styles.paymentSheet}>
            <View style={styles.paymentSheetHandle} />

            <View style={styles.paymentSheetHeader}>
              <Text style={styles.paymentSheetTitle}>
                How would you like to pay?
              </Text>
              <TouchableOpacity
                onPress={() => setPaymentSheetVisible(false)}
                hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
                <Ionicons name="close" size={22} color="#666" />
              </TouchableOpacity>
            </View>

            <Text style={styles.paymentSheetSubtitle}>
              Pick a payment method to place your order
            </Text>

            {PAYMENT_OPTIONS.map(option => (
              <TouchableOpacity
                key={option.value}
                style={styles.paymentOption}
                activeOpacity={0.8}
                onPress={() => {
                  selectPayment(option.value);
                  setPaymentSheetVisible(false);
                  setContinueAfterPayment(true);
                }}>
                <View style={styles.paymentIconCircle}>
                  <Ionicons name={option.icon} size={20} color={GREEN} />
                </View>
                <View style={styles.paymentTextBox}>
                  <Text style={styles.paymentTitle}>{option.value}</Text>
                  <Text style={styles.paymentSubtitle}>
                    {option.subtitle}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color="#B5B5B5" />
              </TouchableOpacity>
            ))}
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>

      {/* PLACE ORDER */}
      <View style={styles.bottomBar}>
        {/* SAVE FOR LATER */}
        <TouchableOpacity onPress={handleSaveCart} style={styles.saveLaterBtn}>
          <Text style={styles.saveLaterText}>Save for later</Text>
        </TouchableOpacity>

        {/* PLACE ORDER */}
        <TouchableOpacity
          onPress={() => handlePlaceOrder()}
          style={styles.placeOrderBtn}
          disabled={orderLoading || checkingServiceability || validatingCart}>
          <View style={styles.totalContainer}>
            <Text style={styles.totalAmount}>
              ₹{Number(overallTotalAmount || 0).toFixed(2)}
            </Text>
            <Text style={styles.totalAmount}>Total</Text>
          </View>

          <View style={styles.placeRow}>
            <Text style={styles.placeOrderText}>
              {checkingServiceability || validatingCart
                ? 'Checking...'
                : orderLoading
                ? 'Placing...'
                : 'Place Order'}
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
  bookingModeContainer: {
    marginHorizontal: 16,
    marginTop: 12,
    padding: 14,
    backgroundColor: GRAY,
    borderRadius: 16,
  },
  bookingModeHeading: {
    fontSize: 16,
    fontWeight: '700',
    color: '#222',
    marginBottom: 10,
  },
  bookingModeRow: {
    flexDirection: 'row',
    gap: 10,
  },
  bookingModeOption: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#EAEAEA',
    padding: 10,
  },
  bookingModeOptionSelected: {
    borderColor: GREEN,
    backgroundColor: LIGHT_GREEN,
  },
  bookingModeTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  bookingModeTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#333',
    marginLeft: 6,
  },
  bookingModeTitleSelected: {
    color: GREEN,
  },
  bookingModeRadio: {
    marginLeft: 'auto',
  },
  bookingModeSubtitle: {
    fontSize: 11,
    color: '#777',
    marginTop: 4,
  },

  screenHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingBottom: 10,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  screenHeaderBack: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  screenHeaderTitleBox: {
    flex: 1,
    alignItems: 'center',
  },
  screenHeaderTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111',
  },
  screenHeaderSubtitle: {
    fontSize: 12,
    color: '#777',
    marginTop: 1,
  },
  screenHeaderSpacer: {
    width: 40,
  },

  nsOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  nsCard: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: '#fff',
    borderRadius: 22,
    paddingHorizontal: 20,
    paddingTop: 26,
    paddingBottom: 10,
    alignItems: 'center',
  },
  nsIconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: LIGHT_GREEN,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nsPill: {
    backgroundColor: '#FFF4D6',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 3,
    marginTop: 12,
  },
  nsPillText: {
    color: '#B7791F',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
  },
  nsTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: '#1F1F1F',
    marginTop: 10,
    textAlign: 'center',
  },
  nsMessage: {
    fontSize: 14,
    lineHeight: 20,
    color: '#5F5F5F',
    textAlign: 'center',
    marginTop: 8,
  },
  nsAddressBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    alignSelf: 'stretch',
    backgroundColor: GRAY,
    borderRadius: 12,
    padding: 12,
    marginTop: 16,
  },
  nsAddressContent: {
    flex: 1,
    marginLeft: 8,
  },
  nsAddressLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#888',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  nsAddressText: {
    fontSize: 13,
    lineHeight: 18,
    color: '#333',
    marginTop: 2,
  },
  nsTipRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    alignSelf: 'stretch',
    backgroundColor: '#FFFAEB',
    borderRadius: 12,
    padding: 10,
    marginTop: 10,
  },
  nsTipText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 17,
    color: '#7A5A12',
    marginLeft: 8,
  },
  nsPrimaryBtn: {
    alignSelf: 'stretch',
    backgroundColor: GREEN,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 18,
  },
  nsPrimaryText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
  },
  nsSecondaryBtn: {
    alignSelf: 'stretch',
    paddingVertical: 12,
    alignItems: 'center',
  },
  nsSecondaryText: {
    color: '#555',
    fontSize: 14,
    fontWeight: '600',
  },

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

  slotNotServed: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: '#FFF7E6',
    borderWidth: 1,
    borderColor: '#F5D9A6',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  slotNotServedText: {
    flex: 1,
  },
  slotNotServedTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#92400E',
  },
  slotNotServedBody: {
    fontSize: 12,
    color: '#7C5A1F',
    marginTop: 3,
    lineHeight: 17,
  },
  slotNotServedLink: {
    fontSize: 13,
    fontWeight: '700',
    color: GREEN,
    marginTop: 8,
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
  imageBox: {
    width: SCREEN_WIDTH * 0.18,
    height: SCREEN_WIDTH * 0.18,
    borderRadius: 12,
    overflow: 'hidden',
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
    marginHorizontal: 16,
    padding: 14,
    backgroundColor: GRAY,
    borderRadius: 16,
  },

  paymentHeading: {
    fontSize: 17,
    fontWeight: '700',
    color: '#222',
  },

  paymentSheet: {
    marginTop: 'auto',
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 28,
  },

  paymentSheetHandle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#DDD',
    marginBottom: 12,
  },

  paymentSheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  paymentSheetTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#222',
  },

  paymentSheetSubtitle: {
    fontSize: 13,
    color: '#888',
    marginTop: 4,
  },

  paymentHint: {
    fontSize: 12,
    color: '#888',
    marginTop: 2,
  },

  paymentOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#EAEAEA',
    paddingVertical: 12,
    paddingHorizontal: 12,
    marginTop: 10,
  },

  paymentOptionSelected: {
    borderColor: GREEN,
    backgroundColor: LIGHT_GREEN,
  },

  paymentIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: LIGHT_GREEN,
    alignItems: 'center',
    justifyContent: 'center',
  },

  paymentIconCircleSelected: {
    backgroundColor: GREEN,
  },

  paymentTextBox: {
    flex: 1,
    marginHorizontal: 12,
  },

  paymentTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#222',
  },

  paymentSubtitle: {
    fontSize: 12,
    color: '#777',
    marginTop: 2,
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
