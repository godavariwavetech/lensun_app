import { useNavigation } from '@react-navigation/native';
import React, { useRef, useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  SafeAreaView,
  ScrollView,
  Alert,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useDispatch, useSelector } from 'react-redux';

import LocationService from '../utils/LocationService';
import {
  postCustomerAddress,
  clearAddressState,
} from '../redux/addressSlice';
import ScreenLoader from '../components/ScreenLoader';

const GREEN = '#1fa24a';

const DEFAULT_REGION = {
  latitude: 12.98095,
  longitude: 77.62822,
  latitudeDelta: 0.01,
  longitudeDelta: 0.01,
};

const AddressScreen = () => {
  const navigation = useNavigation();
  const mapRef = useRef(null);
  const dispatch = useDispatch();

  /* ================= REDUX ================= */
  const { loading, address, error } = useSelector(state => state.address);
  const customer = useSelector(state => state.Auth?.customer);
  const warehouse = useSelector(state => state.warehouse?.warehouses);
  const mobileNumber = useSelector(state => state.Auth?.mobile);

  /* ================= MAP STATE ================= */
  const [locationRegion, setLocationRegion] = useState(DEFAULT_REGION);
  const [markerPosition, setMarkerPosition] = useState({
    latitude: DEFAULT_REGION.latitude,
    longitude: DEFAULT_REGION.longitude,
  });

  /* ================= INPUT STATES ================= */
  const [receiverName, setReceiverName] = useState('');
  const [houseDetails, setHouseDetails] = useState('');
  const [fullAddress, setFullAddress] = useState('');
  const[mobile,setMobile]=useState('')
  const [addressType, setAddressType] = useState('Home');

  /* ================= Locate Me ================= */
  const locateMe = async () => {
    try {
      const currentLocation = await LocationService.getLocation();

      const newRegion = {
        latitude: currentLocation.coords.latitude,
        longitude: currentLocation.coords.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      };

      setLocationRegion(newRegion);
      setMarkerPosition({
        latitude: currentLocation.coords.latitude,
        longitude: currentLocation.coords.longitude,
      });
      mapRef.current?.animateToRegion(newRegion, 800);
    } catch (err) {
      Alert.alert('Location Error', 'Unable to fetch current location');
    }
  };

  /* ================= Marker Drag ================= */
  const onMarkerDragEnd = event => {
    const { latitude, longitude } = event.nativeEvent.coordinate;
    setMarkerPosition({ latitude, longitude });
    setLocationRegion({
      ...locationRegion,
      latitude,
      longitude,
    });
  };

  /* ================= Map Region Change ================= */
  const onRegionChangeComplete = region => {
    setLocationRegion(region);
    setMarkerPosition({
      latitude: region.latitude,
      longitude: region.longitude,
    });
  };

  /* ================= SAVE ADDRESS ================= */
  const handleSaveAddress = () => {
    if (!receiverName || !houseDetails || !fullAddress) {
      Alert.alert('Missing Info', 'Please fill all address fields');
      return;
    }

    const customerId = customer?.id || customer?.customer_id || 2;
    const locationId = warehouse?.id || warehouse?.location_id || 7;
    const customer_mobile_number =mobile || customer?.customer_mobile_number || mobileNumber || '';

    if (!customer_mobile_number) {
      Alert.alert('Error', 'Mobile number is required');
      return;
    }

    const payload = {
      customer_name: receiverName,
      customer_mobile_number: mobile,
      address_type: addressType,
      full_address: fullAddress,
      short_address: houseDetails,
      customer_latitude: markerPosition.latitude.toString(),
      customer_longitude: markerPosition.longitude.toString(),
      location_id: locationId,
      customer_id: customerId,
      city_name: warehouse?.city_name || 'City',
      location_name: warehouse?.location_name || 'Location',
    };

    dispatch(postCustomerAddress(payload));
  };

  /* ================= HANDLE SUCCESS / ERROR ================= */
  useEffect(() => {
    if (address) {
      Alert.alert('Success', 'Address saved successfully', [
        {
          text: 'OK',
          onPress: () => {
            dispatch(clearAddressState());
            navigation.navigate('Home');
          },
        },
      ]);
    }

    else if (error) {
      const errorMessage = 
        error?.message || 
        error?.error || 
        (typeof error === 'string' ? error : 'Failed to save address');
      Alert.alert('Error', errorMessage, [
        {
          text: 'OK',
          onPress: () => {
            dispatch(clearAddressState());
          },
        },
      ]);
    }
  }, [address, error, dispatch, navigation]);

  if (loading) {
    return <ScreenLoader message="Saving address..." color={GREEN} />;
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* ================= MAP ================= */}
      <View style={styles.mapWrapper}>
        <MapView
          ref={mapRef}
          provider={PROVIDER_GOOGLE}
          style={styles.map}
          initialRegion={DEFAULT_REGION}
          onRegionChangeComplete={onRegionChangeComplete}
        >
          <Marker
            coordinate={markerPosition}
            
            draggable
            onDragEnd={onMarkerDragEnd}
          />
        </MapView>

        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color="#000" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.locateBtn} onPress={locateMe}>
          <MaterialIcons name="my-location" size={18} color="#fff" />
          <Text style={styles.locateText}>Locate Me</Text>
        </TouchableOpacity>
      </View>

      {/* ================= CONTENT ================= */}
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        <Text style={styles.infoTitle}>Add Detailed Address</Text>
        <Text style={styles.infoSub}>
          A detailed address will help our delivery partner reach your doorstep
          easily
        </Text>

        {/* Save As */}
        <Text style={styles.saveAs}>Save as</Text>
        <View style={styles.saveRow}>
          {['Home', 'Work', 'Friends & Family'].map(type => (
            <TouchableOpacity
              key={type}
              onPress={() => setAddressType(type)}
              style={[
                styles.saveChip,
                addressType === type && styles.activeSave,
              ]}
            >
              <Text
                style={[
                  styles.saveChipText,
                  addressType === type && styles.activeSaveText,
                ]}
              >
                {type}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Inputs */}
        <TextInput
          placeholder="Receiver Name"
          style={styles.input}
          value={receiverName}
          onChangeText={setReceiverName}
          autoCapitalize="words"
          placeholderTextColor={'#000'}
        /> 
        <TextInput
          placeholder="Phone Number"
          style={styles.input}
          value={mobile}
          onChangeText={setMobile}
          autoCapitalize="words"
          placeholderTextColor={'#000'}
        />

        <TextInput
          placeholder="House / Flat / Landmark"
          style={styles.input}
          value={houseDetails}
          onChangeText={setHouseDetails}
          autoCapitalize="sentences"
          placeholderTextColor={'#000'}

        />

        <TextInput
          placeholder="Full Address"
          style={[styles.input, styles.fullAddressInput]}
          value={fullAddress}
          onChangeText={setFullAddress}
          multiline
          numberOfLines={4}
          textAlignVertical="top"
          autoCapitalize="sentences"
          placeholderTextColor={'#000'}

        />
      </ScrollView>

      {/* ================= FOOTER ================= */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.saveBtn, loading && styles.saveBtnDisabled]}
          disabled={loading}
          onPress={handleSaveAddress}
        >
          <Text style={styles.saveBtnText}>
            {loading ? 'Saving...' : 'Save Address'}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  mapWrapper: {
    height: 300,
    position: 'relative',
  },
  map: {
    width: '100%',
    height: '100%',
  },
  backBtn: {
    position: 'absolute',
    top: 12,
    left: 12,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    zIndex: 1,
  },
  locateBtn: {
    position: 'absolute',
    bottom: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: GREEN,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    zIndex: 1,
  },
  locateText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 6,
  },
  content: {
    padding: 20,
    paddingBottom: 100,
  },
  infoTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#000',
    marginBottom: 8,
  },
  infoSub: {
    fontSize: 14,
    color: '#666',
    marginBottom: 24,
    lineHeight: 20,
  },
  saveAs: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginBottom: 12,
  },
  saveRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 24,
    gap: 12,
  },
  saveChip: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#f5f5f5',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  activeSave: {
    backgroundColor: GREEN,
    borderColor: GREEN,
  },
  saveChipText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  activeSaveText: {
    color: '#fff',
    fontWeight: '600',
  },
  input: {
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: '#000',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    marginBottom: 16,
  },
  fullAddressInput: {
    minHeight: 100,
    paddingTop: 14,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 20,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  saveBtn: {
    backgroundColor: GREEN,
    borderRadius: 8,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtnDisabled: {
    opacity: 0.6,
  },
  saveBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default AddressScreen;
