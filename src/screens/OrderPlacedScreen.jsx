import {useNavigation} from '@react-navigation/native';
import React, {useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';

const GREEN = '#1fa24a';

const OrderPlacedScreen = ({route}) => {
  const navigation = useNavigation();

  // 🔹 Get data passed from CartScreen
  const data = route?.params ;
  const orderData=route?.params?.res?.payload
  const orderAddress=route?.params?.res?.meta

  console.log(orderAddress,'***************1')
  console.log(orderData,'123//')

  /* ================= AUTO NAVIGATE ================= */
  useEffect(() => {
    const timer = setTimeout(() => {
      navigation.replace('Myorders',{}); // prevent going back
    }, 3000);

    return () => clearTimeout(timer);
  }, [navigation]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.centerContent}>
        {/* SUCCESS ICON */}
        <View style={styles.iconCircle}>
          <Ionicons name="checkmark" size={48} color="#fff" />
        </View>

        {/* ORDER TEXT */}
        <Text style={styles.orderPlacedText}>Order Placed for <Text style={{fontSize:18,fontWeight:600}}>{orderData?.order_id}</Text> </Text>

        <Text style={styles.placeText}>
                   {orderAddress?.arg?.deliveryType}

        </Text>

        {/* ADDRESS */}
        <Text style={styles.addressText}>
          {orderAddress?.arg?.delivery_address}
        </Text>

        {/* SAVINGS */}
        <View style={styles.savingBox}>
          <Ionicons name="pricetag" size={18} color={GREEN} />
          <Text style={styles.savingText}>
            ₹{orderAddress?.arg?.total_saving_amount} saved from this order
          </Text>
        </View>
      </View>
    </View>
  );
};

export default OrderPlacedScreen;

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },

  centerContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },

  iconCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },

  orderPlacedText: {
    fontSize: 14,
    color: '#333',
    marginBottom: 6,
  },

  placeText: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 10,
  },

  addressText: {
    textAlign: 'center',
    fontSize: 13,
    color: '#666',
    lineHeight: 18,
    marginBottom: 28,
  },

  savingBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: GREEN,
    backgroundColor: '#f0faf3',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
  },

  savingText: {
    color: GREEN,
    fontWeight: '600',
    fontSize: 14,
    marginLeft: 6,
  },
});
