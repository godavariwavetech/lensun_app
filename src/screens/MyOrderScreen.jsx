import {useNavigation} from '@react-navigation/native';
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
import {useSafeAreaInsets} from 'react-native-safe-area-context';

const GREEN = '#008314';

const MyOrderScreen = () => {
  const dispatch = useDispatch();
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();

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

  const renderItem = ({item}) => (
    <View style={styles.card}>
      {/* TOP ROW */}
      <View style={styles.topRow}>
        <Image source={{uri: item.order_image}} style={styles.image} />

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
          <Text style={styles.infoValue}>₹{item.grand_total}/-</Text>
        </View>
      </View>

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
        ) : (
          <FlatList
            data={ORDERS}
            keyExtractor={(item, index) => index.toString()}
            renderItem={renderItem}
            showsVerticalScrollIndicator={false}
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
    padding: 14,
  },

  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    marginBottom: 14,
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
    paddingVertical: 4,
    paddingHorizontal: 10,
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
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    alignSelf: 'flex-start',
    marginTop: 6,
  },

  statusRejected: {
    backgroundColor: '#cf1414',
  },

  statusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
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
});