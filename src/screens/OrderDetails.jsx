import {useNavigation} from '@react-navigation/native';
import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Image,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import {useDispatch, useSelector} from 'react-redux';
import {fetchOrderDetails} from '../redux/orderDetailsSlice';
import {
  submitProductRating,
  resetProductRating,
} from '../redux/productRatingSlice';
import {submitOrderRating, resetOrderRating} from '../redux/orderRatingSlice';

const GREEN = '#008314';

const OrderDetails = ({route}) => {
  const dispatch = useDispatch();
  const navigation = useNavigation();

  const details = useSelector(state => state?.orderDetails?.items || []);
  // const product_rating=details.map((item)=>item.product_rating)
  // console.log(itemId,"????????????????????????????????????? ")
  console.log(details, '>>>>>>>>>>>>>>>>>>>>>>>>>>Detaisl');
  const productRatingState = useSelector(state => state.productRating);
  const orderRatingState = useSelector(state => state.orderRating);

  const UniqueId = route?.params?.Uniqueid;
  const orderId = route?.params?.orderId;
  const addressList = route?.params?.address || [];

  const filteredAddress = addressList?.find(
    item => item?.order_id?.toString() === orderId?.toString(),
  );

  const savedAmount =
    (filteredAddress?.actual_total_amount || 0) -
    (filteredAddress?.grand_total || 0);

  /* ⭐ STATE */
  const [productRatings, setProductRatings] = useState({});
  const [orderRating, setOrderRating] = useState(0);

  useEffect(() => {
    if (UniqueId) {
      dispatch(fetchOrderDetails({order_id: UniqueId}));
    }
  }, [UniqueId]);

  /* ✅ SUCCESS HANDLING */
  useEffect(() => {
    if (productRatingState.success) {
      Alert.alert('Product rating submitted successfully');

      dispatch(resetProductRating());

      // 🔥 reload order details to get updated rating
      dispatch(fetchOrderDetails({order_id: UniqueId}));
    }
  }, [productRatingState.success]);

  useEffect(() => {
    if (orderRatingState.success) {
      Alert.alert('Order rating submitted successfully');
      dispatch(resetOrderRating());
      setOrderRating(0);
    }
  }, [orderRatingState.success]);

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <StatusBar barStyle="light-content" backgroundColor={GREEN} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={22} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Order Details</Text>
        <View style={{width: 22}} />
      </View>

      {/* Order ID */}
      <View style={styles.orderIdBox}>
        <Text style={styles.orderIdText}>Order ID - {orderId}</Text>
      </View>

      <Text style={styles.itemsCount}>Order Items {details.length}</Text>

      {/* Product List */}
      {details.map(item => {
        const selectedRating =
          productRatings[item.id] || item.product_rating ;

        return (
          <View key={item.id} style={styles.productCard}>
            <View style={styles.productRow}>
              <View style={{flex: 1}}>
                <Text style={styles.productTitle}>{item.item_name}</Text>

                <View style={styles.priceRow}>
                  <Text style={styles.greenPrice}>
                    ₹{item.actualitem_price}
                  </Text>
                  <Text style={styles.strikePrice}>₹{item.item_price}</Text>
                </View>
              </View>

              <Image
                source={{uri: item.item_image}}
                style={styles.productImage}
              />
            </View>

            {/* ⭐ PRODUCT RATING */}
            <View style={styles.ratingRow}>
              {[1, 2, 3, 4, 5].map(star => (
                <TouchableOpacity
                  key={star}
                  onPress={() =>
                    setProductRatings(prev => ({
                      ...prev,
                      [item.id]: star,
                    }))
                  }>
                  <Icon
                    name={star <= selectedRating ? 'star' : 'star-outline'}
                    size={16}
                    color="#FFB400"
                    style={{marginRight: 2}}
                  />
                </TouchableOpacity>
              ))}
            </View>

            {/* Submit Product Rating */}
            <TouchableOpacity
              style={{marginTop: 8}}
              onPress={() => {
                if (!selectedRating) {
                  Alert.alert('Please select rating');
                  return;
                }
                const payload = {
                  id: item.id,
                  product_rating: selectedRating,
                  item_id: item?.item_id,
                };

                dispatch(submitProductRating(payload));
                console.log(payload, '....>>>>>>>>>>>>>>>>>>>>>>>>>>');
              }}>
              <Text
                style={{
                  color: GREEN,
                  fontWeight: '600',
                  justifyContent: 'center',
                  marginLeft: 50,
                  marginRight: 50,
                }}>
                Submit Product Rating
              </Text>
            </TouchableOpacity>
          </View>
        );
      })}

      {/* ORDER RATING */}
      <View style={styles.feedbackCard}>
        <Text style={styles.feedbackPlaceholder}>Feedback on this...</Text>

        <View style={styles.centerStars}>
          {[1, 2, 3, 4, 5].map(star => (
            <TouchableOpacity key={star} onPress={() => setOrderRating(star)}>
              <Icon
                name={star <= orderRating ? 'star' : 'star-outline'}
                size={24}
                color="#FFB400"
                style={{marginHorizontal: 6}}
              />
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity
          onPress={() => {
            if (!orderRating) {
              Alert.alert('Please select rating');
              return;
            }

            dispatch(
              submitOrderRating({
                id: UniqueId,
                order_rating: orderRating,
                order_comments: '',
              }),
            );
          }}>
          <Text
            style={{
              textAlign: 'center',
              marginTop: 8,
              fontSize: 13,
              color: GREEN,
              fontWeight: '600',
            }}>
            Submit Order Rating
          </Text>
        </TouchableOpacity>
      </View>

      <View style={{height: 40}} />
    </ScrollView>
  );
};

export default OrderDetails;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F4F4',
  },

  header: {
    backgroundColor: GREEN,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 50,
    paddingBottom: 20,
  },

  headerTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },

  orderIdBox: {
    backgroundColor: '#fff',
    padding: 16,
    borderBottomWidth: 1,
    borderColor: '#EEE',
  },

  orderIdText: {
    fontSize: 14,
    color: '#444',
  },

  itemsCount: {
    marginLeft: 16,
    marginTop: 10,
    marginBottom: 8,
    fontSize: 14,
    fontWeight: '600',
  },

  productCard: {
    backgroundColor: '#EFEFEF',
    marginHorizontal: 16,
    marginBottom: 14,
    padding: 14,
    borderRadius: 16,
  },

  productRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  productTitle: {
    fontSize: 14,
    fontWeight: '600',
  },

  productImage: {
    width: 70,
    height: 70,
    borderRadius: 12,
  },

  priceRow: {
    flexDirection: 'row',
    marginTop: 8,
  },

  greenPrice: {
    color: GREEN,
    fontWeight: '700',
    marginRight: 8,
  },

  strikePrice: {
    color: '#999',
    textDecorationLine: 'line-through',
  },

  ratingRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 8,
  },

  feedbackCard: {
    backgroundColor: '#EFEFEF',
    margin: 16,
    padding: 16,
    borderRadius: 16,
  },

  feedbackPlaceholder: {
    color: '#777',
  },

  centerStars: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 16,
  },

  rateNowText: {
    textAlign: 'center',
    marginTop: 8,
    color: '#555',
  },

  sectionTitle: {
    marginLeft: 16,
    marginTop: 10,
    marginBottom: 6,
    fontWeight: '600',
  },

  infoCard: {
    backgroundColor: '#EFEFEF',
    marginHorizontal: 16,
    padding: 16,
    borderRadius: 16,
    marginBottom: 14,
  },

  label: {
    fontSize: 12,
    color: '#888',
    marginTop: 8,
  },

  value: {
    fontSize: 14,
    fontWeight: '500',
  },

  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },

  statusIcon: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: GREEN,
    marginRight: 10,
  },

  statusText: {
    fontSize: 14,
  },

  billRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 6,
  },

  savedBadge: {
    backgroundColor: GREEN,
    color: '#fff',
    fontSize: 12,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
});
