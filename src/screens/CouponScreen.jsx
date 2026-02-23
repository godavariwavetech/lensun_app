import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Alert,
  SafeAreaView,
  TextInput,
  StatusBar,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCoupons, applyCoupon } from '../redux/CouponSlice';
import SkeletonLoader from '../components/SkeletonLoader';

const CouponScreen = ({ route, navigation }) => {
  const dispatch = useDispatch();
  const { location_id, grandTotal } = route.params;

  const { coupons, loading } = useSelector(state => state.coupon);
  const [couponCode, setCouponCode] = useState('');

  useEffect(() => {
    if (location_id) {
      dispatch(fetchCoupons({ location_id }));
    }
  }, [location_id]);

  const handleApply = coupon => {
    if (grandTotal >= coupon?.coupon_max_price_limit) {
      dispatch(applyCoupon(coupon));
      navigation.goBack();
    } else {
      Alert.alert(
        `Minimum order should be ₹${coupon?.coupon_max_price_limit} to claim this offer`
      );
    }
  };

  const renderCoupon = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.rowTop}>
        <View style={styles.leftSection}>
          <View style={styles.saveBadge}>
            <Text style={styles.saveText}>
              Save Upto ₹ {item.coupon_upto_price}
            </Text>
          </View>

          <Text style={styles.couponCode}>
            {item.coupon_name}
          </Text>
        </View>

        <TouchableOpacity onPress={() => handleApply(item)}>
          <Text style={styles.applyBtn}>Apply</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.description}>
        {item.coupon_description}
      </Text>
{/* 
      <TouchableOpacity style={styles.detailsRow}>
        <Text style={styles.detailsText}>Details</Text>
        <Ionicons name="chevron-down" size={16} color="#0A8F2F" />
      </TouchableOpacity> */}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F3F3F3" />

      {/* Header – always visible */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Available Offers</Text>

        <View style={{ width: 24 }} />
      </View>

      {/* Content – skeleton only when API loading */}
      {loading ? (
        <SkeletonLoader type="couponCard" count={4} />
      ) : (
        <>
          {/* Coupon Input */}
          <View style={styles.inputContainer}>
            <TextInput
              placeholder="Enter coupon code"
              placeholderTextColor="#999"
              style={styles.input}
              value={couponCode}
              onChangeText={setCouponCode}
            />

            <TouchableOpacity style={styles.inputApplyBtn}>
              <Text style={styles.inputApplyText}>Apply</Text>
            </TouchableOpacity>
          </View>

          {/* Coupon List */}
          <FlatList
            data={coupons}
            keyExtractor={item => item.id.toString()}
            renderItem={renderCoupon}
            contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 8 }}
            showsVerticalScrollIndicator={false}
          />
        </>
      )}
    </SafeAreaView>
  );
};

export default CouponScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F3F3',
  },

  /* Header */
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: '#F3F3F3',
    borderBottomWidth: 0.5,
    borderColor: '#DDD',
    paddingTop:30
  },

  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#333',
  },

  /* Input */
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginTop: 18,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#CDE7D6',
    borderRadius: 14,
    backgroundColor: '#fff',
    paddingHorizontal: 14,
    height: 52,
  },

  input: {
    flex: 1,
    fontSize: 15,
    color: '#000',
  },

  inputApplyBtn: {
    backgroundColor: '#0A8F2F',
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 8,
  },

  inputApplyText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },

  /* Coupon Card */
  card: {
    backgroundColor: '#ECECEC',
    borderRadius: 18,
    padding: 18,
    marginBottom: 16,
  },

  rowTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },

  saveBadge: {
    backgroundColor: '#0A8F2F',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 8,
    marginRight: 12,
  },

  saveText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 13,
  },

  couponCode: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000',
  },

  description: {
    marginTop: 10,
    fontSize: 15,
    color: '#444',
  },

  detailsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },

  detailsText: {
    fontSize: 14,
    fontWeight: '600',
    marginRight: 4,
    color: '#333',
  },

  applyBtn: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0A8F2F',
  },
});
