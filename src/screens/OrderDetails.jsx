import {useNavigation} from '@react-navigation/native';
import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Image,
  Alert,
  TextInput,
  Animated,
  Linking,
} from 'react-native';

import Icon from 'react-native-vector-icons/Ionicons';
import {useDispatch, useSelector} from 'react-redux';

import {fetchOrderDetails} from '../redux/orderDetailsSlice';
import SkeletonLoader from '../components/SkeletonLoader';
import {
  submitProductRating,
  resetProductRating,
} from '../redux/productRatingSlice';
import {submitOrderRating, resetOrderRating} from '../redux/orderRatingSlice';

import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import {cancelOrder} from '../redux/orderSlice';

const GREEN = '#008314';

const OrderDetails = ({route}) => {
  const navigation = useNavigation();
  const dispatch = useDispatch();

  const UniqueId = route?.params?.Uniqueid;
  const orderId = route?.params?.orderId;

  const ORDERS = useSelector(state => state?.orderList?.orders) || [];
  const orderData = ORDERS?.find(item => item?.id == UniqueId) || {};
  console.log(orderData, '1111S');
  const deliveryBoyData = orderData?.delivery_boy_array
    ? JSON.parse(orderData?.delivery_boy_array)
    : [];

  const deliveryBoy = deliveryBoyData[0];
  console.log(deliveryBoyData, '>>>>>>>>>>>>>>>>>>>125');

  const details = useSelector(state => state?.orderDetails?.items || {});
  const detailsLoading = useSelector(state => state?.orderDetails?.loading);

  const productRatingState = useSelector(state => state.productRating);
  const orderRatingState = useSelector(state => state.orderRating);

  const [productRatings, setProductRatings] = useState({});
  const [orderRating, setOrderRating] = useState(0);
  const [orderComment, setOrderComment] = useState('');

  const progressAnim = useState(new Animated.Value(0))[0];

  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: 1,
      duration: 900,
      useNativeDriver: false,
    }).start();
  }, []);

  useEffect(() => {
    if (UniqueId) {
      dispatch(fetchOrderDetails({order_id: UniqueId}));
    }
  }, [UniqueId]);

  useEffect(() => {
    if (productRatingState.success) {
      Alert.alert('Product rating submitted successfully');
      dispatch(resetProductRating());
      dispatch(fetchOrderDetails({order_id: UniqueId}));
    }
  }, [productRatingState.success]);

  useEffect(() => {
    if (orderRatingState.success) {
      Alert.alert('Order rating submitted successfully');
      dispatch(resetOrderRating());
      setOrderRating(0);
      setOrderComment('');
    }
  }, [orderRatingState.success]);

  const orderItems = details?.order_items || [];
  const timeline = details?.timeline || [];

  return (
    <View style={{flex: 1, backgroundColor: '#F6F7FB'}}>
      <StatusBar barStyle="light-content" backgroundColor={GREEN} />
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {/* HEADER */}

        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Icon name="arrow-back" size={22} color="#fff" />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>Order Details</Text>

          <View style={{width: 22}} />
        </View>

        {/* ORDER ID */}

        <View style={styles.orderIdBox}>
          <View>
            <Text style={styles.orderLabel}>Order ID</Text>
            <Text style={styles.orderIdText}>#{orderId}</Text>
          </View>

          {orderData?.customer_otp && (
            <View style={styles.otpBadge}>
              <Text style={styles.otpTitle}>OTP</Text>
              <Text style={styles.otpText}>{orderData?.customer_otp}</Text>
            </View>
          )}
        </View>

        <Text style={styles.itemsCount}>Order Items {orderItems.length}</Text>

        {/* PRODUCT LIST */}

        {detailsLoading ? (
          <SkeletonLoader type="orderDetails" count={4} />
        ) : (
          orderItems.map(item => {
            const selectedRating =
              productRatings[item.id] || item.product_rating;

            return (
              <View key={item.id} style={styles.productCard}>
                <View style={styles.productRow}>
                  {/* LEFT SIDE TEXT */}

                  <View style={styles.productTextContainer}>
                    <Text style={styles.productTitle} numberOfLines={2}>
                      {item.item_name}
                    </Text>

                    <Text style={styles.qtyText}>
                      Qty : {item?.sub_item_count}
                    </Text>

                    <View style={styles.priceRow}>
                      <Text style={styles.strikePrice}>
                        ₹{item.actualitem_price}
                      </Text>

                      <Text style={styles.greenPrice}>₹{item.item_price}</Text>
                    </View>
                  </View>

                  {/* RIGHT SIDE IMAGE + RATING */}

                  <View style={styles.productRight}>
                    <Image
                      source={{uri: item.item_image}}
                      style={styles.productImage}
                    />

                    <View style={styles.ratingRow}>
                      {[1, 2, 3, 4, 5].map(star => (
                        <TouchableOpacity
                          key={star}
                          onPress={() =>
                            setProductRatings(prev => ({
                              ...prev,
                              [item.id]: star,
                            }))
                          }>
                          <Icon
                            name={
                              star <= selectedRating ? 'star' : 'star-outline'
                            }
                            size={16}
                            color="#FFC107"
                          />
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>
                </View>

                <TouchableOpacity
                  style={styles.submitBtn}
                  onPress={() => {
                    if (!selectedRating) {
                      Alert.alert('Please select rating');
                      return;
                    }

                    dispatch(
                      submitProductRating({
                        id: item.id,
                        product_rating: selectedRating,
                        item_id: item?.item_id,
                      }),
                    );
                  }}>
                  <Text style={styles.submitText}>Submit Product Rating</Text>
                </TouchableOpacity>
              </View>
            );
          })
        )}

        {/* ORDER FEEDBACK */}

        <View style={styles.feedbackCard}>
          <TextInput
            placeholder="Add your feedback"
            placeholderTextColor="gray"
            value={orderComment}
            onChangeText={setOrderComment}
            style={styles.feedbackInput}
          />

          <View style={styles.centerStars}>
            {[1, 2, 3, 4, 5].map(star => (
              <TouchableOpacity key={star} onPress={() => setOrderRating(star)}>
                <Icon
                  name={star <= orderRating ? 'star' : 'star-outline'}
                  size={24}
                  color="#FFB400"
                />
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity
            style={styles.submitBtn}
            onPress={() => {
              if (!orderRating) {
                Alert.alert('Please select rating');
                return;
              }

              dispatch(
                submitOrderRating({
                  id: UniqueId,
                  order_rating: orderRating,
                  order_comments: orderComment,
                }),
              );
            }}>
            <Text style={styles.submitText}>Submit Order Rating</Text>
          </TouchableOpacity>
        </View>

        {/* SHIPPING DETAILS */}

        <Text style={styles.sectionTitle}>Shipping Details</Text>

        <View style={styles.shippingCard}>
          <View style={styles.shippingRow}>
            <Icon name="person-circle-outline" size={22} color={GREEN} />
            <Text style={styles.shippingText}>
              {details?.order_header?.customer_name}
            </Text>
          </View>

          <View style={styles.shippingRow}>
            <Icon name="call-outline" size={20} color={GREEN} />
            <Text style={styles.shippingText}>
              {details?.order_header?.customer_mobile_number}
            </Text>
          </View>

          <View style={styles.shippingRow}>
            <Icon name="location-outline" size={22} color={GREEN} />
            <Text style={styles.shippingAddress}>
              {details?.order_header?.delivery_address}
            </Text>
          </View>
        </View>
        {/* Delivery STATUS */}
        <Text style={styles.sectionTitle}>Delivery Partner</Text>

        <View style={styles.deliveryCard}>
          <View style={styles.deliveryHeader}>
            <Icon name="bicycle-outline" size={22} color={GREEN} />
            <Text style={styles.deliveryTitle}>Your Delivery Partner</Text>
          </View>

          <View style={styles.deliveryRow}>
            <Icon name="person-outline" size={20} color="#555" />
            <Text style={styles.deliveryName}>
              {deliveryBoy?.delivery_boy_name || 'Not Assigned'}
            </Text>
          </View>

          {deliveryBoy?.delivery_boy_mobile_number && (
            <TouchableOpacity
              style={styles.callButton}
              onPress={() =>
                Linking.openURL(
                  `tel:${deliveryBoy?.delivery_boy_mobile_number}`,
                )
              }>
              <Icon name="call" size={18} color="#fff" />
              <Text style={styles.callText}>
                Call {deliveryBoy?.delivery_boy_mobile_number}
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* ORDER STATUS */}

        <View style={styles.timelineContainer}>
          {timeline.map((item, index) => {
            const isLast = index === timeline.length - 1;

            const scale = progressAnim.interpolate({
              inputRange: [0, 1],
              outputRange: [0.7, 1],
            });

            return (
              <View key={index} style={styles.timelineRow}>
                <View style={styles.timelineLeft}>
                  <Animated.View
                    style={[styles.timelineCircle, {transform: [{scale}]}]}>
                    <Icon name="checkmark" size={12} color="#fff" />
                  </Animated.View>

                  {!isLast && <View style={styles.timelineLine} />}
                </View>

                <View style={styles.timelineContent}>
                  <Text style={styles.timelineTitle}>{item.status}</Text>

                  {item?.description && (
                    <Text style={styles.timelineDesc}>{item.description}</Text>
                  )}

                  {item?.date_time && (
                    <Text style={styles.timelineTime}>{item.date_time}</Text>
                  )}
                </View>
              </View>
            );
          })}
        </View>
        {/* PAYMENT SUMMARY */}

        <Text style={styles.sectionTitle}>Payment Summary</Text>

        <View style={styles.paymentCard}>
          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Items Count</Text>
            <Text style={styles.billValue}>{orderData?.item_count}</Text>
          </View>

          {/* <View style={styles.billRow}>
          <Text style={styles.billLabel}>Total MRP</Text>
          <Text style={styles.strikePrice}>₹{orderData?.total_amount}</Text>
        </View> */}

          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Item Total</Text>
            <Text style={styles.billValue}>₹{orderData?.total_amount}</Text>
          </View>

          {/* <View style={styles.billRow}>
          <Text style={styles.billLabel}>Delivery Fee</Text>
          <Text style={styles.billValue}>
            ₹{orderData?.total_delivery_charges}
          </Text>
        </View> */}

          <View style={styles.savingBox}>
            <Text style={styles.savingText}>Total Savings</Text>
            <Text style={styles.savingAmount}>
              ₹{orderData?.total_saving_amount}
            </Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.billRow}>
            <Text style={styles.grandLabel}>Grand Total</Text>
            <Text style={styles.grandValue}>₹{orderData?.grand_total}</Text>
          </View>

          <View style={styles.paymentRow}>
            <Text style={styles.billLabel}>Payment Mode</Text>
            <Text style={styles.billValue}>{orderData?.payment_type}</Text>
          </View>
        </View>

        <View style={{height: 40}} />
      </ScrollView>
      {orderData?.order_status === 0 && (
        <View style={styles.bottomContainer}>
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={() => {
              Alert.alert(
                'Cancel Order',
                'Are you sure you want to cancel this order?',
                [
                  {text: 'No'},
                  {
                    text: 'Yes',
                    onPress: async () => {
                      try {
                        const response = await dispatch(cancelOrder(UniqueId));

                        if (response?.payload?.status === 200) {
                          Alert.alert(
                            'Success',
                            'Order successfully cancelled',
                          );
                        } else if (response?.payload?.status === 300) {
                          Alert.alert(
                            'Unable to Cancel',
                            'You are unable to cancel the order because it is already accepted. Please contact customer support.',
                          );
                        } else {
                          Alert.alert(
                            'Error',
                            'Something went wrong. Please try again.',
                          );
                        }
                      } catch (error) {
                        Alert.alert(
                          'Error',
                          'Failed to cancel order. Please try again.',
                        );
                      }
                    },
                  },
                ],
              );
            }}>
            <Icon name="close-circle-outline" size={20} color="#fff" />
            <Text style={styles.cancelButtonText}>Cancel Order</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

export default OrderDetails;

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#F6F7FB'},

  header: {
    backgroundColor: GREEN,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: wp(5),
    paddingTop: hp(6),
    paddingBottom: hp(2),
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },

  headerTitle: {
    color: '#fff',
    fontSize: wp(4.8),
    fontWeight: '700',
  },

  /* ORDER ID */

  orderIdBox: {
    backgroundColor: '#fff',
    marginHorizontal: wp(4),
    marginTop: hp(2),
    padding: wp(4),
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  orderLabel: {
    fontSize: wp(3),
    color: '#888',
  },

  orderIdText: {
    fontSize: wp(3.7),
    fontWeight: '600',
  },

  otpBadge: {
    backgroundColor: '#E7F7EE',
    borderRadius: 10,
    paddingVertical: hp(0.6),
    paddingHorizontal: wp(3),
    alignItems: 'center',
    borderWidth: 1,
    borderColor: GREEN,
  },

  otpTitle: {
    fontSize: wp(2.8),
    color: '#666',
  },

  otpText: {
    fontSize: wp(4),
    fontWeight: '700',
    color: GREEN,
  },

  itemsCount: {
    marginLeft: wp(5),
    marginTop: hp(2),
    fontSize: wp(3.7),
    fontWeight: '600',
  },

  /* PRODUCT CARD */

  productCard: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: wp(3),
    marginVertical: hp(1),
    width: wp(92),
    alignSelf: 'center',
  },

  productRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  productTextContainer: {
    flex: 1,
    paddingRight: wp(2),
  },

  productTitle: {
    fontSize: wp(3.8),
    fontWeight: '700',
  },

  qtyText: {
    fontSize: wp(3.2),
    color: '#777',
  },

  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },

  strikePrice: {
    textDecorationLine: 'line-through',
    color: '#888',
    marginRight: 8,
  },

  greenPrice: {
    color: GREEN,
    fontWeight: '700',
  },

  productRight: {
    alignItems: 'center',
  },

  productImage: {
    width: wp(18),
    height: wp(18),
    borderRadius: 10,
  },

  ratingRow: {
    flexDirection: 'row',
    marginTop: hp(1),
  },

  submitBtn: {
    marginTop: hp(1),
    backgroundColor: GREEN,
    paddingVertical: hp(1),
    borderRadius: 8,
    alignItems: 'center',
  },

  submitText: {
    color: '#fff',
    fontWeight: '600',
  },

  /* ORDER FEEDBACK */

  feedbackCard: {
    backgroundColor: '#fff',
    marginHorizontal: wp(4),
    marginTop: hp(2),
    padding: wp(4),
    borderRadius: 16,
  },

  feedbackInput: {
    borderWidth: 1,
    borderColor: '#EEE',
    borderRadius: 10,
    padding: wp(3),
  },

  centerStars: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: hp(2),
  },

  /* SECTION TITLE */

  sectionTitle: {
    marginLeft: wp(5),
    marginTop: hp(2.5),
    marginBottom: hp(1),
    fontSize: wp(4),
    fontWeight: '700',
  },

  /* SHIPPING DETAILS */

  shippingCard: {
    backgroundColor: '#fff',
    marginHorizontal: wp(4),
    borderRadius: 14,
    padding: wp(4),
  },

  shippingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: hp(1.5),
    gap: 10,
  },

  shippingText: {
    fontSize: wp(3.7),
    fontWeight: '600',
    color: '#333',
  },

  shippingAddress: {
    fontSize: wp(3.5),
    color: '#555',
    flex: 1,
  },

  /* DELIVERY PARTNER */

  deliveryCard: {
    backgroundColor: '#fff',
    marginHorizontal: wp(4),
    borderRadius: 16,
    padding: wp(4),
  },

  deliveryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: hp(1.5),
    gap: 8,
  },

  deliveryTitle: {
    fontSize: wp(4),
    fontWeight: '700',
  },

  deliveryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: hp(2),
    gap: 10,
  },

  deliveryName: {
    fontSize: wp(3.8),
    fontWeight: '600',
  },

  callButton: {
    backgroundColor: GREEN,
    paddingVertical: hp(1.4),
    borderRadius: 10,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
  },

  callText: {
    color: '#fff',
    fontWeight: '700',
  },

  /* ORDER STATUS TIMELINE */

  timelineContainer: {
    backgroundColor: '#fff',
    marginHorizontal: wp(4),
    borderRadius: 16,
    padding: wp(4),
  },

  timelineRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: hp(2.2),
  },

  timelineLeft: {
    alignItems: 'center',
    width: wp(8),
  },

  timelineCircle: {
    width: wp(6),
    height: wp(6),
    borderRadius: 20,
    backgroundColor: GREEN,
    justifyContent: 'center',
    alignItems: 'center',
  },

  timelineLine: {
    width: 2,
    flex: 1,
    backgroundColor: '#E0E0E0',
    marginTop: 4,
  },

  timelineContent: {
    flex: 1,
    paddingLeft: wp(3),
  },

  timelineTitle: {
    fontSize: wp(3.8),
    fontWeight: '700',
    color: '#222',
  },

  timelineDesc: {
    fontSize: wp(3.4),
    color: '#666',
    marginTop: 2,
  },

  timelineTime: {
    fontSize: wp(3),
    color: '#999',
    marginTop: 3,
  },

  /* PAYMENT SUMMARY */

  paymentCard: {
    backgroundColor: '#fff',
    marginHorizontal: wp(4),
    borderRadius: 16,
    padding: wp(4),
    marginTop: hp(1),
  },

  billRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: hp(0.7),
  },

  billLabel: {
    fontSize: wp(3.5),
    color: '#666',
  },

  billValue: {
    fontSize: wp(3.5),
    fontWeight: '600',
  },

  savingBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#E7F7EE',
    padding: wp(3),
    borderRadius: 10,
    marginTop: hp(1),
  },

  savingText: {
    color: GREEN,
    fontWeight: '700',
  },

  savingAmount: {
    color: GREEN,
    fontWeight: '700',
  },

  divider: {
    height: 1,
    backgroundColor: '#EEE',
    marginVertical: hp(1.5),
  },

  grandLabel: {
    fontSize: wp(4),
    fontWeight: '700',
  },

  grandValue: {
    fontSize: wp(4.5),
    fontWeight: '700',
    color: GREEN,
  },

  paymentRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: hp(1),
  },

  /* CANCEL ORDER BUTTON */

  bottomContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    padding: wp(4),
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    elevation: 20,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 10,
  },

  cancelButton: {
    backgroundColor: '#E53935',
    paddingVertical: hp(1.8),
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },

  cancelButtonText: {
    color: '#fff',
    fontSize: wp(4),
    fontWeight: '700',
  },
});