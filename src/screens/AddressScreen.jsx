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
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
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

const GOOGLE_API_KEY = 'AIzaSyByo-9q_FBV47m-yTQilQ4eQaP-lumarXk';

const DEFAULT_REGION = {
  latitude: 16.9891,
  longitude: 81.7785,
  latitudeDelta: 0.01,
  longitudeDelta: 0.01,
};

const AddressScreen = () => {
  const navigation = useNavigation();
  const mapRef = useRef(null);
  const scrollRef = useRef(null);
  const dispatch = useDispatch();

  /* Auto-scroll the focused input above the keyboard instead of
     leaving it hidden and expecting the user to scroll manually. */
  const scrollInputIntoView = event => {
    scrollRef.current?.scrollResponderScrollNativeHandleToKeyboard(
      event.target,
      40,
      true,
    );
  };

  const { loading, address, error } = useSelector(state => state.address);
  const customer = useSelector(state => state.Auth?.customer);
  const warehouse = useSelector(state => state.warehouse?.warehouses);
  const mobileNumber = useSelector(state => state.Auth?.mobile);

  const [locationRegion, setLocationRegion] = useState(DEFAULT_REGION);
  const [markerPosition, setMarkerPosition] = useState({
    latitude: DEFAULT_REGION.latitude,
    longitude: DEFAULT_REGION.longitude,
  });

  const [receiverName, setReceiverName] = useState('');
  const [houseDetails, setHouseDetails] = useState('');
  const [fullAddress, setFullAddress] = useState('');
  const [mobile, setMobile] = useState('');
  const [addressType, setAddressType] = useState('Home');

  /* NEW STATE FOR OTHER ADDRESS TYPE */
  const [customAddressType, setCustomAddressType] = useState('');

  /* ================= REVERSE GEOCODING ================= */

  const fetchAddressFromCoords = async (latitude, longitude) => {
    try {
      const response = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${GOOGLE_API_KEY}`
      );

      const data = await response.json();

      if (data.results && data.results.length > 0) {
        const addressResult = data.results[0];
        setFullAddress(addressResult.formatted_address);
      }
    } catch (err) {
      console.log('Reverse Geocode Error:', err);
    }
  };

  /* ================= LOCATE ME ================= */

  const locateMe = async () => {
    try {
      const currentLocation = await LocationService.getLocation();

      const latitude = currentLocation.coords.latitude;
      const longitude = currentLocation.coords.longitude;

      const newRegion = {
        latitude,
        longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      };

      setLocationRegion(newRegion);
      setMarkerPosition({ latitude, longitude });

      mapRef.current?.animateToRegion(newRegion, 800);

      fetchAddressFromCoords(latitude, longitude);
    } catch (err) {
      Alert.alert('Location Error', 'Unable to fetch current location');
    }
  };

  const onMarkerDragEnd = event => {
    const { latitude, longitude } = event.nativeEvent.coordinate;
    setMarkerPosition({ latitude, longitude });
    fetchAddressFromCoords(latitude, longitude);
  };

  const onRegionChangeComplete = region => {
    setLocationRegion(region);
    setMarkerPosition({
      latitude: region.latitude,
      longitude: region.longitude,
    });

    fetchAddressFromCoords(region.latitude, region.longitude);
  };

  /* ================= SAVE ADDRESS ================= */

  const handleSaveAddress = () => {
    if (!receiverName || !houseDetails || !fullAddress || !mobile) {
      Alert.alert('Missing Info', 'Please fill all address fields');
      return;
    }

    if (addressType === 'Other' && !customAddressType) {
      Alert.alert('Address Type', 'Please enter address type');
      return;
    }

    const customerId = customer?.id || customer?.customer_id || 2;
    const locationId = warehouse?.id || warehouse?.location_id || 7;

    const payload = {
      customer_name: receiverName,
      customer_mobile_number: mobile || mobileNumber,
      address_type: addressType === 'Other' ? customAddressType : addressType,
      full_address:houseDetails +" "+ fullAddress,
      short_address: houseDetails,
      customer_latitude: markerPosition.latitude.toString(),
      customer_longitude: markerPosition.longitude.toString(),
      location_id: locationId,
      customer_id: customerId,
      location_name: warehouse?.location_name || 'Location',
    };
    console.log(payload,'>>>>>>>>>>>>>>>>>>>>>>>>>>>>1')

    dispatch(postCustomerAddress(payload));
  };

  /* ================= SUCCESS / ERROR ================= */

  useEffect(() => {
    locateMe();

    if (address) {
      Alert.alert('Success', 'Address saved successfully', [
        {
          text: 'OK',
          onPress: () => {
            dispatch(clearAddressState());
            navigation.navigate('BottomTabs');
          },
        },
      ]);
    } else if (error) {
      Alert.alert('Error', error?.message || 'Failed to save address', [
        {
          text: 'OK',
          onPress: () => dispatch(clearAddressState()),
        },
      ]);
    }
  }, [address, error]);

  if (loading) {
    return <ScreenLoader message="Saving address..." color={GREEN} />;
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View style={{ flex: 1 }}>

            {/* MAP */}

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
                onPress={() => navigation.goBack()}
              >
                <Ionicons name="arrow-back" size={22} color="#000" />
              </TouchableOpacity>

              <TouchableOpacity style={styles.locateBtn} onPress={locateMe}>
                <MaterialIcons name="my-location" size={18} color="#fff" />
                <Text style={styles.locateText}>Locate Me</Text>
              </TouchableOpacity>
            </View>

            {/* FORM */}

            <ScrollView
              ref={scrollRef}
              contentContainerStyle={styles.content}
              keyboardShouldPersistTaps="handled"
            >
              <Text style={styles.infoTitle}>Add Detailed Address</Text>
              <Text style={styles.infoSub}>
                A detailed address helps our delivery partner reach you easily.
              </Text>

              {/* SAVE AS */}

              <Text style={styles.saveAs}>Save as</Text>

              <View style={styles.saveRow}>
                {[
                  { label: 'Home', icon: 'home-outline' },
                  { label: 'Work', icon: 'briefcase-outline' },
                  // { label: 'Friends & Family', icon: 'people-outline' },
                  { label: 'Other', icon: 'people-outline' },
                ].map(item => (
                  <TouchableOpacity
                    key={item.label}
                    onPress={() => setAddressType(item.label)}
                    style={[
                      styles.saveChip,
                      addressType === item.label && styles.activeSave,
                    ]}
                  >
                    <Ionicons
                      name={item.icon}
                      size={16}
                      color={addressType === item.label ? '#fff' : '#555'}
                      style={{ marginRight: 6 }}
                    />

                    <Text
                      style={[
                        styles.saveChipText,
                        addressType === item.label && styles.activeSaveText,
                      ]}
                    >
                      {item.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* SHOW INPUT IF OTHER */}

              {addressType === 'Other' && (
                <TextInput
                  placeholder="Enter address type (Example: Hostel, PG)"
                  style={styles.input}
                  value={customAddressType}
                  onChangeText={setCustomAddressType}
                  onFocus={scrollInputIntoView}
                  placeholderTextColor="#999"
                />
              )}

              <TextInput
                placeholder="Receiver Name"
                style={styles.input}
                value={receiverName}
                onChangeText={setReceiverName}
                onFocus={scrollInputIntoView}
                placeholderTextColor="#999"
              />

              <TextInput
                placeholder="Phone Number"
                style={styles.input}
                value={mobile}
                onChangeText={setMobile}
                keyboardType="phone-pad"
                maxLength={10}
                onFocus={scrollInputIntoView}
                placeholderTextColor="#999"
              />

              <TextInput
                placeholder="House / Flat / Landmark"
                style={styles.input}
                value={houseDetails}
                onChangeText={setHouseDetails}
                onFocus={scrollInputIntoView}
                placeholderTextColor="#999"
              />

              <TextInput
                placeholder="Full Address"
                style={[styles.input, styles.fullAddressInput]}
                value={fullAddress}
                onChangeText={setFullAddress}
                onFocus={scrollInputIntoView}
                multiline
                textAlignVertical="top"
                placeholderTextColor="#999"
              />
            </ScrollView>

            {/* FOOTER */}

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

          </View>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({

  container:{ flex:1, backgroundColor:'#fff' },

  mapWrapper:{ height:280 },

  map:{ width:'100%', height:'100%' },

  backBtn:{
    position:'absolute',
    top:12,
    left:12,
    width:40,
    height:40,
    borderRadius:20,
    backgroundColor:'#fff',
    justifyContent:'center',
    alignItems:'center',
    elevation:5,
  },

  locateBtn:{
    position:'absolute',
    bottom:16,
    right:16,
    flexDirection:'row',
    alignItems:'center',
    backgroundColor:GREEN,
    paddingHorizontal:16,
    paddingVertical:10,
    borderRadius:24,
    elevation:5,
  },

  locateText:{
    color:'#fff',
    fontSize:14,
    fontWeight:'600',
    marginLeft:6,
  },

  content:{
    padding:20,
    paddingBottom:140,
  },

  infoTitle:{
    fontSize:20,
    fontWeight:'700',
    marginBottom:8,
  },

  infoSub:{
    fontSize:14,
    color:'#666',
    marginBottom:24,
  },

  saveAs:{
    fontSize:16,
    fontWeight:'600',
    marginBottom:12,
  },

  saveRow:{
    flexDirection:'row',
    flexWrap:'wrap',
    marginBottom:16,
  },

  saveChip:{
    flexDirection:'row',
    alignItems:'center',
    paddingHorizontal:16,
    paddingVertical:10,
    borderRadius:20,
    backgroundColor:'#f5f5f5',
    borderWidth:1,
    borderColor:'#e0e0e0',
    marginRight:10,
    marginBottom:10,
  },

  activeSave:{
    backgroundColor:GREEN,
    borderColor:GREEN,
  },

  saveChipText:{
    fontSize:14,
    color:'#666',
  },

  activeSaveText:{
    color:'#fff',
  },

  input:{
    backgroundColor:'#f9f9f9',
    borderRadius:8,
    paddingHorizontal:16,
    paddingVertical:14,
    fontSize:16,
    borderWidth:1,
    borderColor:'#e0e0e0',
    marginBottom:16,
  },

  fullAddressInput:{
    minHeight:100,
  },

  footer:{
    position:'absolute',
    bottom:0,
    left:0,
    right:0,
    backgroundColor:'#fff',
    padding:20,
    borderTopWidth:1,
    borderTopColor:'#eee',
  },

  saveBtn:{
    backgroundColor:GREEN,
    borderRadius:8,
    paddingVertical:16,
    alignItems:'center',
  },

  saveBtnDisabled:{
    opacity:0.6,
  },

  saveBtnText:{
    color:'#fff',
    fontSize:16,
    fontWeight:'600',
  },

});

export default AddressScreen;