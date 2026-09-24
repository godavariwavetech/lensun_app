import React, {useEffect, useCallback} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  FlatList,
  Image,
  TouchableOpacity,
  StatusBar,
  InteractionManager,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {useDispatch, useSelector} from 'react-redux';
import {fetchCategories, UpdatingCategoryId} from '../redux/categorySlice';
import {useNavigation} from '@react-navigation/native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {getCustomerAddresses} from '../redux/addressSlice';
import SkeletonLoader from '../components/SkeletonLoader';
import useDeliveryLabel from '../hooks/useDeliveryLabel';
import OptimizedImage from '../components/OptimizedImage';
import {fetchSubCategories} from '../redux/subcategorySlice';
import {ImageBackground} from 'react-native';
import {getBulkOrders} from '../redux/bulkOrderSlice';
import {getChargesData} from '../redux/chargesSlice';
import {getBanners} from '../redux/bannerSlice';
import {fetchSpecialTagItems} from '../redux/specialTagsSlice';
import {fetchWarehouseDetails} from '../redux/warehouseSlice';
import LocationService from '../utils/LocationService';
import api from '../utils/api';

const HomeScreen = () => {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const dispatch = useDispatch();

  /* ---------------- REDUX SELECTORS ---------------- */

  const {selectedAddress: reduxSelectedAddress} = useSelector(
    state => state.address || {},
  );

  // Falls back to the device's current location (then to a prompt) when the
  // user has no saved address, so the header is never blank.
  const deliveryLabel = useDeliveryLabel();

  const customer = useSelector(state => state?.Auth?.customer);
  const customerId = customer?.id || customer?.customer_id;

  const MainCategories = useSelector(
    state => state?.category?.categories || [],
  );
  const categoriesLoading = useSelector(state => state?.category?.loading);

  /* ---------------- EFFECT ---------------- */

  const locateMe = async () => {
    try {
      const currentLocation = await LocationService.getLocation();
      dispatch(
        fetchWarehouseDetails({
          latitude: currentLocation?.coords?.latitude,
          longitude: currentLocation?.coords?.longitude,
        }),
      );
    } catch (error) {
      // Location fetch is best-effort; Home still works without it
    }
  };

  // Fetch everything Home.jsx needs up front, before the user even taps
  // into a category, so it's ready by the time Home.jsx mounts.
  useEffect(() => {
    locateMe();
    dispatch(fetchCategories());
    dispatch(getBulkOrders(1));
    dispatch(getChargesData());
    dispatch(getBanners());
    dispatch(fetchSpecialTagItems());

    if (customerId) {
      dispatch(getCustomerAddresses(customerId));
    }

    api
      .get('/dashboard_api/getapplicationdata')
      .then(response => {
      })
      .catch(error => {
      });
  }, [dispatch, customerId]);
  const getBackgroundImage = (id) => {
  switch (id) {
    case 1:
      return require('../assets/grocery.png');
    case 2:
      return require('../assets/vegetable.png');
    case 3:
      return require('../assets/meat.png');
    case 4:
      return require('../assets/seafood.png');
    default:
      return require('../assets/grocery.png');
  }
};

  /* ---------------- RENDER ITEM ---------------- */

  const renderItem = useCallback(
    ({item}) => {
      if (!item) return null;

      return (
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => {
            navigation.navigate('BottomTabs');
            InteractionManager.runAfterInteractions(() => {
              dispatch(UpdatingCategoryId(item?.id));
              dispatch(fetchSubCategories(item?.id));
            });
          }}
          style={styles.card}>
          {/* Top Background Shape */}
          <ImageBackground
            source={getBackgroundImage(item.id)}
            style={styles.cardTop}
            resizeMode="cover">
            <Text style={styles.cardTitle}>
              {item?.category_name || 'Category'}
            </Text>

            <Text style={styles.cardSubtitle}>
              {item?.category_tag_name || ''}
            </Text>

            {item?.category_offer ? (
              <View style={styles.offerBadge}>
                <Text style={styles.offerText}>{item?.category_offer}</Text>
              </View>
            ) : null}
          </ImageBackground>

          {/* Category Image */}
          <OptimizedImage
            uri={item?.category_image}
            style={styles.cardImage}
            resizeMode="contain"
          />
        </TouchableOpacity>
      );
    },
    [dispatch, navigation],
  );

  /* ---------------- UI ---------------- */

  if (categoriesLoading && (!MainCategories || MainCategories.length === 0)) {
    return (
      <View style={styles.container}>
        <StatusBar backgroundColor={'transparent'} barStyle="dark-content" translucent />
        {/* The skeleton draws the header and search box itself, so their real
            styling (the red search border) doesn't flash before data loads. */}
        <SkeletonLoader type="categoryGrid" count={6} />
      </View>
    );
  }

  return (
    <ImageBackground
      source={require('../assets/Splash.png')}
      style={styles.container}>
    <StatusBar backgroundColor={'transparent'} barStyle="dark-content" translucent />
        
      {/* HEADER */}
      <View style={[styles.header, {paddingTop: insets.top}]}>
        <View style={{flex: 1}}>
          <TouchableOpacity onPress={() => navigation.navigate('AddressList')}>
            <Text style={styles.deliverText}>
              {deliveryLabel.isCurrentLocation ? 'Deliver near' : 'Deliver to'}{' '}
              <Text style={styles.deliverName}>{deliveryLabel.title}</Text> ▼
            </Text>
            <Text numberOfLines={1} style={styles.address}>
              {deliveryLabel.subtitle}
            </Text>
          </TouchableOpacity>
        </View>{' '}
        <Image source={require('../assets/Logo.png')} style={styles.logo} />{' '}
      </View>
      {/* </ImageBackground>   */}
      {/* Search */}
      <TouchableOpacity onPress={() => navigation.navigate('Search')}>
        <View style={styles.searchBox}>
          <Ionicons name="search" size={20} color="#E53935" />
          <Text style={styles.searchInput}> search for items </Text>
        </View>
      </TouchableOpacity>
      {/* Grid */}
      <FlatList
        data={MainCategories}
        extraData={MainCategories}
        keyExtractor={(item, index) => item?.id?.toString() || index.toString()}
        renderItem={renderItem}
        numColumns={2}
        columnWrapperStyle={{justifyContent: 'space-between'}}
        contentContainerStyle={{paddingBottom: 20}}
        showsVerticalScrollIndicator={false}
        initialNumToRender={6}
        maxToRenderPerBatch={8}
        updateCellsBatchingPeriod={40}
        windowSize={7}
      />
    </ImageBackground>
  );
};

export default HomeScreen;

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  logo: {width: 100, height: 50, resizeMode: 'contain'},

  header: {flexDirection: 'row', alignItems: 'center', marginBottom: 18},

  deliverText: {
    fontSize: 14,
    color: '#333',
  },

  deliverName: {
    fontWeight: '700',
  },

  bold: {
    fontWeight: '700',
  },

  address: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },

  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#E53935',
    borderRadius: 14,
    paddingHorizontal: 12,
    height: 50,
    marginBottom: 20,
    backgroundColor: '#FFF',
  },

  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 15,
  },

  card: {
    width: '48%',
    height: 250,
    backgroundColor: '#F5F5F5',
    borderRadius: 22,
    overflow: 'hidden',
    marginBottom: 18,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 10,
    shadowOffset: {width: 0, height: 4},
    elevation: 4,
  },
  cardTop: {
    height: 130,
    padding: 14,
    justifyContent: 'flex-start',
    // backgroundColor:'red',
  },

  cardContent: {
    padding: 18,
  },

  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#222',
  },

  cardSubtitle: {
    fontSize: 13,
    color: '#444',
    marginTop: 4,
    marginLeft: 5,
  },
  offerBadge: {
    marginTop: 12,
    backgroundColor: '#ffff',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    alignSelf: 'flex-start',
  },

  offerText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#E53935',
  },

  cardImage: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 120,
    height: 120,
    resizeMode: 'contain',
  },
});
