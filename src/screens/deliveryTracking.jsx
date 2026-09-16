import React, {useEffect, useRef} from 'react';
import {View, StyleSheet, Dimensions, Text} from 'react-native';
import MapView, {Marker} from 'react-native-maps';
import MapViewDirections from 'react-native-maps-directions';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {useDispatch, useSelector} from 'react-redux';
import {fetchOrderTracking} from '../redux/orderTrackingSlice';

const {width, height} = Dimensions.get('window');

const GOOGLE_MAPS_APIKEY = 'AIzaSyByo-9q_FBV47m-yTQilQ4eQaP-lumarXk';

const DeliveryTracking = ({route}) => {
  const orderId = route?.params?.orderId;

  const dispatch = useDispatch();
  const mapRef = useRef(null);

  const {trackingData, loading} = useSelector(state => state.orderTracking);


  console.log(trackingData,">>>>>>>>>>>>>>>>>>trackingData")

  /* ================= FETCH TRACKING ================= */

  useEffect(() => {
    if (!orderId) return;

    dispatch(fetchOrderTracking(orderId));

    const interval = setInterval(() => {
      dispatch(fetchOrderTracking(orderId));
    }, 5000);

    return () => clearInterval(interval);
  }, [orderId]);

  /* ================= SAFE LOCATIONS ================= */

  const riderLocation = {
    latitude: Number(trackingData?.data[0]?.delivery_boy_latitude ?? 16.9558),
    longitude: Number(trackingData?.data[0]?.delivery_boy_longitude ?? 81.7927),
  };

  const customerLocation = {
    latitude: Number(trackingData?.data[0]?.order_latitude||0 ),
    longitude: Number(trackingData?.data[0]?.order_longitude||0 ),
  };

  const hasValidRoute =
    riderLocation.latitude &&
    riderLocation.longitude &&
    customerLocation.latitude &&
    customerLocation.longitude;

  /* ================= AUTO FOLLOW RIDER ================= */

  useEffect(() => {
    if (mapRef.current && riderLocation.latitude && riderLocation.longitude) {
      mapRef.current.animateToRegion(
        {
          latitude: riderLocation.latitude,
          longitude: riderLocation.longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        },
        1000,
      );
    }
  }, [riderLocation.latitude, riderLocation.longitude]);

  /* ================= LOADING STATE ================= */

  if (loading && !trackingData) {
    return (
      <View style={styles.loading}>
        <Text>Loading Tracking...</Text>
      </View>
    );
  }

  /* ================= MAP VIEW ================= */

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={styles.map}
        initialRegion={{
          latitude: riderLocation.latitude,
          longitude: riderLocation.longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        }}>

        {/* Rider Marker */}
        <Marker coordinate={riderLocation}>
          <Ionicons name="bicycle" size={32} color="orange" />
        </Marker>

        {/* Customer Marker */}
        <Marker coordinate={customerLocation}>
          <Ionicons name="home" size={32} color="blue" />
        </Marker>

        {/* Google Directions Route */}
        {hasValidRoute && (
          <MapViewDirections
            key={`${riderLocation.latitude}-${riderLocation.longitude}`}
            origin={riderLocation}
            destination={customerLocation}
            apikey={GOOGLE_MAPS_APIKEY}
            strokeWidth={4}
            strokeColor="red"
            optimizeWaypoints
            onError={() => {}}
          />
        )}

      </MapView>
    </View>
  );
};

export default DeliveryTracking;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  map: {
    width: width,
    height: height,
  },

  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});