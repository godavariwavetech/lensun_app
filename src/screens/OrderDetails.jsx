import { useNavigation } from '@react-navigation/native';
import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  FlatList,
  Image,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useDispatch, useSelector } from 'react-redux';
import { fetchOrderDetails } from '../redux/orderDetailsSlice';

const OrderDetails = ({ route }) => {
  const dispatch = useDispatch();
  const navigation = useNavigation();

  const details = useSelector(state => state?.orderDetails?.items);

  const UniqueId = route?.params?.Uniqueid;
  const orderId = route?.params?.orderId;
  const getAddress=route?.params?.address
  console.log(getAddress,"**\\|||||||||||||||||||||||||||||||||||||||||||||||||||||")
  const filteredAddress = getAddress?.find(
  item => item?.order_id?.toString() === orderId?.toString()
);
const savedAmount=(filteredAddress.actual_total_amount)-(filteredAddress.grand_total)


  useEffect(() => {
    if (UniqueId) {
      dispatch(fetchOrderDetails({ order_id: UniqueId }));
    }
  }, [dispatch, UniqueId]);

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <StatusBar barStyle="dark-content" backgroundColor="#008314" />

      {/* ================= HEADER ================= */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={22} color="#f8f0f0" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Order Details</Text>
        <View style={{ width: 22 }} />
      </View>

      {/* ================= ORDER ID ================= */}
      <View style={styles.section}>
        <Text style={styles.orderId}>orderid-{orderId}</Text>
      </View>

      {/* ================= PRODUCT LIST ================= */}
      <FlatList
        data={details}
        keyExtractor={(item, index) =>
          item?.id ? item.id.toString() : index.toString()
        }
        scrollEnabled={false}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.productRow}>
              <Image
                source={{ uri: item.item_image }}
                style={styles.productImage}
                resizeMode="contain"
              />

              <View style={styles.productInfo}>
                <Text style={styles.productName}>{item.item_name}</Text>

                <View style={styles.priceRow}>
                  <Text style={styles.finalPrice}>
                    ₹{item.actualitem_price}
                  </Text>
                  <Text style={styles.originalPrice}>
                    ₹{item.item_price}
                  </Text>
                </View>
              </View>
            </View>

            <TouchableOpacity
              onPress={() => navigation.navigate('trackOrder')}
              style={styles.feedbackBtn}>
              <Text style={styles.feedbackText}>Track the order</Text>
            </TouchableOpacity>
          </View>
        )}
        ListEmptyComponent={() => (
          <View style={{ padding: 20 }}>
            <Text style={{ textAlign: 'center', color: '#777' }}>
              No items found for this order
            </Text>
          </View>
        )}
      />

      {/* ================= SHIPPING DETAILS ================= */}
      <Text style={styles.sectionTitle}>Shipping Details</Text>
      <View style={styles.card}>
        <Text style={styles.boldText}>{filteredAddress?.customer_name}</Text>
        <Text style={styles.normalText}>{filteredAddress?.customer_mobile_number}</Text>
   

        <Text style={styles.addressText}>
          {filteredAddress.delivery_address}
        </Text>
      </View>

      {/* ================= BILL DETAILS ================= */}
      <Text style={styles.sectionTitle}>Bill details</Text>
      <View style={styles.card}>
        <View style={styles.billRow}>
          <Text style={styles.billLabel}>Items total</Text>
          <Text style={styles.billValue}>₹{filteredAddress.actual_total_amount}</Text>
        </View>

        <View style={styles.billRow}>
          <Text style={styles.billLabel}>Saved</Text>
          <Text style={styles.savedText}>₹{savedAmount}</Text>
        </View>

        <View style={styles.billRow}>
          <Text style={styles.billLabel1}>Coupon OFF</Text>
          <Text style={styles.discountText}>-₹{filteredAddress.coupon_amount}</Text>
        </View>

        <View style={styles.billRow}>
          <Text style={styles.billLabel}>Delivery charge</Text>
          <Text style={styles.freeText}>{filteredAddress.delivery_charges}</Text>
        </View>

        <View style={styles.billRow}>
          <Text style={styles.billLabel}>Handling charge</Text>
          <Text style={styles.billValue}>₹{filteredAddress.handling_charges}</Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.billRow}>
          <Text style={styles.grandLabel}>Grand total</Text>
          <Text style={styles.grandValue}>₹{filteredAddress.grand_total}</Text>
        </View>
      </View>

      <View style={{ height: 30 }} />
    </ScrollView>
  );
};

export default OrderDetails;
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F6F6F6',
  },

  /* ================= HEADER ================= */
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 40,
    paddingBottom: 30,
    backgroundColor: '#008314',
    justifyContent: 'space-between',
  },

  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
  },

  /* ================= ORDER ID ================= */
  section: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },

  orderId: {
    fontSize: 13,
    color: '#555',
  },

  /* ================= CARD ================= */
  card: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 14,
    borderRadius: 12,
    elevation: 2,
  },

  /* ================= PRODUCT LIST ================= */
  productRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  productImage: {
    width: 80,
    height: 80,
    borderRadius: 10,
    backgroundColor: '#F2F2F2',
  },

  productInfo: {
    flex: 1,
    marginLeft: 12,
  },

  productproductName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#000',
  },

  productDesc: {
    fontSize: 13,
    color: '#666',
    marginTop: 4,
  },

  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },

  finalPrice: {
    fontSize: 16,
    fontWeight: '700',
    color: '#000',
    marginRight: 8,
  },

  originalPrice: {
    fontSize: 14,
    color: '#999',
    textDecorationLine: 'line-through',
  },

  /* ================= TRACK ORDER BUTTON ================= */
  feedbackBtn: {
    marginTop: 14,
    alignSelf: 'center',
    backgroundColor: '#0A8F2F',
    paddingHorizontal: 22,
    paddingVertical: 10,
    borderRadius: 24,
    elevation: 2,
  },

  feedbackText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },

  /* ================= SECTION TITLES ================= */
  sectionTitle: {
    marginHorizontal: 16,
    marginBottom: 6,
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },

  /* ================= SHIPPING ================= */
  boldText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
  },

  normalText: {
    fontSize: 13,
    color: '#555',
    marginTop: 2,
  },

  addressText: {
    fontSize: 13,
    color: '#555',
    marginTop: 6,
    lineHeight: 18,
  },

  /* ================= BILL DETAILS ================= */
  billRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 6,
  },

  billLabel: {
    fontSize: 14,
    color: '#444',
  },

  billLabel1: {
    fontSize: 14,
    color: '#00A218',
    fontWeight: '600',
  },

  billValue: {
    fontSize: 14,
    color: '#000',
    fontWeight: '500',
  },

  savedText: {
    color: '#2E7D32',
    fontWeight: '600',
  },

  discountText: {
    color: '#D32F2F',
    fontWeight: '600',
  },

  freeText: {
    color: '#005EB8',
    fontWeight: '600',
  },

  divider: {
    height: 1,
    backgroundColor: '#EEE',
    marginVertical: 10,
  },

  grandLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: '#000',
  },

  grandValue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#000',
  },
});
