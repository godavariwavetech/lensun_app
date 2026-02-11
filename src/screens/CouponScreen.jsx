import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCoupons, applyCoupon } from '../redux/CouponSlice';

const CouponScreen = ({ route, navigation }) => {
  const dispatch = useDispatch();

  // ✅ get location_id properly
  const { location_id } = route.params;

  // ✅ coupons is an ARRAY
  const { coupons, loading } = useSelector(state => state.coupon);

  useEffect(() => {
    if (location_id) {
      dispatch(fetchCoupons({ location_id }));
    }
  }, [dispatch, location_id]);

  const handleApply = coupon => {
    dispatch(applyCoupon(coupon));
    navigation.goBack(); // or close modal
  };

  const renderCoupon = ({ item }) => (
    <View style={styles.card}>
      {/* LEFT ICON */}
      <View style={styles.iconBox}>
        <Icon name="pricetag" size={22} color="#0A8F2F" />
      </View>

      {/* COUPON DETAILS */}
      <View style={styles.content}>
        <Text style={styles.couponName}>
          {item.coupon_name} • {item.coupon_percentage}% OFF
        </Text>

        <Text style={styles.description}>
          {item.coupon_description} • Upto ₹{item.coupon_upto_price}
        </Text>

        <Text style={styles.expiry}>
          Expiry: {item.coupon_expired_date.split('T')[0]}
        </Text>
      </View>

      {/* APPLY BUTTON */}
      <TouchableOpacity
        style={styles.applyBtn}
        onPress={() => handleApply(item)}>
        <Text style={styles.applyText}>APPLY</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={coupons}
        keyExtractor={item => item.id.toString()}
        renderItem={renderCoupon}
        contentContainerStyle={{ padding: 16 }}
        ListEmptyComponent={
          !loading && (
            <Text style={{ textAlign: 'center', color: '#777' }}>
              No coupons available
            </Text>
          )
        }
      />
    </View>
  );
};

export default CouponScreen;
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F6F6F6',
  },

  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 12,
    marginBottom: 12,
    elevation: 2,
    marginTop:19
  },

  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: '#E9F7EF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },

  content: {
    flex: 1,
  },

  couponName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#000',
  },

  description: {
    fontSize: 12,
    color: '#555',
    marginTop: 4,
  },

  expiry: {
    fontSize: 11,
    color: '#888',
    marginTop: 4,
  },

  applyBtn: {
    borderWidth: 1,
    borderColor: '#0A8F2F',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 6,
  },

  applyText: {
    color: '#0A8F2F',
    fontWeight: '700',
    fontSize: 12,
  },
});
