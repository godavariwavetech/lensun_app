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
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useDispatch, useSelector } from 'react-redux';
import { fetchOrderList } from '../redux/orderListSlice';

const GREEN = '#008314';

const MyOrderScreen = () => {
  const dispatch = useDispatch();
  const navigation = useNavigation();

  const customerId = useSelector(
    state => state?.Auth?.customer?.customer_id
  );

  const ORDERS = useSelector(state => state?.orderList?.orders) || [];

  useEffect(() => {
    if (customerId) {
      dispatch(fetchOrderList({ customer_id: customerId }));
    }
  }, [customerId]);

  const isEmpty = ORDERS.length === 0;

  // ------------------- ORDER CARD -------------------
  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <Image source={{ uri: item.order_image }} style={styles.productImage} />

      <View style={styles.cardContent}>
        <Text style={styles.orderIdLabel}>Order ID:</Text>
        <Text style={styles.orderId}>#{item.order_id}</Text>

        <View style={styles.statusRow}>
          <Text
            style={[
              styles.statusText,
              item.order_status === 0
                ? styles.undelivered
                : styles.delivered,
            ]}
          >
            {item.order_status === 0 ? 'Undelivered' : 'Delivered'}
          </Text>
        </View>

        <View style={styles.metaRow}>
          <View>
            <Text style={styles.metaLabel}>Date & Time:</Text>
            <Text style={styles.metaValue}>
              {item.order_date_time}
            </Text>
          </View>

          <View>
            <Text style={styles.metaLabel}>Total Amount:</Text>
            <Text style={styles.metaValue}>
              ₹{item.total_amount}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          onPress={() =>
            navigation.navigate('OrderDetails', {
              orderId: item.order_id,
              Uniqueid: item.id,
            })
          }
          style={styles.viewDetails}
        >
          <Text style={styles.viewDetailsText}>
            View details
          </Text>
          <Ionicons
            name="chevron-forward"
            size={16}
            color="#1fa24a"
          />
        </TouchableOpacity>
      </View>
    </View>
  );

  // ------------------- MAIN RETURN -------------------
  return (
    <View style={styles.container}>
      <StatusBar
        barStyle="light-content"
        backgroundColor={GREEN}
      />

      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
        >
          <Ionicons
            name="arrow-back"
            size={22}
            color="#fff"
          />
        </TouchableOpacity>

        <View>
          <Text style={styles.headerTitle}>
            Your Orders
          </Text>
          <Text style={styles.headerSub}>
            {ORDERS.length} Orders
          </Text>
        </View>
      </View>

      {/* EMPTY STATE */}
      {isEmpty ? (
        <View style={styles.emptyContainer}>
          <Ionicons
            name="receipt-outline"
            size={80}
            color="#ccc"
          />
          <Text style={styles.emptyTitle}>
            No Orders Yet
          </Text>
          <Text style={styles.emptySubText}>
            Looks like you haven't placed any orders.
          </Text>

          <TouchableOpacity
            style={styles.shopButton}
            onPress={() =>
              navigation.navigate('Home')
            }
          >
            <Text style={styles.shopButtonText}>
              Start Shopping
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={ORDERS}
          keyExtractor={(item, index) =>
            index.toString()
          }
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
};

export default MyOrderScreen;

// ------------------- STYLES -------------------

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
    padding: 12,
    marginBottom: 14,
    elevation: 2,
  },

  productImage: {
    width: 70,
    height: 70,
    borderRadius: 8,
    marginBottom: 10,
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
    marginBottom: 10,
  },

  statusText: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
    alignSelf: 'flex-start',
  },

  undelivered: {
    backgroundColor: '#E53935',
  },
  delivered: {
    backgroundColor: '#43A047',
  },

  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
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
  },
  viewDetailsText: {
    color: '#000',
    fontWeight: '600',
    marginRight: 6,
  },

  // -------- EMPTY UI --------

  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 30,
  },

  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginTop: 15,
    color: '#333',
  },

  emptySubText: {
    fontSize: 14,
    color: '#888',
    marginTop: 6,
    textAlign: 'center',
  },

  shopButton: {
    marginTop: 20,
    backgroundColor: GREEN,
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 10,
  },

  shopButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
});