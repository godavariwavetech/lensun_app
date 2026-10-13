import {CommonActions, useNavigation} from '@react-navigation/native';
import React from 'react';
import {
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import OptimizedImage from '../components/OptimizedImage';

const GREEN = '#069b45';
const DARK_GREEN = '#067637';
const DARK_TEXT = '#111b32';
const MUTED = '#596273';

const money = value => {
  const amount = Number(value);
  return `₹${(Number.isFinite(amount) ? amount : 0).toFixed(2)}`;
};

const OrderPlacedScreen = ({route}) => {
  const navigation = useNavigation();
  const result = route?.params?.res;
  const order = result?.payload || {};
  const submitted = result?.meta?.arg || {};
  const items = Array.isArray(submitted.sub_order_array)
    ? submitted.sub_order_array
    : [];
  const internalOrderId = order.id || order.data?.id;
  const displayOrderId = order.order_id || order.data?.order_id || internalOrderId;
  const address = submitted.delivery_address || order.delivery_address;
  const addressType = submitted.deliveryType;
  const placedAt = order.order_date_time
    ? new Date(order.order_date_time)
    : new Date();
  const placedDate = Number.isNaN(placedAt.getTime()) ? new Date() : placedAt;
  const itemCount = items.reduce(
    (total, item) => total + (Number(item.itemscount) || 0),
    0,
  );

  const showOrder = () => {
    if (internalOrderId) {
      navigation.navigate('OrderDetails', {
        Uniqueid: internalOrderId,
        orderId: displayOrderId,
      });
    } else {
      navigation.navigate('Myorders');
    }
  };

  const trackOrder = () => {
    if (internalOrderId) {
      navigation.navigate('tracking', {orderId: internalOrderId});
    } else {
      navigation.navigate('Myorders');
    }
  };

  const continueShopping = () => {
    navigation.dispatch(
      CommonActions.reset({index: 0, routes: [{name: 'HomeScreen'}]}),
    );
  };

  const extraCharges = [
    ['Platform Fee', submitted.platform_fee],
    ['Tip', submitted.tip_amount],
    ['Surcharge', submitted.surcharges],
    ['Donation', submitted.donation_charges],
    ['GST', submitted.item_total_gst_fee],
  ].filter(([, value]) => Number(value) > 0);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        <View style={styles.successBlock}>
          <View style={styles.successHalo}>
            <View style={styles.successCircle}>
              <Ionicons name="checkmark" size={64} color="#fff" />
            </View>
          </View>
          <Text style={styles.successTitle}>Order Placed Successfully!</Text>
          <Text style={styles.successMessage}>
            Your order has been placed successfully.{'\n'}Thank you for shopping with us!
          </Text>
        </View>

        <View style={[styles.card, styles.orderCard]}>
          <Ionicons name="document-text" size={32} color={GREEN} />
          <View style={styles.orderCardText}>
            <Text style={styles.smallLabel}>Order ID</Text>
            <Text style={styles.orderId} selectable>
              {displayOrderId || 'Confirmed'}
            </Text>
            <Text style={styles.smallLabel}>
              Placed on {placedDate.toLocaleString('en-IN', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
                hour: 'numeric',
                minute: '2-digit',
              })}
            </Text>
          </View>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>Confirmed</Text>
          </View>
        </View>

        {!!address && (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Ionicons name="location" size={29} color={GREEN} />
              <Text style={styles.cardTitle}>Delivery Address</Text>
              {!!addressType && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{addressType}</Text>
                </View>
              )}
            </View>
            <Text style={styles.addressText}>{address}</Text>
          </View>
        )}

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="cart" size={29} color={GREEN} />
            <Text style={styles.cardTitle}>Order Items ({itemCount})</Text>
            <TouchableOpacity
              style={styles.viewAllButton}
              onPress={showOrder}
              accessibilityRole="button">
              <Text style={styles.viewAllText}>View All</Text>
              <Ionicons name="chevron-forward" size={18} color={GREEN} />
            </TouchableOpacity>
          </View>
          {items.map((item, index) => (
            <View
              key={`${item.item_id ?? item.item_name}-${index}`}
              style={[styles.itemRow, index > 0 && styles.itemDivider]}>
              {item.item_image ? (
                <OptimizedImage
                  uri={item.item_image}
                  style={styles.itemImage}
                  resizeMode="contain"
                />
              ) : (
                <View style={styles.itemImageFallback}>
                  <Ionicons name="basket-outline" size={25} color={GREEN} />
                </View>
              )}
              <View style={styles.itemDetails}>
                <Text style={styles.itemName} numberOfLines={1}>
                  {item.item_name || 'Item'}
                </Text>
                {!!item.item_size && (
                  <Text style={styles.itemSize}>{item.item_size}</Text>
                )}
                <Text style={styles.itemPrice}>
                  {money(item.itemsamount ?? item.selling_price)}
                </Text>
              </View>
              <Text style={styles.quantity}>x {item.itemscount || 1}</Text>
            </View>
          ))}
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="receipt" size={29} color={GREEN} />
            <Text style={styles.cardTitle}>Order Summary</Text>
          </View>
          <View style={styles.summaryRows}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Item Total</Text>
              <Text style={styles.summaryValue}>{money(submitted.total_amount)}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Delivery Charge</Text>
              <Text style={styles.summaryValue}>{money(submitted.delivery_charges)}</Text>
            </View>
            {extraCharges.map(([label, value]) => (
              <View style={styles.summaryRow} key={label}>
                <Text style={styles.summaryLabel}>{label}</Text>
                <Text style={styles.summaryValue}>{money(value)}</Text>
              </View>
            ))}
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Discount</Text>
              <Text style={styles.discountValue}>
                - {money(submitted.coupon_amount)}
              </Text>
            </View>
            <View style={styles.totalRow}>
              <Text style={styles.totalText}>Order Total</Text>
              <Text style={styles.totalText}>{money(submitted.grand_total)}</Text>
            </View>
          </View>
          {Number(submitted.total_saving_amount) > 0 && (
            <View style={styles.savingBox}>
              <Ionicons name="pricetag" size={23} color={GREEN} />
              <Text style={styles.savingText}>
                {money(submitted.total_saving_amount)} saved from this order
              </Text>
            </View>
          )}
        </View>

        <TouchableOpacity
          style={styles.primaryButton}
          onPress={trackOrder}
          accessibilityRole="button">
          <Text style={styles.primaryButtonText}>Track Order</Text>
          <Ionicons name="arrow-forward" size={26} color="#fff" />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={continueShopping}
          accessibilityRole="button">
          <Text style={styles.secondaryButtonText}>Continue Shopping</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

export default OrderPlacedScreen;

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#fff'},
  content: {paddingHorizontal: 16, paddingBottom: 32},
  successBlock: {alignItems: 'center', paddingTop: 28, paddingBottom: 26},
  successHalo: {
    width: 116,
    height: 116,
    borderRadius: 58,
    backgroundColor: '#eaf8ef',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  successCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
  },
  successTitle: {
    color: DARK_GREEN,
    fontSize: 24,
    fontWeight: '700',
    textAlign: 'center',
  },
  successMessage: {
    color: MUTED,
    fontSize: 15,
    lineHeight: 23,
    textAlign: 'center',
    marginTop: 6,
  },
  card: {
    borderWidth: 1,
    borderColor: '#e3eee7',
    borderRadius: 16,
    backgroundColor: '#fff',
    padding: 16,
    marginBottom: 12,
  },
  orderCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#f8fcf9',
  },
  orderCardText: {flex: 1, marginLeft: 12},
  smallLabel: {color: MUTED, fontSize: 13},
  orderId: {color: DARK_TEXT, fontSize: 17, fontWeight: '700', marginVertical: 3},
  badge: {
    backgroundColor: '#e5f7eb',
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 9,
    marginLeft: 8,
  },
  badgeText: {color: GREEN, fontSize: 12, fontWeight: '700'},
  cardHeader: {flexDirection: 'row', alignItems: 'center', marginBottom: 10},
  cardTitle: {flex: 1, color: DARK_TEXT, fontSize: 17, fontWeight: '700', marginLeft: 10},
  addressText: {color: MUTED, fontSize: 14, lineHeight: 21, marginLeft: 39},
  viewAllButton: {flexDirection: 'row', alignItems: 'center', marginLeft: 6},
  viewAllText: {color: GREEN, fontSize: 13, fontWeight: '700'},
  itemRow: {flexDirection: 'row', alignItems: 'center', paddingVertical: 8},
  itemDivider: {borderTopWidth: 1, borderTopColor: '#edf0ee'},
  itemImage: {width: 56, height: 56, borderRadius: 10, backgroundColor: '#faf7eb'},
  itemImageFallback: {
    width: 56,
    height: 56,
    borderRadius: 10,
    backgroundColor: '#f0f7f1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemDetails: {flex: 1, marginLeft: 10},
  itemName: {color: DARK_TEXT, fontSize: 14, fontWeight: '600'},
  itemSize: {color: MUTED, fontSize: 12, marginTop: 2},
  itemPrice: {color: DARK_TEXT, fontSize: 13, fontWeight: '700', marginTop: 3},
  quantity: {color: DARK_TEXT, fontSize: 13, marginLeft: 8},
  summaryRows: {marginLeft: 39},
  summaryRow: {flexDirection: 'row', justifyContent: 'space-between', marginVertical: 5},
  summaryLabel: {color: '#343d4d', fontSize: 14},
  summaryValue: {color: DARK_TEXT, fontSize: 14},
  discountValue: {color: GREEN, fontSize: 14},
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    paddingTop: 12,
    marginTop: 10,
  },
  totalText: {color: DARK_TEXT, fontSize: 17, fontWeight: '700'},
  savingBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e8f7ed',
    borderRadius: 10,
    padding: 14,
    marginTop: 18,
  },
  savingText: {color: GREEN, fontSize: 14, fontWeight: '700', marginLeft: 10},
  primaryButton: {
    minHeight: 52,
    borderRadius: 12,
    backgroundColor: GREEN,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    marginTop: 4,
  },
  primaryButtonText: {color: '#fff', fontSize: 18, fontWeight: '700'},
  secondaryButton: {
    minHeight: 52,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },
  secondaryButtonText: {color: GREEN, fontSize: 17, fontWeight: '700'},
});
