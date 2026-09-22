import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  TextInput,
  StatusBar,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {useDispatch, useSelector} from 'react-redux';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {fetchCoupons, applyCoupon} from '../redux/CouponSlice';
import SkeletonLoader from '../components/SkeletonLoader';
import Icon from 'react-native-vector-icons/Ionicons';
import {AppAlert} from '../components/AppAlert';

const CouponScreen = ({route, navigation}) => {
  const dispatch = useDispatch();
  const insets = useSafeAreaInsets();
  const {location_id, grandTotal, customerId} = route.params;

  const {coupons, loading} = useSelector(state => state.coupon);
  const [couponCode, setCouponCode] = useState('');

  useEffect(() => {
    if (location_id) {
      dispatch(fetchCoupons({location_id, customer_id: customerId}));
    }
  }, [location_id]);

  const handleApply = coupon => {
    if (grandTotal >= coupon?.coupon_max_price_limit) {
      dispatch(applyCoupon(coupon));
      navigation.goBack();
    } else {
      AppAlert.alert(
        'Minimum Order Not Reached',
        `This coupon works on orders of ₹${coupon?.coupon_max_price_limit} or more. Add a few more items to use it.`,
        undefined,
        {type: 'warning'},
      );
    }
  };

  const [filteredCoupons, setFilteredCoupons] = useState([]);

  useEffect(() => {
    setFilteredCoupons(coupons);
  }, [coupons]);

  const handleSearch = text => {
    setCouponCode(text);

    if (text.trim() === '') {
      setFilteredCoupons(coupons);
      return;
    }

    const filtered = coupons.filter(c =>
      c.coupon_name.toLowerCase().includes(text.toLowerCase()),
    );

    setFilteredCoupons(filtered);
  };

  // {===========secret coupon============}
  const handleManualApply = () => {
    if (!couponCode.trim()) {
      AppAlert.alert(
        'Enter a Coupon Code',
        'Please type a coupon code to apply.',
        undefined,
        {type: 'warning'},
      );
      return;
    }

    const foundCoupon = coupons.find(
      c => c.coupon_name.toLowerCase() === couponCode.toLowerCase(),
    );

    if (!foundCoupon) {
      AppAlert.alert(
        'Invalid Coupon',
        "This coupon code isn't valid. Please check the code and try again.",
        undefined,
        {type: 'error'},
      );
      return;
    }

    if (grandTotal < foundCoupon.coupon_max_price_limit) {
      AppAlert.alert(
        'Minimum Order Not Reached',
        `This coupon works on orders of ₹${foundCoupon.coupon_max_price_limit} or more. Add a few more items to use it.`,
        undefined,
        {type: 'warning'},
      );
      return;
    }

    dispatch(applyCoupon(foundCoupon));
    navigation.goBack();
  };

  const renderCoupon = ({item, index}) => (
    <View style={styles.card}>
      {/* Top Brand Strip */}
      <View style={styles.topStrip}>
        <Icon name="cash-outline" size={22} color="#ffff" />

        <Text style={styles.brandText}> {item.coupon_name}</Text>
      </View>

      {/* Discount Section */}
      <View style={styles.discountRow}>
        <View>
          <Text style={styles.discountText}>
            Flat UpTo {item.coupon_percentage}% Off
          </Text>

          {/* <Text style={styles.couponCode}>
            
          </Text> */}

          <Text style={styles.description}>{item.coupon_description}</Text>
        </View>

        <TouchableOpacity
          style={styles.applyButton}
          onPress={() => handleApply(item)}>
          <Text style={styles.applyText}>Apply</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F6F6F6" />

      {/* Header */}
      <View style={[styles.header, {paddingTop: insets.top || 14}]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Coupons</Text>

        <View style={{width: 24}} />
      </View>

      {loading ? (
        <SkeletonLoader type="couponCard" count={4} />
      ) : (
        <>
          {/* Coupon Input */}
          <View style={styles.inputContainer}>
            <TextInput
              placeholder="Enter coupon code"
              placeholderTextColor="#888"
              style={styles.input}
              value={couponCode}
              onChangeText={handleSearch}
            />

            <TouchableOpacity
              style={styles.inputApplyBtn}
              onPress={handleManualApply}>
              <Text style={styles.inputApplyText}>Apply</Text>
            </TouchableOpacity>
          </View>

          {/* Coupon List */}
          <FlatList
            data={filteredCoupons}
            keyExtractor={item => item.id.toString()}
            renderItem={renderCoupon}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{padding: 16}}
          />
        </>
      )}
    </View>
  );
};

export default CouponScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F6F6F6',
  },

  /* Header */

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: '#fff',
    elevation: 2,
  },

  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#000',
  },

  /* Coupon Input */

  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    margin: 16,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    borderRadius: 12,
    backgroundColor: '#fff',
    paddingHorizontal: 12,
    height: 48,
  },

  input: {
    flex: 1,
    fontSize: 15,
  },

  inputApplyBtn: {
    backgroundColor: '#FF7A00',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 8,
  },

  inputApplyText: {
    color: '#fff',
    fontWeight: '600',
  },

  /* Coupon Card */

  card: {
    backgroundColor: '#fff',
    borderRadius: 18,
    marginBottom: 16,
    overflow: 'hidden',
    elevation: 3,
  },
  topStrip: {
    flex: 1,
    flexDirection: 'row', // makes items side by side
    alignItems: 'center', // vertical center
    justifyContent: 'center', // horizontal center
    backgroundColor: '#16A34A',
    paddingVertical: 8,
    paddingHorizontal: 24,
  },
  brandText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 20,
  },

  discountRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
    alignItems: 'center',
  },

  discountText: {
    fontSize: 22,
    fontWeight: '800',
    color: '#000',
  },

  couponCode: {
    fontSize: 16,
    fontWeight: '700',
    marginTop: 4,
  },

  description: {
    fontSize: 13,
    color: '#666',
    marginTop: 4,
    width: 220,
  },

  applyButton: {
    backgroundColor: '#FF7A00',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
  },

  applyText: {
    color: '#fff',
    fontWeight: '700',
  },
});
