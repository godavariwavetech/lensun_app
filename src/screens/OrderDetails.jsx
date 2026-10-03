import {useNavigation} from '@react-navigation/native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import React, {useCallback, useEffect, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  StatusBar,
  Image,
  TextInput,
  Animated,
  Linking,
  Modal,
  Platform,
} from 'react-native';

import Icon from 'react-native-vector-icons/Ionicons';
import {useDispatch, useSelector} from 'react-redux';

import {fetchOrderDetails} from '../redux/orderDetailsSlice';
import {fetchOrderList} from '../redux/orderListSlice';
import SkeletonLoader from '../components/SkeletonLoader';
import OptimizedImage from '../components/OptimizedImage';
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
import DeliveryTracking from './deliveryTracking';
import {AppAlert} from '../components/AppAlert';

const GREEN = '#008314';
const GRAY_900 = '#111827';
const GRAY_700 = '#374151';
const GRAY_500 = '#6B7280';
const GRAY_300 = '#D1D5DB';
const GRAY_200 = '#E5E7EB';
const BG_SOFT = '#F6F7FB';

const OrderDetails = ({route}) => {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const dispatch = useDispatch();

  const UniqueId = route?.params?.Uniqueid;
  const orderId = route?.params?.orderId;
  const customerId = useSelector(
    state => state?.Auth?.customer?.customer_id || state?.Auth?.customer?.id,
  );

  const ORDERS = useSelector(state => state?.orderList?.orders) || [];
  const orderData = ORDERS?.find(item => item?.id == UniqueId) || {};
  let deliveryBoyData = [];

  if (orderData?.delivery_boy_array) {
    try {
      deliveryBoyData =
        typeof orderData.delivery_boy_array === 'string'
          ? JSON.parse(orderData.delivery_boy_array)
          : orderData.delivery_boy_array;
    } catch (error) {
      deliveryBoyData = [];
    }
  }

  const deliveryBoy = deliveryBoyData?.[0] || {};

  const details = useSelector(state => state?.orderDetails?.items || {});
  const detailsLoading = useSelector(state => state?.orderDetails?.loading);

  const productRatingState = useSelector(state => state.productRating);
  const orderRatingState = useSelector(state => state.orderRating);

  const [productRatings, setProductRatings] = useState({});
  const [submittedProductRatings, setSubmittedProductRatings] = useState({});
  const [orderRating, setOrderRating] = useState(0);
  const [orderComment, setOrderComment] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(async () => {
    if (!UniqueId) return;
    setRefreshing(true);
    try {
      await Promise.all([
        dispatch(fetchOrderDetails({order_id: UniqueId})),
        customerId
          ? dispatch(fetchOrderList({customer_id: customerId}))
          : Promise.resolve(),
      ]);
    } finally {
      setRefreshing(false);
    }
  }, [customerId, dispatch, UniqueId]);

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
      setProductRatings({});
      setSubmittedProductRatings({});
      dispatch(fetchOrderDetails({order_id: UniqueId}));
    }
  }, [UniqueId]);

  useEffect(() => {
    if (productRatingState.success) {
      AppAlert.alert(
        'Thanks for Rating!',
        'Your product rating has been submitted.',
        undefined,
        {type: 'success'},
      );
      dispatch(resetProductRating());
      dispatch(fetchOrderDetails({order_id: UniqueId}));
    }
  }, [productRatingState.success]);

  useEffect(() => {
    if (orderRatingState.success) {
      AppAlert.alert(
        'Thanks for Your Feedback!',
        'Your order rating has been submitted.',
        undefined,
        {type: 'success'},
      );
      dispatch(resetOrderRating());
      setOrderRating(0);
      setOrderComment('');
    }
  }, [orderRatingState.success]);

  const orderItems = details?.order_items || [];
  const timeline = details?.timeline || [];

  const normalizeStatus = s => String(s || '').trim().toLowerCase();
  const currentOrderHeader =
    String(details?.order_header?.id) === String(UniqueId)
      ? details.order_header
      : null;
  const isOrderCompleted =
    (!detailsLoading || refreshing) &&
    !!currentOrderHeader &&
    (!!currentOrderHeader.order_deliverd_date_time ||
      ['delivered', 'order delivered', 'completed', 'order completed'].includes(
        normalizeStatus(currentOrderHeader.order_status_name),
      ));

  const getStepMeta = status => {
    const s = normalizeStatus(status);
    if (s.includes('cancel')) {
      return {icon: 'close', color: '#DC2626'};
    }
    if (s.includes('deliver')) {
      return {icon: 'home-outline', color: GREEN};
    }
    if (s.includes('out for') || s.includes('dispatch') || s.includes('ship')) {
      return {icon: 'bicycle-outline', color: GREEN};
    }
    if (s.includes('pack') || s.includes('ready')) {
      return {icon: 'cube-outline', color: GREEN};
    }
    if (s.includes('confirm') || s.includes('accept')) {
      return {icon: 'checkmark-done-outline', color: GREEN};
    }
    if (s.includes('place') || s.includes('created') || s.includes('order')) {
      return {icon: 'cart-outline', color: GREEN};
    }
    return {icon: 'time-outline', color: GREEN};
  };

  const getActiveTimelineIndex = () => {
    // Prefer last item that has a timestamp (completed/current),
    // else assume the first step is current.
    for (let i = timeline.length - 1; i >= 0; i -= 1) {
      if (timeline?.[i]?.date_time) return i;
    }
    return timeline.length ? 0 : -1;
  };

  const activeIndex = getActiveTimelineIndex();

  return (
    <View style={{flex: 1, backgroundColor: BG_SOFT}}>
      <StatusBar
        barStyle={Platform.OS === 'android' ? 'dark-content' : 'light-content'}
        backgroundColor={Platform.OS === 'android' ? '#fff' : GREEN}
      />
      <ScrollView
        style={styles.container}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[GREEN]}
            tintColor={GREEN}
          />
        }>
        {/* HEADER */}

        <View style={[styles.header, {paddingTop: insets.top}]}>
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

        {detailsLoading && !refreshing ? (
          <SkeletonLoader type="orderDetails" count={4} />
        ) : (
          orderItems.map(item => {
            const savedRating = Number(item.product_rating) || 0;
            const submittedRating = submittedProductRatings[item.id] || 0;
            const selectedRating =
              savedRating || submittedRating || productRatings[item.id] || 0;
            const isAlreadyRated = savedRating > 0 || submittedRating > 0;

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
                    <OptimizedImage
                      uri={item.item_image}
                      style={styles.productImage}
                    />

                    {isOrderCompleted && (
                      <View style={styles.ratingRow}>
                        {[1, 2, 3, 4, 5].map(star => (
                          <TouchableOpacity
                            key={star}
                            disabled={isAlreadyRated || productRatingState.loading}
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
                    )}
                  </View>
                </View>

                {isOrderCompleted &&
                  (isAlreadyRated ? (
                    <Text style={styles.ratedText}>Already rated</Text>
                  ) : (
                    <TouchableOpacity
                      style={styles.submitBtn}
                      disabled={productRatingState.loading}
                      onPress={async () => {
                        if (!selectedRating) {
                          AppAlert.alert(
                            'Rating Required',
                            'Please tap the stars to choose a rating before submitting.',
                            undefined,
                            {type: 'warning'},
                          );
                          return;
                        }

                        try {
                          await dispatch(
                            submitProductRating({
                              id: item.id,
                              product_rating: selectedRating,
                              item_id: item?.item_id,
                            }),
                          ).unwrap();
                          setSubmittedProductRatings(prev => ({
                            ...prev,
                            [item.id]: selectedRating,
                          }));
                        } catch (error) {
                          AppAlert.alert(
                            'Rating Failed',
                            String(error || 'Please try again.'),
                            undefined,
                            {type: 'warning'},
                          );
                        }
                      }}>
                      <Text style={styles.submitText}>
                        Submit Product Rating
                      </Text>
                    </TouchableOpacity>
                  ))}
              </View>
            );
          })
        )}

        {/* ORDER FEEDBACK */}

        {isOrderCompleted && (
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
                AppAlert.alert(
                  'Rating Required',
                  'Please tap the stars to choose a rating before submitting.',
                  undefined,
                  {type: 'warning'},
                );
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
        )}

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

        {!!timeline.length && (
          <View style={styles.timelineContainer}>
            <View style={styles.timelineHeaderRow}>
              <Text style={styles.timelineHeaderTitle}>Order Status</Text>
              {activeIndex >= 0 && (
                <View style={styles.timelinePill}>
                  <View style={styles.timelinePillDot} />
                  <Text style={styles.timelinePillText}>
                    Step {Math.min(activeIndex + 1, timeline.length)}/
                    {timeline.length}
                  </Text>
                </View>
              )}
            </View>

            {timeline.map((item, index) => {
              const isLast = index === timeline.length - 1;
              const isCompleted = activeIndex >= 0 && index < activeIndex;
              const isCurrent = activeIndex >= 0 && index === activeIndex;
              const isUpcoming = activeIndex >= 0 && index > activeIndex;

              const scale = progressAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [0.92, 1],
              });

              const meta = getStepMeta(item?.status);
              const circleStyle = [
                styles.timelineCircle,
                isCompleted && styles.timelineCircleCompleted,
                isCurrent && styles.timelineCircleCurrent,
                isUpcoming && styles.timelineCircleUpcoming,
                normalizeStatus(item?.status).includes('cancel') &&
                  styles.timelineCircleCancelled,
              ];

              const lineStyle = [
                styles.timelineLine,
                (isCompleted || isCurrent) && styles.timelineLineCompleted,
                isUpcoming && styles.timelineLineUpcoming,
              ];

              return (
                <View key={`${item?.status ?? 'step'}-${index}`}>
                  <View style={styles.timelineRow}>
                    <View style={styles.timelineLeft}>
                      <Animated.View
                        style={[
                          ...circleStyle,
                          isCurrent ? {transform: [{scale}]} : null,
                        ]}>
                        {isCompleted ? (
                          <Icon name="checkmark" size={13} color="#fff" />
                        ) : isCurrent ? (
                          <Icon name={meta.icon} size={14} color={GREEN} />
                        ) : (
                          <Text style={styles.timelineIndexText}>
                            {index + 1}
                          </Text>
                        )}
                      </Animated.View>

                      {!isLast && (
                        <View style={[...lineStyle, styles.timelineLineAbsolute]} />
                      )}
                    </View>

                    <View style={styles.timelineContent}>
                      <View style={styles.timelineTitleRow}>
                        <Text
                          style={[
                            styles.timelineTitle,
                            isUpcoming && styles.timelineTitleUpcoming,
                          ]}>
                          {item.status}
                        </Text>

                        {isCurrent && (
                          <View style={styles.timelineNowBadge}>
                            <Text style={styles.timelineNowText}>Now</Text>
                          </View>
                        )}
                      </View>

                      {item?.description ? (
                        <Text
                          style={[
                            styles.timelineDesc,
                            isUpcoming && styles.timelineDescUpcoming,
                          ]}>
                          {item.description}
                        </Text>
                      ) : null}

                      {item?.date_time ? (
                        <Text style={styles.timelineTime}>{item.date_time}</Text>
                      ) : isUpcoming ? (
                        <Text style={styles.timelineTimeUpcoming}>
                          Pending
                        </Text>
                      ) : null}
                    </View>
                  </View>

                  {isCurrent && !!item?.date_time && (
                    <View style={styles.timelineCurrentHighlight} />
                  )}
                </View>
              );
            })}
          </View>
        )}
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
            <Text style={styles.billValue}>₹{Number(orderData?.total_amount).toFixed(2)}</Text>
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
              ₹{Number(orderData?.total_saving_amount).toFixed(2)}
            </Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.billRow}>
            <Text style={styles.grandLabel}>Grand Total</Text>
            <Text style={styles.grandValue}>₹{Number(orderData?.grand_total).toFixed(2)}</Text>
          </View>

          <View style={styles.paymentRow}>
            <Text style={styles.billLabel}>Payment Mode</Text>
            <Text style={styles.billValue}>{orderData?.payment_type}</Text>
          </View>
        </View>

        <View style={{height: 40}} />
      </ScrollView>
      <View style={styles.bottomContainer}>
        {/* Cancel Order Button */}
        {orderData?.order_status === 0 && (
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={() => {
              AppAlert.alert(
                'Cancel This Order?',
                "Are you sure you want to cancel this order? This can't be undone.",
                [
                  {text: 'Keep Order', style: 'cancel'},
                  {
                    text: 'Cancel Order',
                    style: 'destructive',
                    onPress: async () => {
                      try {
                        const response = await dispatch(cancelOrder(UniqueId));

                        if (response?.payload?.status === 200) {
                          AppAlert.alert(
                            'Order Cancelled',
                            'Your order has been cancelled successfully.',
                            [{
                              text: 'View Orders',
                              onPress: () => navigation.navigate('Myorders'),
                            }],
                            {type: 'success'},
                          );
                        } else if (response?.payload?.status === 300) {
                          AppAlert.alert(
                            "Can't Cancel This Order",
                            'The store has already accepted this order, so it can no longer be cancelled. Please contact support for help.',
                            undefined,
                            {type: 'warning'},
                          );
                        } else {
                          AppAlert.alert(
                            'Something Went Wrong',
                            "We couldn't cancel your order. Please try again.",
                            undefined,
                            {type: 'error'},
                          );
                        }
                      } catch (error) {
                        AppAlert.alert(
                          'Something Went Wrong',
                          "We couldn't cancel your order. Please check your internet connection and try again.",
                          undefined,
                          {type: 'error'},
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
        )}

        {/* View Order Button */}
        {(orderData?.order_status === 8 ||
          orderData?.order_status_name === 'Ongoing') && (
          <TouchableOpacity
            style={styles.trackButton}
            onPress={() =>
              navigation.navigate('tracking', {
                orderId: UniqueId,
              }
            
            
            )
           
            }

            // onPress={()=>{}}
            >
            <Icon name="eye-outline" size={20} color="#fff" />
            <Text style={styles.cancelButtonText}>View Order</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

export default OrderDetails;

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: BG_SOFT},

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
  ratedText: {
    color: GREEN,
    fontWeight: '600',
    marginTop: hp(1),
    textAlign: 'center',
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
    borderWidth: 1,
    borderColor: '#F0F2F6',
  },

  timelineHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: hp(1.8),
  },

  timelineHeaderTitle: {
    fontSize: wp(4.2),
    fontWeight: '800',
    color: GRAY_900,
    letterSpacing: 0.2,
  },

  timelinePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#E7F7EE',
    borderRadius: 999,
    paddingHorizontal: wp(3),
    paddingVertical: hp(0.6),
    borderWidth: 1,
    borderColor: '#CDEEDB',
  },

  timelinePillDot: {
    width: 6,
    height: 6,
    borderRadius: 999,
    backgroundColor: GREEN,
  },

  timelinePillText: {
    color: GREEN,
    fontWeight: '800',
    fontSize: wp(3.1),
  },

  timelineRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: hp(0.7),
  },

  timelineLeft: {
    alignItems: 'center',
    width: wp(10),
    position: 'relative',
    alignSelf: 'stretch',
  },

  timelineCircle: {
    width: wp(7.2),
    height: wp(7.2),
    borderRadius: 999,
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: GRAY_200,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: {width: 0, height: 5},
    elevation: 2,
  },

  timelineCircleCompleted: {
    backgroundColor: GREEN,
    borderColor: GREEN,
    elevation: 0,
    shadowOpacity: 0,
  },

  timelineCircleCurrent: {
    borderColor: GREEN,
    backgroundColor: '#E7F7EE',
  },

  timelineCircleUpcoming: {
    borderColor: GRAY_200,
    backgroundColor: '#fff',
  },

  timelineCircleCancelled: {
    borderColor: '#FCA5A5',
    backgroundColor: '#FEF2F2',
  },

  timelineIndexText: {
    color: GRAY_500,
    fontWeight: '800',
    fontSize: wp(3.2),
  },

  timelineLine: {
    width: 2,
    backgroundColor: GRAY_200,
    borderRadius: 999,
  },

  timelineLineAbsolute: {
    position: 'absolute',
    top: wp(7.2) + 6, // below the circle
    bottom: 0,
  },

  timelineLineCompleted: {
    backgroundColor: '#9DE2B2',
  },

  timelineLineUpcoming: {
    backgroundColor: GRAY_200,
  },

  timelineContent: {
    flex: 1,
    paddingLeft: wp(3),
  },

  timelineTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },

  timelineTitle: {
    fontSize: wp(3.8),
    fontWeight: '800',
    color: GRAY_900,
  },

  timelineTitleUpcoming: {
    color: GRAY_700,
    fontWeight: '700',
  },

  timelineNowBadge: {
    backgroundColor: '#111827',
    borderRadius: 999,
    paddingHorizontal: wp(2.4),
    paddingVertical: hp(0.3),
  },

  timelineNowText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: wp(2.9),
    letterSpacing: 0.2,
  },

  timelineDesc: {
    fontSize: wp(3.4),
    color: GRAY_700,
    marginTop: 2,
    lineHeight: wp(4.6),
  },

  timelineDescUpcoming: {
    color: GRAY_500,
  },

  timelineTime: {
    fontSize: wp(3),
    color: GRAY_500,
    marginTop: 3,
  },

  timelineTimeUpcoming: {
    fontSize: wp(3),
    color: GRAY_500,
    marginTop: 4,
    fontStyle: 'italic',
  },

  timelineCurrentHighlight: {
    height: 1,
    backgroundColor: '#F3F4F6',
    marginLeft: wp(13),
    marginVertical: hp(0.6),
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
    flexDirection: 'row',
    gap: 10,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    elevation: 20,
  },

  cancelButton: {
    flex: 1,
    backgroundColor: '#E53935',
    paddingVertical: hp(1.8),
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
  },

  trackButton: {
    flex: 1,
    backgroundColor: '#16a34a',
    paddingVertical: hp(1.8),
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
  },

  cancelButtonText: {
    color: '#fff',
    fontSize: wp(4),
    fontWeight: '700',
  },
});
