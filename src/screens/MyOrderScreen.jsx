import {useNavigation} from '@react-navigation/native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import React, {useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  StatusBar,
  Alert,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {useDispatch, useSelector} from 'react-redux';
import {fetchOrderList} from '../redux/orderListSlice';
import SkeletonLoader from '../components/SkeletonLoader';
import OptimizedImage from '../components/OptimizedImage';

import { 
  widthPercentageToDP as wp, 
  heightPercentageToDP as hp 
} from 'react-native-responsive-screen';


const GREEN = '#008314';

const MyOrderScreen = () => {
  const dispatch = useDispatch();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();

  const customerId = useSelector(state => state?.Auth?.customer?.customer_id);

  const ORDERS = useSelector(state => state?.orderList?.orders) || [];
  const ordersLoading = useSelector(state => state?.orderList?.loading);

  useEffect(() => {
    if (!customerId) {
      Alert.alert(
        'Login Required',
        "You haven't logged in. Please login to view your order history.",
        [
          {text: 'Cancel', style: 'cancel', onPress: () => navigation.goBack()},
          {text: 'Login', onPress: () => navigation.replace('Login', {redirectTo: 'Myorders'})},
        ],
      );
      return;
    }
    dispatch(fetchOrderList({customer_id: customerId}));
  }, [customerId]);

  const renderItem = ({item}) => {
    const isPreBooking = item?.order_type == 0;

    return (
    <View style={styles.card}>
      {/* TOP ROW */}
      <View style={styles.topRow}>
        <OptimizedImage uri={item.order_image} style={styles.image} />

        <View style={styles.topRight}>
          {/* ORDER ID + OTP ROW */}
          <View style={styles.orderRow}>
            <View>
              <Text style={styles.orderLabel}>Order ID</Text>
              <Text style={styles.orderId}>#{item.order_id}</Text>
            </View>

            {item?.customer_otp && (
              <View style={styles.otpSideBox}>
                <Text style={styles.otpSideLabel}>OTP</Text>
                <Text style={styles.otpSideValue}>{item.customer_otp}</Text>
              </View>
            )}
          </View>

          {/* STATUS */}
          <View style={{flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap'}}>
            <View
              style={[
                styles.statusContainer,
                item.order_status_name == 'Rejected' && styles.statusRejected,
              ]}>
              <Ionicons
                name="checkmark-circle"
                size={14}
                color="#fff"
                style={{marginRight: 4}}
              />
              <Text style={styles.statusText}>{item.order_status_name}</Text>
            </View>

            <View
              style={[
                styles.orderTypeBadge,
                isPreBooking && styles.orderTypeBadgePreBooking,
              ]}>
              <Text
                style={[
                  styles.orderTypeText,
                  isPreBooking && styles.orderTypeTextPreBooking,
                ]}>
                {isPreBooking ? 'Pre-Booking' : 'Normal Order'}
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* DATE + TOTAL */}
      <View style={styles.infoRow}>
        <View>
          <Text style={styles.infoLabel}>Date & Time</Text>
          <Text style={styles.infoValue}>{item.order_date_time}</Text>
        </View>

        <View style={{alignItems: 'flex-end'}}>
          <Text style={styles.infoLabel}>Total Amount</Text>
          <Text style={styles.infoValue}>₹{Number(item.grand_total).toFixed(2)}</Text>
        </View>
      </View>

      {/* PRE-BOOKING SLOT INFO */}
      {isPreBooking && (item?.slot_date || item?.slot_timings) && (
        <View style={styles.infoRow}>
          <View>
            <Text style={styles.infoLabel}>Delivery Slot Date</Text>
            <Text style={styles.infoValue}>{item?.slot_date || '-'}</Text>
          </View>

          <View style={{alignItems: 'flex-end'}}>
            <Text style={styles.infoLabel}>Delivery Slot Time</Text>
            <Text style={styles.infoValue}>{item?.slot_timings || '-'}</Text>
          </View>
        </View>
      )}

      {/* VIEW DETAILS BUTTON */}
      <TouchableOpacity
        style={styles.button}
        onPress={() =>
          navigation.navigate('OrderDetails', {
            orderId: item.order_id,
            Uniqueid: item.id,
          })
        }>
        <Text style={styles.buttonText}>View details</Text>
        <Ionicons name="chevron-forward" size={16} color="#1fa24a" />
      </TouchableOpacity>
    </View>
    );
  };

  return (
    <View style={{flex: 1, backgroundColor: GREEN}}>
      <StatusBar barStyle="light-content" backgroundColor={GREEN} />

      {/* HEADER */}
      <View style={[styles.header, {paddingTop: insets.top || 25}]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color="#fff" />
        </TouchableOpacity>

        <View style={{marginLeft: 12}}>
          <Text style={styles.headerTitle}>Your orders</Text>
          <Text style={styles.headerSub}>{ORDERS.length} items</Text>
        </View>
      </View>

      {/* BODY */}
      <View style={styles.body}>
        {ordersLoading && (!ORDERS || ORDERS.length === 0) ? (
          <SkeletonLoader type="myOrderCard" count={4} />
        ) : ORDERS.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="bag-outline" size={80} color="#ccc" />
            <Text style={styles.emptyTitle}>No Orders Yet</Text>
            <Text style={styles.emptySubtitle}>
              You haven't placed any orders yet. Start shopping now and enjoy fresh groceries!
            </Text>
            <TouchableOpacity
              style={styles.shopButton}
              onPress={() => navigation.navigate('HomeScreen')}>
              <Text style={styles.shopButtonText}>Shop Now</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <FlatList
            data={ORDERS}
            keyExtractor={(item, index) => index.toString()}
            renderItem={renderItem}
            showsVerticalScrollIndicator={false}
            initialNumToRender={5}
            maxToRenderPerBatch={5}
            updateCellsBatchingPeriod={40}
            windowSize={7}
          />
        )}
      </View>
    </View>
  );
};

export default MyOrderScreen;

const styles = StyleSheet.create({
  header: {
    backgroundColor: GREEN,
    paddingHorizontal: 16,
    paddingTop: hp('2%'),
    paddingBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },

  headerTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },

  headerSub: {
    color: '#d8f5dd',
    fontSize: 13,
    marginTop: 2,
  },

  body: {
    flex: 1,
    backgroundColor: '#f1f1f1',
    // padding: 14,
    paddingHorizontal: wp('3%'),
    paddingVertical: hp('1.6%'),
  },

  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    // padding: 14,
    paddingHorizontal: wp('4%'),
    paddingVertical: hp('2%'),
    marginBottom: hp('1.6%'),
    borderWidth: 1,
    borderColor: '#e5e5e5',
  },

  topRow: {
    flexDirection: 'row',
    marginBottom: 12,
  },

  image: {
    width: 75,
    height: 75,
    borderRadius: 8,
  },

  topRight: {
    marginLeft: 12,
    justifyContent: 'center',
    flex: 1,
  },

  orderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  orderLabel: {
    fontSize: 12,
    color: '#777',
  },

  orderId: {
    fontSize: 14,
    fontWeight: '700',
    marginTop: 2,
  },

  otpSideBox: {
    backgroundColor: '#e8f8ec',
    borderRadius: 8,
    // paddingVertical: 4,
    // paddingHorizontal: 10,

    paddingHorizontal: wp('2%'),
    paddingVertical: hp('0.6%'),
    alignItems: 'center',
  },

  otpSideLabel: {
    fontSize: 10,
    color: '#666',
  },

  otpSideValue: {
    fontSize: 14,
    fontWeight: '700',
    color: '#16a34a',
  },

  statusContainer: {
    backgroundColor: '#1fa24a',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: wp('2%'),
    paddingVertical: hp('0.6%'),
    borderRadius: 20,
    alignSelf: 'flex-start',
    marginTop: hp('0.6%'),
  },

  statusRejected: {
    backgroundColor: '#cf1414',
  },

  statusText: {
    color: '#fff',
    fontSize: wp('2.5%'),
    fontWeight: '600',
  },

  orderTypeBadge: {
    backgroundColor: '#e5e7eb',
    paddingHorizontal: wp('2%'),
    paddingVertical: hp('0.6%'),
    borderRadius: 20,
    alignSelf: 'flex-start',
    marginTop: hp('0.%6'),
    marginLeft: wp('2%'),
  },

  orderTypeBadgePreBooking: {
    backgroundColor: '#B91C1C',
  },

  orderTypeText: {
    color: '#374151',
    fontSize: wp('2.5%'),
    fontWeight: '600',
  },

  orderTypeTextPreBooking: {
    color: '#fff',
  },

  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },

  infoLabel: {
    fontSize: 12,
    color: '#777',
  },

  infoValue: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: 2,
  },

  button: {
    backgroundColor: '#f4f4f4',
    borderRadius: 10,
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },

  buttonText: {
    fontWeight: '600',
    fontSize: 14,
    marginRight: 6,
    color: '#000',
  },

  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 30,
  },

  emptyTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#0f172a',
    marginTop: 20,
    textAlign: 'center',
  },

  emptySubtitle: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 12,
    textAlign: 'center',
    lineHeight: 22,
  },

  shopButton: {
    backgroundColor: GREEN,
    paddingVertical: 14,
    paddingHorizontal: 40,
    borderRadius: 25,
    marginTop: 28,
    alignItems: 'center',
  },

  shopButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});