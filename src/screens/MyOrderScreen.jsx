import {useNavigation} from '@react-navigation/native';
import React, {useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
  TouchableOpacity,
  Image,
  StatusBar,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {useDispatch, useSelector} from 'react-redux';
import {fetchOrderList} from '../redux/orderListSlice';

// const ORDERS = [
//   {
//     id: '20250712210715850',
//     image: require('../assets/atta.png'),

//     status: 'Delivered',
//     dateTime: '12-07-2025 09:07 PM',
//     amount: '₹261.00/-',
//   },
//   {
//     id: '20250712210715850',
//     // image: require('./assets/order2.png'),
//     status: 'Delivered',
//     dateTime: '12-07-2025 09:07 PM',
//     amount: '₹261.00/-',
//   },
//   {
//     id: '20250712210715850',
//     // image: require('./assets/order3.png'),
//     status: 'Delivered',
//     dateTime: '12-07-2025 09:07 PM',
//     amount: '₹261.00/-',
//   },
// ];

const MyOrderScreen = () => {

  const address=useSelector(state=>state?.orderList?.orders)
  console.log(address,'aaaaaaaaaaaaaaaaaaaaadddddddddddddddddddddddddddddddrrrrrrrrrrrrrrrrrreeeeeeesssssssssssss')
  const dispatch = useDispatch();

  const customerId = useSelector(state => state?.Auth?.customer.customer_id);

  const ORDERS = useSelector(state => state?.orderList?.orders);
  // console.log(customerId,']]]')
  console.log(ORDERS, '@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@');

  useEffect(() => {
    dispatch(fetchOrderList({customer_id: customerId}));
  }, [customerId]);

  const navigation = useNavigation();
  const renderItem = ({item}) => (
    
    <View style={styles.card}>
      <Image source={{uri:item.order_image}} style={styles.productImage} />

      <View style={styles.cardContent}>
        <Text style={styles.orderIdLabel}>Order ID:</Text>
        <Text style={styles.orderId}>#{item.order_id}</Text>

        <View style={styles.statusRow}>
          <View style={styles.statusBadge}>
            <Ionicons name="checkmark" size={14} color="#fff" />
            <Text
              style={[
                styles.statusText,
                item.order_status === 0 ? styles.undelivered : styles.delivered,
              ]}>
              {item.order_status === 0 ? 'Undelivered' : 'Delivered'}
            </Text>
          </View>
        </View>

        <View style={styles.metaRow}>
          <View>
            <Text style={styles.metaLabel}>Date & Time:</Text>
            <Text style={styles.metaValue}>{item.order_date_time}</Text>
          </View>

          <View
            style={{
              position: 'absolute',
              left: 240,
              zIndex: 1000,
            }}>
            <Text style={styles.metaLabel}>Total Amount:</Text>
            <Text style={styles.metaValue}>{item.total_amount}</Text>
          </View>
        </View>

        <TouchableOpacity
          onPress={() => {
            navigation.navigate('OrderDetails',{orderId:item.order_id,Uniqueid:item.id,address});
          }}
          style={styles.viewDetails}>
          <Text style={styles.viewDetailsText}>View details</Text>
          <Ionicons name="chevron-forward" size={16} color="#1fa24a" />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1fa24a" />

      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color="#fff" />
        </TouchableOpacity>

        <View>
          <Text style={styles.headerTitle}>Your orders</Text>
          <Text style={styles.headerSub}>{ORDERS.length}</Text>
        </View>
      </View>

      {/* LIST */}
      <FlatList
        data={ORDERS}
        keyExtractor={(item, index) => index.toString()}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
};

export default MyOrderScreen;
const GREEN = '#008314';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },

  header: {
    backgroundColor: GREEN,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingTop: 50,
  },
  headerTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
  headerSub: {
    color: '#e6ffe9',
    fontSize: 13,
    marginTop: 2,
  },

  list: {
    padding: 14,
  },

  card: {
    backgroundColor: '#fff',
    borderRadius: 14,
    flexDirection: 'row',
    padding: 12,
    marginBottom: 14,
    elevation: 2,
  },

  productImage: {
    width: 70,
    height: 70,
    borderRadius: 8,
    marginRight: 12,
  },

  cardContent: {
    flex: 1,
  },

  orderIdLabel: {
    fontSize: 12,
    color: '#777',
  },
  orderId: {
    fontWeight: '700',
    marginBottom: 6,
  },

  statusRow: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  statusBadge: {
    flexDirection: 'row',
    // backgroundColor: GREEN,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    alignItems: 'center',
  },
   statusText: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
    overflow: 'hidden',
  },
  undelivered: {
    backgroundColor: '#E53935', // red
  },
  delivered: {
    backgroundColor: '#43A047', // green
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
    position: 'absolute',
    top: 80,
    left: -80,
  },
  metaLabel: {
    fontSize: 12,
    color: '#777',
  },
  metaValue: {
    fontSize: 13,
    fontWeight: '600',
  },

  viewDetails: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',

    paddingVertical: 10,
    backgroundColor: '#F5F5F5',
    borderRadius: 10,
    marginTop: 60,
    marginLeft: -80,
    marginBottom: 10,
  },
  viewDetailsText: {
    color: '#000',
    fontWeight: '600',
    marginRight: 6,
  },
});
