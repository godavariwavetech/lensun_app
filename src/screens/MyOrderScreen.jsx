import { useNavigation } from '@react-navigation/native';
import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  StatusBar,
  SafeAreaView,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useDispatch, useSelector } from 'react-redux';
import { fetchOrderList } from '../redux/orderListSlice';

const GREEN = '#008314';

const MyOrderScreen = () => {
  const dispatch = useDispatch();
  const navigation = useNavigation();

  const customerId = useSelector(
    state => state?.Auth?.customer?.customer_id,
  );

  const ORDERS = useSelector(state => state?.orderList?.orders) || [];

  useEffect(() => {
    if (customerId) {
      dispatch(fetchOrderList({ customer_id: customerId }));
    }
  }, [customerId]);

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      {/* Top Row */}
      <View style={styles.topRow}>
        <Image
          source={{ uri: item.order_image }}
          style={styles.image}
        />

        <View style={styles.topRight}>
          <Text style={styles.orderLabel}>Order ID:</Text>
          <Text style={styles.orderId}>#{item.order_id}</Text>

          <View style={styles.statusContainer}>
            <Ionicons
              name="checkmark-circle"
              size={14}
              color="#fff"
              style={{ marginRight: 4 }}
            />
            <Text style={styles.statusText}>
              {item.order_status === 0
                ? 'Undelivered'
                : 'Delivered'}
            </Text>
          </View>
        </View>
      </View>

      {/* Date & Amount */}
      <View style={styles.infoRow}>
        <View>
          <Text style={styles.infoLabel}>Date & Time:</Text>
          <Text style={styles.infoValue}>
            {item.order_date_time}
          </Text>
        </View>

        <View style={{ alignItems: 'flex-end' }}>
          <Text style={styles.infoLabel}>Total Amount:</Text>
          <Text style={styles.infoValue}>
            ₹{item.total_amount}/-
          </Text>
        </View>
      </View>

      {/* View Details */}
      <TouchableOpacity
        style={styles.button}
        onPress={() =>
          navigation.navigate('OrderDetails', {
            orderId: item.order_id,
            Uniqueid: item.id,
          })
        }>
        <Text style={styles.buttonText}>View details</Text>
        <Ionicons
          name="chevron-forward"
          size={16}
          color="#1fa24a"
        />
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: GREEN }}>
      <StatusBar barStyle="light-content" backgroundColor={GREEN} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color="#fff" />
        </TouchableOpacity>

        <View style={{ marginLeft: 12 }}>
          <Text style={styles.headerTitle}>Your orders</Text>
          <Text style={styles.headerSub}>
            {ORDERS.length} items
          </Text>
        </View>
      </View>

      <View style={styles.body}>
        <FlatList
          data={ORDERS}
          keyExtractor={(item, index) => index.toString()}
          renderItem={renderItem}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </SafeAreaView>
  );
};

export default MyOrderScreen;

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  header: {
    backgroundColor: GREEN,
    paddingHorizontal: 16,
    paddingTop: 25,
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

  orderLabel: {
    fontSize: 12,
    color: '#777',
  },

  orderId: {
    fontSize: 14,
    fontWeight: '700',
    marginVertical: 4,
  },

  statusContainer: {
    backgroundColor: '#1fa24a',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    alignSelf: 'flex-start',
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