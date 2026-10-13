import { useNavigation, useRoute } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import React, { useRef, useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  SafeAreaView,
  StatusBar,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
  Animated,
  Easing,
} from 'react-native';
import MapView, {PROVIDER_GOOGLE} from 'react-native-maps';
import {getMapKey} from '../services/MapKeyService';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useDispatch, useSelector } from 'react-redux';

import LocationService from '../utils/LocationService';
import {
  postCustomerAddress,
  updateCustomerAddress,
  clearAddressState,
} from '../redux/addressSlice';
import ScreenLoader from '../components/ScreenLoader';
import {AppAlert} from '../components/AppAlert';

const MAP_HEADER_CONTENT_HEIGHT = 56;
const MAP_SEARCH_HEIGHT = 52;
const GREEN = '#1fa24a';

// Kakinada city centre - where the map opens before we know the user's
// location. The longitude used to be 81.7785, which is Rajahmundry, ~50km away.
const DEFAULT_REGION = {
  latitude: 16.9891,
  longitude: 82.2475,
  latitudeDelta: 0.01,
  longitudeDelta: 0.01,
};

const AddressScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const editingAddress = route.params?.address;
  const insets = useSafeAreaInsets();
  // The screen paints edge-to-edge, so the header pads itself down by the
  // status-bar inset and the search box / suggestions hang off its bottom edge
  // (they used to sit at fixed offsets, which the header ran over).
  const mapHeaderHeight = MAP_HEADER_CONTENT_HEIGHT + insets.top;
  const mapSearchTop = mapHeaderHeight + 12;
  const mapResultsTop = mapSearchTop + MAP_SEARCH_HEIGHT + 6;
  const mapRef = useRef(null);
  const scrollRef = useRef(null);
  const searchTimer = useRef(null);
  const geoDebounceTimer = useRef(null);
  const dispatch = useDispatch();

  const { loading, address, error } = useSelector(state => state.address);
  const customer = useSelector(state => state.Auth?.customer);
  const warehouse = useSelector(state => state.warehouse?.warehouses);

  // The pin lifts off its shadow while the map is being dragged, then drops
  // back when the region settles - the standard "picking a point" gesture.
  const pinLift = useRef(new Animated.Value(0)).current;

  const animatePin = useCallback(
    lifted => {
      Animated.timing(pinLift, {
        toValue: lifted ? 1 : 0,
        duration: lifted ? 140 : 260,
        easing: lifted ? Easing.out(Easing.quad) : Easing.bounce,
        useNativeDriver: true,
      }).start();
    },
    [pinLift],
  );

  const [markerPosition, setMarkerPosition] = useState({
    latitude: DEFAULT_REGION.latitude,
    longitude: DEFAULT_REGION.longitude,
  });
  const [locationRegion, setLocationRegion] = useState(DEFAULT_REGION);

  const [receiverName, setReceiverName] = useState('');
  const [houseDetails, setHouseDetails] = useState('');
  const [fullAddress, setFullAddress] = useState('');
  const [mobile, setMobile] = useState('');
  const [addressType, setAddressType] = useState('Home');

  /* NEW STATE FOR OTHER ADDRESS TYPE */
  const [customAddressType, setCustomAddressType] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [isLocating, setIsLocating] = useState(false);

  /* ================= REVERSE GEOCODING ================= */

  const fetchAddressFromCoords = async (latitude, longitude) => {
    try {
      const mapKey = await getMapKey();
      if (!mapKey) {
        return;
      }

      const response = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${mapKey}`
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

  const searchLocations = async query => {
    if (query.trim().length < 3) {
      setSearchResults([]);
      return;
    }

    setIsSearching(true);
    try {
      const mapKey = await getMapKey();
      if (!mapKey) {
        throw new Error('Location search is unavailable right now');
      }

      const response = await fetch(
        `https://maps.googleapis.com/maps/api/place/autocomplete/json?input=${encodeURIComponent(
          query,
        )}&components=country:in&key=${mapKey}`,
      );
      const data = await response.json();

      if (data.status !== 'OK' && data.status !== 'ZERO_RESULTS') {
        throw new Error(data.error_message || 'Location search failed');
      }

      setSearchResults(data.predictions || []);
    } catch (err) {
      console.log('Location Search Error:', err);
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSearchChange = text => {
    setSearchQuery(text);
    if (searchTimer.current) {
      clearTimeout(searchTimer.current);
    }

    searchTimer.current = setTimeout(() => searchLocations(text), 350);
  };

  const selectSearchResult = async result => {
    Keyboard.dismiss();
    setSearchQuery(result.description);
    setSearchResults([]);

    try {
      const mapKey = await getMapKey();
      if (!mapKey) {
        return;
      }

      const response = await fetch(
        `https://maps.googleapis.com/maps/api/place/details/json?place_id=${result.place_id}&fields=geometry,formatted_address&key=${mapKey}`,
      );
      const data = await response.json();
      const location = data.result?.geometry?.location;

      if (!location) {
        throw new Error('Selected location has no coordinates');
      }

      const newRegion = {
        latitude: location.lat,
        longitude: location.lng,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      };

      setMarkerPosition({latitude: location.lat, longitude: location.lng});
      setLocationRegion(newRegion);
      setFullAddress(data.result.formatted_address || result.description);
      mapRef.current?.animateToRegion(newRegion, 500);
    } catch (err) {
      console.log('Location Selection Error:', err);
      AppAlert.alert(
        'Location Unavailable',
        "We couldn't use this location. Please try again or pick a different spot on the map.",
        undefined,
        {type: 'error'},
      );
    }
  };

  /* ================= LOCATE ME ================= */

  const locateMe = async () => {
    if (isLocating) {
      return;
    }

    setIsLocating(true);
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

      setMarkerPosition({ latitude, longitude });
      setLocationRegion(newRegion);

      mapRef.current?.animateToRegion(newRegion, 800);
      fetchAddressFromCoords(latitude, longitude);
    } catch (err) {
      AppAlert.alert(
        'Location Unavailable',
        "We couldn't find your current location. Please make sure location (GPS) is turned on and try again.",
        undefined,
        {type: 'error'},
      );
    } finally {
      setIsLocating(false);
    }
  };

  /* ================= SAVE ADDRESS ================= */

  const handleSaveAddress = () => {
    if (!receiverName.trim() || !houseDetails.trim() || !fullAddress.trim() || !mobile.trim()) {
      AppAlert.alert(
        'Missing Details',
        "Please fill in the receiver's name, house/flat details, address and mobile number.",
        undefined,
        {type: 'warning'},
      );
      return;
    }

    if (addressType === 'Other' && !customAddressType.trim()) {
      AppAlert.alert(
        'Address Name Required',
        'Please enter a name for this address, for example "Office" or "Parents\' House".',
        undefined,
        {type: 'warning'},
      );
      return;
    }

    const customerId = customer?.id || customer?.customer_id || 2;
    const locationId = warehouse?.id || warehouse?.location_id || 7;

    const payload = {
      customer_name: receiverName.trim(),
      customer_mobile_number: mobile.trim(),
      address_type: addressType === 'Other' ? customAddressType.trim() : addressType,
      full_address: houseDetails.trim() + ' ' + fullAddress.trim(),
      short_address: houseDetails.trim(),
      customer_latitude: markerPosition.latitude.toString(),
      customer_longitude: markerPosition.longitude.toString(),
      location_id: locationId,
      customer_id: customerId,
      location_name: warehouse?.location_name || 'Location',
    };
    if (editingAddress?.id) {
      dispatch(updateCustomerAddress({...payload, id: editingAddress.id}));
    } else {
      dispatch(postCustomerAddress(payload));
    }
  };

  /* ================= POST-SAVE NAVIGATION ================= */

  // Pops back to whichever screen opened the address flow. The stack is
  // usually [...origin, AddressList, Address], so we pop both the map screen
  // and the list; if we somehow got here another way we just go back once.
  const goBackToOrigin = useCallback(() => {
    const routes = navigation.getState()?.routes || [];
    const previous = routes[routes.length - 2];

    if (previous?.name === 'AddressList' && routes.length > 2) {
      navigation.pop(2);
    } else {
      navigation.goBack();
    }
  }, [navigation]);

  /* ================= SUCCESS / ERROR ================= */

  useEffect(() => {
    if (editingAddress) {
      const savedShortAddress = editingAddress.short_address?.trim();
      const savedFullAddress = editingAddress.full_address || '';
      const addressWithoutHouseDetails = savedShortAddress &&
        savedFullAddress.startsWith(savedShortAddress)
        ? savedFullAddress.slice(savedShortAddress.length).trim()
        : savedFullAddress;
      const savedType = editingAddress.address_type || 'Home';
      const standardType = ['Home', 'Work'].includes(savedType)
        ? savedType
        : 'Other';
      const savedLatitude = Number(editingAddress.customer_latitude);
      const savedLongitude = Number(editingAddress.customer_longitude);

      setReceiverName(editingAddress.customer_name || '');
      setMobile(editingAddress.customer_mobile_number || '');
      setHouseDetails(editingAddress.short_address || '');
      setFullAddress(addressWithoutHouseDetails);
      setAddressType(standardType);
      setCustomAddressType(standardType === 'Other' ? savedType : '');
      setShowForm(true);

      if (Number.isFinite(savedLatitude) && Number.isFinite(savedLongitude)) {
        const savedRegion = {
          latitude: savedLatitude,
          longitude: savedLongitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        };
        setMarkerPosition({latitude: savedLatitude, longitude: savedLongitude});
        setLocationRegion(savedRegion);
      }
    } else {
      locateMe();
    }

    return () => {
      if (searchTimer.current) {
        clearTimeout(searchTimer.current);
      }
      if (geoDebounceTimer.current) {
        clearTimeout(geoDebounceTimer.current);
      }
    };
  }, [editingAddress]);

  useEffect(() => {
    if (address) {
      AppAlert.alert(
        editingAddress ? 'Address Updated' : 'Address Saved',
        editingAddress
          ? 'Your delivery address has been updated.'
          : 'Your delivery address has been saved.',
        [
          {
            text: 'OK',
            onPress: () => {
              dispatch(clearAddressState());
              // The new address is already selected by the slice, so send the
              // user straight back to the screen they started from (Cart,
              // Home, Profile...) instead of dropping them on the Address List.
              // We skip over 'AddressList' when it's the screen right below us.
              // Note: navigate() would push a second copy in React Navigation
              // 7, which left the map screen in history and caused a back loop.
              goBackToOrigin();
            },
          },
        ],
        {type: 'success'},
      );
    } else if (error) {
      AppAlert.alert(
        "Couldn't Save Address",
        error?.message ||
          'Something went wrong while saving your address. Please try again.',
        [
          {
            text: 'OK',
            onPress: () => dispatch(clearAddressState()),
          },
        ],
        {type: 'error'},
      );
    }
  }, [address, error, dispatch, goBackToOrigin]);

  if (loading) {
    return <ScreenLoader message="Saving address..." color={GREEN} />;
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      <KeyboardAvoidingView
        style={{flex: 1}}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          {!showForm ? (
            <View style={styles.mapScreen}>
                <MapView
                  ref={mapRef}
                  provider={PROVIDER_GOOGLE}
                  style={styles.map}
                  initialRegion={locationRegion}
                  onRegionChange={() => animatePin(true)}
                  onRegionChangeComplete={region => {
                    animatePin(false);
                    setLocationRegion(region);
                    setMarkerPosition({
                      latitude: region.latitude,
                      longitude: region.longitude,
                    });
                    if (geoDebounceTimer.current) {
                      clearTimeout(geoDebounceTimer.current);
                    }
                    geoDebounceTimer.current = setTimeout(
                      () =>
                        fetchAddressFromCoords(region.latitude, region.longitude),
                      600,
                    );
                  }}>
                </MapView>
                <View pointerEvents="none" style={styles.centerMarker}>
                  <Animated.View
                    style={[
                      styles.markerPin,
                      {
                        transform: [
                          {
                            translateY: pinLift.interpolate({
                              inputRange: [0, 1],
                              outputRange: [0, -14],
                            }),
                          },
                        ],
                      },
                    ]}>
                    <View style={styles.markerHead}>
                      <View style={styles.markerDot} />
                    </View>
                    <View style={styles.markerStem} />
                  </Animated.View>

                  {/* Ground shadow: shrinks as the pin lifts away from it */}
                  <Animated.View
                    style={[
                      styles.markerShadow,
                      {
                        opacity: pinLift.interpolate({
                          inputRange: [0, 1],
                          outputRange: [0.28, 0.14],
                        }),
                        transform: [
                          {
                            scale: pinLift.interpolate({
                              inputRange: [0, 1],
                              outputRange: [1, 0.6],
                            }),
                          },
                        ],
                      },
                    ]}
                  />
                </View>
                <View
                  style={[
                    styles.mapHeader,
                    {height: mapHeaderHeight, paddingTop: insets.top},
                  ]}>
                  <TouchableOpacity
                    onPress={() => navigation.goBack()}
                    style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={22} color="#111" />
                  </TouchableOpacity>
                  <Text style={styles.headerTitle}>Choose Location</Text>
                  <View style={styles.headerSpacer} />
                </View>

                <View style={[styles.mapSearch, {top: mapSearchTop}]}>
                  <Ionicons name="search" size={20} color={GREEN} />
                  <TextInput
                    value={searchQuery}
                    onChangeText={handleSearchChange}
                    placeholder="Search for a location"
                    placeholderTextColor="#888"
                    style={styles.searchInput}
                    returnKeyType="search"
                  />
                  {isSearching && <ActivityIndicator size="small" color={GREEN} />}
                  {searchQuery.length > 0 && !isSearching && (
                    <TouchableOpacity
                      onPress={() => {
                        setSearchQuery('');
                        setSearchResults([]);
                      }}>
                      <Ionicons name="close-circle" size={20} color="#999" />
                    </TouchableOpacity>
                  )}
                </View>

                {searchResults.length > 0 && (
                  <View style={[styles.mapSearchResults, {top: mapResultsTop}]}>
                    {searchResults.slice(0, 5).map(result => (
                      <TouchableOpacity
                        key={result.place_id}
                        style={styles.searchResult}
                        onPress={() => selectSearchResult(result)}>
                        <Ionicons name="location" size={20} color={GREEN} />
                        <Text style={styles.searchResultText} numberOfLines={2}>
                          {result.description}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}

                <TouchableOpacity
                  style={[styles.mapLocateBtn, isLocating && styles.locatingBtn]}
                  onPress={locateMe}
                  disabled={isLocating}>
                  {isLocating ? (
                    <ActivityIndicator size="small" color={GREEN} />
                  ) : (
                    <MaterialIcons name="my-location" size={20} color={GREEN} />
                  )}
                  <Text style={styles.locateText}>
                    {isLocating ? 'Locating...' : 'Use current location'}
                  </Text>
                </TouchableOpacity>

                <View style={styles.bottomPanel}>
                  <View style={styles.locationCard}>
                    <View style={styles.locationCardIcon}>
                      <Ionicons name="location" size={20} color={GREEN} />
                    </View>
                    <View style={styles.locationCardContent}>
                      <Text style={styles.locationCardTitle}>Selected location</Text>
                      <Text style={styles.locationCardText} numberOfLines={2}>
                        {fullAddress || 'Move the map to choose a location'}
                      </Text>
                    </View>
                  </View>

                  <TouchableOpacity style={styles.proceedBtn} onPress={() => setShowForm(true)}>
                    <Text style={styles.proceedText}>Proceed</Text>
                    <Ionicons name="arrow-forward" size={20} color="#fff" />
                  </TouchableOpacity>
                </View>
            </View>
          ) : (
            <View style={{flex: 1}}>
              <View
                style={[
                  styles.formHeader,
                  {height: 54 + insets.top, paddingTop: insets.top},
                ]}>
                <TouchableOpacity
                  onPress={() => setShowForm(false)}
                  style={styles.formBackBtn}>
                  <Ionicons name="arrow-back" size={22} color="#111" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>
                  {editingAddress ? 'Edit Address Details' : 'Add Address Details'}
                </Text>
                <View style={styles.headerSpacer} />
              </View>
              <ScrollView
                ref={scrollRef}
                contentContainerStyle={styles.content}
                keyboardShouldPersistTaps="handled"
                keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
                style={{flex: 1}}>
                <Text style={styles.infoTitle}>
                  {editingAddress ? 'Edit Address Details' : 'Add Detailed Address'}
                </Text>
                <Text style={styles.infoSub}>
                  A detailed address helps our delivery partner reach you easily.
                </Text>

                <Text style={styles.saveAs}>
                  Save as <Text style={styles.requiredStar}>*</Text>
                </Text>

                <View style={styles.saveRow}>
                  {[
                    {label: 'Home', icon: 'home-outline'},
                    {label: 'Work', icon: 'briefcase-outline'},
                    {label: 'Other', icon: 'people-outline'},
                  ].map(item => (
                    <TouchableOpacity
                      key={item.label}
                      onPress={() => setAddressType(item.label)}
                      style={[
                        styles.saveChip,
                        addressType === item.label && styles.activeSave,
                      ]}>
                      <Ionicons
                        name={item.icon}
                        size={16}
                        color={addressType === item.label ? '#fff' : '#555'}
                        style={{marginRight: 6}}
                      />
                      <Text
                        style={[
                          styles.saveChipText,
                          addressType === item.label && styles.activeSaveText,
                        ]}>
                        {item.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                {addressType === 'Other' && (
                  <>
                    <Text style={styles.requiredLabel}>
                      Address type <Text style={styles.requiredStar}>*</Text>
                    </Text>
                    <TextInput
                      placeholder="Example: Hostel, PG"
                      style={styles.input}
                      value={customAddressType}
                      onChangeText={setCustomAddressType}
                      placeholderTextColor="#999"
                    />
                  </>
                )}

                <Text style={styles.requiredLabel}>
                  Receiver Name <Text style={styles.requiredStar}>*</Text>
                </Text>
                <TextInput
                  placeholder="Receiver Name"
                  style={styles.input}
                  value={receiverName}
                  onChangeText={setReceiverName}
                  placeholderTextColor="#999"
                />

                <Text style={styles.requiredLabel}>
                  Phone Number <Text style={styles.requiredStar}>*</Text>
                </Text>
                <TextInput
                  placeholder="Phone Number"
                  style={styles.input}
                  value={mobile}
                  onChangeText={setMobile}
                  keyboardType="phone-pad"
                  maxLength={10}
                  placeholderTextColor="#999"
                />

                <Text style={styles.requiredLabel}>
                  House / Flat / Landmark <Text style={styles.requiredStar}>*</Text>
                </Text>
                <TextInput
                  placeholder="House / Flat / Landmark"
                  style={styles.input}
                  value={houseDetails}
                  onChangeText={setHouseDetails}
                  placeholderTextColor="#999"
                />

                <Text style={styles.requiredLabel}>
                  Full Address <Text style={styles.requiredStar}>*</Text>
                </Text>
                <TextInput
                  placeholder="Full Address"
                  style={[styles.input, styles.fullAddressInput]}
                  value={fullAddress}
                  onChangeText={setFullAddress}
                  multiline
                  textAlignVertical="top"
                  placeholderTextColor="#999"
                />
              </ScrollView>

              <View style={styles.footer}>
                <TouchableOpacity
                  style={[styles.saveBtn, loading && styles.saveBtnDisabled]}
                  disabled={loading}
                  onPress={handleSaveAddress}>
                  <Text style={styles.saveBtnText}>
                    {loading
                      ? 'Saving...'
                      : editingAddress
                        ? 'Update Address'
                        : 'Save Address'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({

  container:{ flex:1, backgroundColor:'#fff' },

  mapScreen:{
    flex:1,
    width:'100%',
    backgroundColor:'#e9eef0',
  },

  map:{
    width:'100%',
    height:'100%',
  },

  // Anchored so the tip of the pin - not its centre - sits on the map centre,
  // which is the point we actually reverse-geocode.
  centerMarker: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    width: 40,
    marginLeft: -20,
    marginTop: -46,
    alignItems: 'center',
    zIndex: 2,
  },

  markerPin: {
    alignItems: 'center',
  },

  markerHead: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: GREEN,
    borderWidth: 3,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 6,
    shadowOffset: {width: 0, height: 3},
    elevation: 6,
  },

  markerDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#fff',
  },

  // Tapers from the head down to a point on the map
  markerStem: {
    width: 0,
    height: 0,
    marginTop: -4,
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderTopWidth: 14,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: GREEN,
  },

  markerShadow: {
    width: 16,
    height: 5,
    borderRadius: 8,
    backgroundColor: '#000',
    marginTop: 1,
  },

  mapHeader:{
    position:'absolute',
    top:0,
    left:0,
    right:0,
    flexDirection:'row',
    alignItems:'center',
    justifyContent:'center',
    zIndex:3,
    paddingHorizontal:20,
    backgroundColor:'#fff',
    borderBottomWidth:1,
    borderBottomColor:'#eee',
  },

  header:{
    flexDirection:'row',
    alignItems:'center',
    justifyContent:'space-between',
    marginBottom:22,
  },

  headerTitle:{
    fontSize:20,
    fontWeight:'700',
    color:'#111',
    textAlign:'center',
  },

  headerSpacer:{
    width:40,
  },

  mapSearch:{
    position:'absolute',
    left:16,
    right:16,
    height:MAP_SEARCH_HEIGHT,
    flexDirection:'row',
    alignItems:'center',
    paddingHorizontal:14,
    borderRadius:12,
    backgroundColor:'#fff',
    borderWidth:1,
    borderColor:'#aebbb2',
    // above the centre marker (zIndex 2 / elevation 5) and the locate button
    zIndex:10,
    elevation:10,
    shadowColor:'#000',
    shadowOpacity:0.15,
    shadowRadius:6,
    shadowOffset:{width:0, height:2},
  },

  searchInput:{
    flex:1,
    marginHorizontal:10,
    paddingVertical:0,
    color:'#222',
    fontSize:15,
  },

  mapSearchResults:{
    position:'absolute',
    left:16,
    right:16,
    backgroundColor:'#fff',
    borderRadius:10,
    // suggestions must draw over the centre marker; on Android the higher
    // elevation decides draw order, so both zIndex and elevation are needed
    zIndex:11,
    elevation:11,
    shadowColor:'#000',
    shadowOpacity:0.15,
    shadowRadius:6,
    shadowOffset:{width:0, height:2},
    overflow:'hidden',
  },

  searchResult:{
    flexDirection:'row',
    alignItems:'center',
    paddingHorizontal:14,
    paddingVertical:12,
    borderBottomWidth:1,
    borderBottomColor:'#f0f0f0',
  },

  searchResultText:{
    flex:1,
    marginLeft:10,
    color:'#333',
    fontSize:14,
  },

  backBtn:{
    position:'absolute',
    left:20,
    width:40,
    height:40,
    justifyContent:'center',
    alignItems:'center',
  },

  formBackBtn:{
    width:40,
    height:40,
    justifyContent:'center',
    alignItems:'center',
  },

  bottomPanel:{
    position:'absolute',
    left:0,
    right:0,
    bottom:0,
    padding:16,
    paddingBottom:20,
    backgroundColor:'#fff',
    borderTopLeftRadius:22,
    borderTopRightRadius:22,
  },

  mapLocateBtn:{
    position:'absolute',
    right:16,
    bottom:190,
    flexDirection:'row',
    alignItems:'center',
    backgroundColor:'#eaf7ee',
    paddingHorizontal:14,
    paddingVertical:10,
    borderRadius:10,
    elevation:4,
  },

  locatingBtn:{
    opacity:0.8,
  },

  locationCard:{
    flexDirection:'row',
    alignItems:'center',
    paddingBottom:12,
    backgroundColor:'transparent',
  },

  locationCardIcon:{
    width:38,
    height:38,
    borderRadius:19,
    alignItems:'center',
    justifyContent:'center',
    backgroundColor:'#eaf7ee',
    marginRight:10,
  },

  locationCardContent:{
    flex:1,
  },

  locationCardTitle:{
    color:'#222',
    fontSize:12,
    fontWeight:'700',
    marginBottom:3,
  },

  locationCardText:{
    color:'#555',
    fontSize:15,
    lineHeight:22,
  },

  locateText:{
    color:GREEN,
    fontSize:14,
    fontWeight:'600',
    marginLeft:6,
  },

  proceedBtn:{
    height:54,
    borderRadius:14,
    backgroundColor:GREEN,
    flexDirection:'row',
    alignItems:'center',
    justifyContent:'center',
    gap:10,
    elevation:5,
  },

  proceedText:{
    color:'#fff',
    fontSize:17,
    fontWeight:'700',
  },

  formHeader:{
    flexDirection:'row',
    alignItems:'center',
    justifyContent:'space-between',
    paddingHorizontal:16,
    height:76,
    paddingTop:22,
    paddingBottom:12,
    borderBottomWidth:1,
    borderBottomColor:'#eee',
  },

  content:{
    padding:20,
    paddingBottom:24,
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
  requiredLabel:{
    color:'#222',
    fontSize:14,
    fontWeight:'600',
    marginBottom:8,
  },
  requiredStar:{
    color:'#d92d20',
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
    backgroundColor:'#fff',
    borderRadius:12,
    paddingHorizontal:16,
    paddingVertical:14,
    fontSize:16,
    borderWidth:1,
    borderColor:'#dfe5e1',
    marginBottom:16,
    color:'#222',
  },

  fullAddressInput:{
    minHeight:100,
  },

  footer:{
    backgroundColor:'#fff',
    paddingHorizontal:20,
    paddingTop:12,
    paddingBottom:Platform.OS === 'ios' ? 20 : 12,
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
