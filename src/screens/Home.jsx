import React, {useEffect, useState, useRef} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  StatusBar,
  TextInput,
  Dimensions,
  RefreshControl,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import {useNavigation} from '@react-navigation/native';
import {useDispatch, useSelector} from 'react-redux';
import {fetchCategories} from '../redux/categorySlice';
import {fetchSubCategories} from '../redux/subcategorySlice';
import {getFCMToken} from '../services/NotificationsService';
import {customerLogin} from '../redux/reducers/auth';
import SkeletonLoader from '../components/SkeletonLoader';
import {getBanners} from '../redux/bannerSlice';
import {getCustomerAddresses} from '../redux/addressSlice';
import {fetchSpecialTagItems} from '../redux/specialTagsSlice';
import {
  selectCartItems,
  selectCartTotalItems,
  selectCartTotalAmount,
  incrementQuantity,
  decrementQuantity,
} from '../redux/CartSlice';
import FastImage from 'react-native-fast-image';
import FloatingCart from '../components/FloatingCart';
import useAddToCart from '../hooks/useAddToCart';
import {fetchWarehouseDetails} from '../redux/warehouseSlice';
import LocationService from '../utils/LocationService';
import {getBulkOrders} from '../redux/bulkOrderSlice';

// Responsive layout helper
const {width: SCREEN_WIDTH, height: SCREEN_HEIGHT} = Dimensions.get('window');

const GREEN = '#16a34a';
const LIGHT_GREEN = '#e7f6ee';
const GRAY = '#f6f6f6';

const Home = () => {
  const {
    addressList,
    loading: addressLoading,
    error: addressError,
    selectedAddress: reduxSelectedAddress,
  } = useSelector(state => state.address);

  const categoryId = useSelector(state => state?.category?.selectedCategory);
  // console.log(
  //   reduxSelectedAddress,
  //   'iiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIII',
  // );
  const [refreshing, setRefreshing] = useState(false);
  const [colour, setcolour] = useState('red');
  const dispatch = useDispatch();
  const navigation = useNavigation();
  const {handleAddToCart} = useAddToCart();
  // const TOP_CATEGORIES = [
  //   {id: 1, label: 'Grocery', icon: 'basket'},
  //   {id: 2, label: 'Fruits & Vegetables', icon: 'leaf'},
  //   {id: 3, label: 'Meat ', icon: 'food-turkey'},
  //   {id: 4, label: 'Sea Food', icon: 'fish'},
  // ];
  const MainCategories = useSelector(state => state?.category?.categories);
  const categoriesLoading = useSelector(state => state?.category?.loading);
  const subCategoriesLoading = useSelector(
    state => state?.subCategory?.loading,
  );
  const {mobile} = useSelector(state => state?.Auth);
  const customer = useSelector(state => state?.Auth?.customer);
  const customerId = customer?.id || customer?.customer_id;
  // console.log(mobile,"+++")
  const SubCategories = useSelector(state => state?.subCategory?.subCategories);
  const bannerss = useSelector(state => state.banner?.banners);
  const [selectedCategory, setSelectedCategory] = useState();
  const {
    trendingOffers,
    bestSellers,
    loading: specialTagsLoading,
  } = useSelector(state => state?.specialTags);
  const cartItems = useSelector(selectCartItems);
  const cartTotalItems = useSelector(selectCartTotalItems);
  const cartTotalAmount = useSelector(selectCartTotalAmount);
  const locationId = useSelector(state => state?.warehouse?.warehouses);
  const bannerScrollRef = useRef(null);
const [currentBannerIndex, setCurrentBannerIndex] = useState(0);

const horizontalBanners = bannerss?.filter(
  item =>
    item?.banner_type == 0 &&
    item?.category_id == selectedCategory,
);
  // console.log(locationId,'------------idddd-----------------------')

  // to get location latidude and longitude

  const locateMe = async () => {
    try {
      const currentLocation = await LocationService.getLocation();
      // console.log(
      //   currentLocation,
      //   '*****************************************123',
      // );
      dispatch(
        fetchWarehouseDetails({
          latitude: currentLocation?.coords?.latitude,
          longitude: currentLocation?.coords?.longitude,
        }),
      );
    } catch (error) {
      // console.log('Location Error:', error);
    }
  };

  useEffect(() => {
    locateMe();
    dispatch(getBulkOrders(1));

    dispatch(fetchCategories());
    dispatch(fetchSubCategories(categoryId));
    dispatch(getBanners());
    if (customerId) {
      dispatch(getCustomerAddresses(customerId));
    }
    dispatch(fetchSpecialTagItems());
    getFCMToken();
  }, [dispatch, customerId]);

  useEffect(() => {
    locationId &&
      dispatch(
        customerLogin({mobile: mobile, locationId: locationId[0]?.location_id}),
      );
  }, [locationId]);

  useEffect(() => {
    if (MainCategories) {
      setSelectedCategory(categoryId);
      // setcolour(MainCategories[0]?.color_code);
    }
  }, [MainCategories]);

  const onRefresh = async () => {
    try {
      setRefreshing(true);

      await locateMe();

      await dispatch(getBulkOrders(1));
      await dispatch(fetchCategories());
      await dispatch(fetchSubCategories(categoryId));
      await dispatch(getBanners());
      await dispatch(fetchSpecialTagItems());

      if (customerId) {
        await dispatch(getCustomerAddresses(customerId));
      }
    } catch (error) {
      console.log('Refresh error:', error);
    } finally {
      setRefreshing(false);
    }
  };


useEffect(() => {
  const filteredBanners = bannerss?.filter(
    item =>
      item?.banner_type == 0 &&
      item?.category_id == selectedCategory,
  );

  if (!filteredBanners || filteredBanners.length === 0) return;

  const interval = setInterval(() => {
    let nextIndex = currentBannerIndex + 1;

    if (nextIndex >= filteredBanners.length) {
      nextIndex = 0;
    }

    bannerScrollRef.current?.scrollTo({
      x: nextIndex * SCREEN_WIDTH,   // 🔥 corrected
      animated: true,
    });

    setCurrentBannerIndex(nextIndex);
  }, 3000);

  return () => clearInterval(interval);
}, [currentBannerIndex, bannerss, selectedCategory]);
  return (
    <View style={styles.container}>
      <StatusBar backgroundColor={'transparent'} translucent />
      {/* // style={[styles.container, {background: MainCategories?.color_code}]}> */}
      {/* <StatusBar barStyle="light-content" backgroundColor="#A8651E" /> */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#FF5900']} // Android spinner color
            tintColor="#FF5900" // iOS spinner color
          />
        }>
        {/* 🔶 Banner section – skeleton only when categories (banner) loading */}
        {categoriesLoading ? (
          <SkeletonLoader type="homeBanner" />
        ) : (
          <View style={[styles.banner]}>
            <View style={styles.bannerContent}>
              <View style={styles.deliverContainer}>
                <TouchableOpacity
                  onPress={() => navigation.navigate('Address')}>
                  <Text style={styles.deliverText}>
                    Deliver to{' '}
                    <Text style={{fontWeight: '700'}}>
                      {reduxSelectedAddress?.address_type}
                    </Text>{' '}
                    ▼
                  </Text>
                  <Text style={styles.address}>
                    {reduxSelectedAddress?.full_address}
                  </Text>
                </TouchableOpacity>
              </View>

              <View style={styles.bannerImageContainer}>
                {bannerss
                  ?.filter(
                    item =>
                      item?.banner_type == 1 &&
                      item?.category_id == selectedCategory,
                  )
                  ?.map((item, index) => (
                    <TouchableOpacity
                      key={item?.id || index}
                      onPress={() => {
                        if (item?.product_assign == 1) {
                          navigation.navigate('products', {
                            item_id: item?.item_id,
                            category_id: item?.category_id,
                            ...item,
                          });
                        }
                      }}>
                      <FastImage
                        source={{uri: item?.banner_image}}
                        resizeMode="cover"
                        style={{
                          width: '103%',
                          height: 300,
                          borderRadius: 12,
                          marginTop: -50,
                          // marginLeft: -2,
                        }}
                      />
                    </TouchableOpacity>
                  ))}

                <View style={styles.categoryBar}>
                  {MainCategories?.map(category => {
                    const isSelected = selectedCategory === category?.id;
                    return (
                      <TouchableOpacity
                        key={category.id}
                        onPress={() => {
                          setSelectedCategory(category?.id);
                          dispatch(fetchSubCategories(category?.id));
                        }}
                        style={[
                          styles.categoryButton,
                          isSelected && styles.categoryButtonActive,
                        ]}>
                        <Image
                          source={{uri: category?.category_image}}
                          resizeMode="contain"
                          style={{
                            width: SCREEN_WIDTH * 0.055,
                            height: SCREEN_WIDTH * 0.055,
                            minWidth: 22,
                            minHeight: 22,
                            aspectRatio: 1,
                          }}
                        />
                        <Text
                          style={[
                            styles.categoryLabel,
                            isSelected && styles.categoryLabelSelected,
                          ]}>
                          {category?.category_name}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            </View>
          </View>
        )}

        <TouchableOpacity onPress={() => navigation.navigate('Search')}>
          <View
            style={{
              width: SCREEN_WIDTH * 0.95, // Responsive width
              height: 50,
              borderRadius: 12,
              padding: 12,
              gap: 8,
              backgroundColor: '#FFF3F3',
              justifyContent: 'center',
              marginTop: 10,
              alignSelf: 'center',
            }}>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'flex-start',
                gap: 15,
                paddingHorizontal: 10,
              }}>
              <Icon name="search-outline" size={22} color="#FF5900" />

              <Text
                numberOfLines={1}
                style={{
                  fontSize: 14,
                  color: '#000',
                  fontWeight: '400',
                  flex: 1,
                }}>
                Search for products
              </Text>
            </View>
          </View>
        </TouchableOpacity>

        {/* banner */}
{/* ================= BANNER SECTION ================= */}

{(() => {
  const horizontalBanners =
    bannerss?.filter(
      item =>
        item?.banner_type == 0 &&
        item?.category_id == selectedCategory,
    ) || [];

  if (horizontalBanners.length === 0) return null;

  return (
    <>
      <ScrollView
        ref={bannerScrollRef}
        horizontal
        pagingEnabled
        bounces={false}
        showsHorizontalScrollIndicator={false}
        style={{ width: SCREEN_WIDTH }}
        contentContainerStyle={{ paddingHorizontal: 0 }}
        onMomentumScrollEnd={event => {
          const index = Math.round(
            event.nativeEvent.contentOffset.x / SCREEN_WIDTH,
          );
          setCurrentBannerIndex(index);
        }}
      >
        {horizontalBanners.map((item, index) => (
          <View
            key={item?.id || index}
            style={{
              width: SCREEN_WIDTH,
              paddingHorizontal: 16, // side spacing
            }}
          >
            <TouchableOpacity
              activeOpacity={0.9}
              onPress={() => {
                if (
                  item?.product_assign == 1 &&
                  item?.item_id &&
                  item?.item_id != 0
                ) {
                  navigation.navigate('products', {
                    item_id: item?.item_id,
                    category_id: item?.category_id,
                    ...item,
                  });
                }
              }}
            >
              <FastImage
                source={{ uri: item?.banner_image }}
                resizeMode={FastImage.resizeMode.contain}
                style={{
                  width: SCREEN_WIDTH - 32,
                  height: SCREEN_HEIGHT * 0.25,
                  borderRadius: 12,
                }}
              />
            </TouchableOpacity>
          </View>
        ))}
      </ScrollView>

      {/* ===== Pagination Dots ===== */}
      <View style={styles.paginationContainer}>
        {horizontalBanners.map((_, index) => (
          <View
            key={index}
            style={[
              styles.dot,
              currentBannerIndex === index && styles.activeDot,
            ]}
          />
        ))}
      </View>
    </>
  );
})()}

        {/* 🔶 Categories */}
        <View style={styles.sectionWrapper}>
          <Text style={styles.sectionTitle}>Shop By Category</Text>

          {subCategoriesLoading ? (
            <SkeletonLoader type="subcategory" count={6} />
          ) : (
            <View style={styles.categories}>
              {SubCategories.map(item => (
                <TouchableOpacity
                  key={item.id}
                  style={styles.categoryCard}
                  onPress={() => {
                    navigation.navigate('products', {
                      category_id: selectedCategory,
                      subCategory: item.id,
                    });
                  }}>
                  <View
                    style={{
                      backgroundColor: '#EDFFEA',
                      borderRadius: 20,
                      width: '100%', // Full width of card
                      aspectRatio: 1, // Maintain square aspect ratio
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}>
                    <Image
                      style={styles.categoryImg}
                      source={{uri: item.sub_category_image}}
                      resizeMode="contain"
                    />
                  </View>
                  <Text style={styles.categoryText}>
                    {item?.sub_category_name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        {/* 🔶 Best seller – skeleton only when special tags loading */}
        <View style={styles.sectionWrapper}>
          <Text style={styles.sectionTitle}>Best seller Products</Text>
          {specialTagsLoading ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <SkeletonLoader type="productCard" count={3} />
            </ScrollView>
          ) : (
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {bestSellers.map((item, index) => {
                const isInCart = cartItems.filter(
                  cartItem => cartItem.id === item.id,
                );
                return (
                  <TouchableOpacity
                    key={index}
                    activeOpacity={0.9}
                    onPress={() =>
                      navigation.navigate('productDetails', {
                        UniqueCode: item.unique_code,

                        category_id: item.category_id,
                        subCategory: item.sub_category_id,
                      })
                    }>
                    <View style={styles.trendingCard}>
                      <View>
                        {/* DISCOUNT BADGE */}
                        <View style={styles.discountBadge}>
                          <Text style={styles.discountText}>
                            ↓ {item.discount_percentage}%
                          </Text>
                        </View>

                        {/* PRODUCT IMAGE */}
                        <Image
                          source={{uri: item.item_image}}
                          style={styles.trendingImage}
                        />

                        {/* RATING BADGE */}
                        <View style={styles.ratingBadge}>
                          <Text style={styles.ratingValue}>
                            {item.product_rating || 4.1} ↓
                          </Text>
                        </View>

                        {/* ADD BUTTON */}
                        {isInCart?.length == 0 ? (
                          <TouchableOpacity
                            style={styles.plusBtn}
                            onPress={e => {
                              e.stopPropagation();
                              handleAddToCart({
                                id: item.id,
                                name: item.item_name,
                                image: item.item_image,
                                price: item.selling_price,
                                selling_price: item.selling_price,
                                actual_price: item.actual_price,
                                category_id: item.category_id,
                                sub_category_id: item.sub_category_id,
                                weight: item.weight,
                                quantity: item.quantity,
                                variants: item.variants,
                                ...item,
                              });
                            }}>
                            <Text style={styles.plusText}>+</Text>
                          </TouchableOpacity>
                        ) : (
                          <View style={styles.qtyBox}>
                            <TouchableOpacity
                              onPress={() =>
                                dispatch(decrementQuantity(item.id))
                              }
                              style={styles.qtyBtnTouchable}>
                              <Text style={styles.qtyBtn}>−</Text>
                            </TouchableOpacity>
                            <Text style={styles.qty}>
                              {isInCart[0]?.quantity}
                            </Text>
                            <TouchableOpacity
                              onPress={() =>
                                dispatch(incrementQuantity(item.id))
                              }
                              style={styles.qtyBtnTouchable}>
                              <Text style={styles.qtyBtn}>+</Text>
                            </TouchableOpacity>
                          </View>
                        )}
                      </View>

                      {/* WEIGHT */}
                      <View style={styles.weightRow}>
                        <Image
                          source={
                            item.filter_two == 1
                              ? require('../assets/nv.png')
                              : require('../assets/veg.png')
                          }
                          style={styles.weightDot}
                        />
                        <Text style={styles.weightText}>
                          {item.quantity || item?.variants?.[0]?.quantity}
                        </Text>
                      </View>

                      {/* NAME */}
                      <Text numberOfLines={1} style={styles.trendingName}>
                        {item.item_name}
                      </Text>

                      {/* PRICE */}
                      <View style={styles.priceRow}>
                        <View style={styles.pricePill}>
                          <Text style={styles.price}>
                            ₹{item.selling_price}
                          </Text>
                        </View>
                        <Text style={styles.mrp}>₹{item.actual_price}</Text>
                      </View>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          )}
        </View>
        {/* 🔶 Trending – skeleton only when special tags loading */}
        <View style={styles.sectionWrapper}>
          <Text style={styles.sectionTitle}>Trending Products</Text>
          {specialTagsLoading ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <SkeletonLoader type="productCard" count={3} />
            </ScrollView>
          ) : (
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {trendingOffers.map((item, index) => {
                const isInCart = cartItems.filter(
                  cartItem => cartItem.id === item.id,
                );
                return (
                  <TouchableOpacity
                    key={index}
                    activeOpacity={0.9}
                    onPress={() =>
                      navigation.navigate('productDetails', {
                        UniqueCode: item.unique_code,
                        category_id: item.category_id,
                        subCategory: item.sub_category_id,
                      })
                    }>
                    <View style={styles.trendingCard}>
                      <View>
                        {/* DISCOUNT BADGE */}
                        <View style={styles.discountBadge}>
                          <Text style={styles.discountText}>
                            ↓ {item.discount_percentage}%
                          </Text>
                        </View>

                        {/* PRODUCT IMAGE */}
                        <Image
                          source={{uri: item.item_image}}
                          style={styles.trendingImage}
                        />

                        {/* RATING BADGE */}
                        <View style={styles.ratingBadge}>
                          <Text style={styles.ratingValue}>
                            {item.product_rating || 4.1} ↓
                          </Text>
                        </View>

                        {/* ADD BUTTON */}
                        {isInCart?.length == 0 ? (
                          <TouchableOpacity
                            style={styles.plusBtn}
                            onPress={e => {
                              e.stopPropagation();
                              handleAddToCart({
                                id: item.id,
                                name: item.item_name,
                                image: item.item_image,
                                price: item.selling_price,
                                selling_price: item.selling_price,
                                actual_price: item.actual_price,
                                category_id: item.category_id,
                                sub_category_id: item.sub_category_id,
                                weight: item.weight,
                                quantity: item.quantity,
                                variants: item.variants,
                                ...item,
                              });
                            }}>
                            <Text style={styles.plusText}>+</Text>
                          </TouchableOpacity>
                        ) : (
                          <View style={styles.qtyBox}>
                            <TouchableOpacity
                              onPress={() =>
                                dispatch(decrementQuantity(item.id))
                              }
                              style={styles.qtyBtnTouchable}>
                              <Text style={styles.qtyBtn}>−</Text>
                            </TouchableOpacity>
                            <Text style={styles.qty}>
                              {isInCart[0]?.quantity}
                            </Text>
                            <TouchableOpacity
                              onPress={() =>
                                dispatch(incrementQuantity(item.id))
                              }
                              style={styles.qtyBtnTouchable}>
                              <Text style={styles.qtyBtn}>+</Text>
                            </TouchableOpacity>
                          </View>
                        )}
                      </View>

                      {/* WEIGHT */}
                      <View style={styles.weightRow}>
                        <Image
                          source={
                            item.filter_two == 1
                              ? require('../assets/nv.png')
                              : require('../assets/veg.png')
                          }
                          style={styles.weightDot}
                        />
                        <Text style={styles.weightText}>
                          {item.quantity || item?.variants?.[0]?.quantity}
                        </Text>
                      </View>

                      {/* NAME */}
                      <Text numberOfLines={1} style={styles.trendingName}>
                        {item.item_name}
                      </Text>

                      {/* PRICE */}
                      <View style={styles.priceRow}>
                        <View style={styles.pricePill}>
                          <Text style={styles.price}>
                            ₹{item.selling_price}
                          </Text>
                        </View>
                        <Text style={styles.mrp}>₹{item.actual_price}</Text>
                      </View>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          )}
        </View>
      </ScrollView>
      {/* 🔶 Floating Cart */}
      <FloatingCart />
    </View>
  );
};

export default Home;
const styles = StyleSheet.create({
  container: {flex: 1},

  banner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: SCREEN_WIDTH, // Full width
    overflow: 'hidden', // Prevent overflow from negative margins
  },
  bannerContent: {
    width: '100%',
  },
  bannerImageContainer: {
    width: '100%',
    overflow: 'visible', // Allow image to extend
  },
  deliverContainer: {
    position: 'relative',
    top: SCREEN_HEIGHT * 0.03, // Responsive top position
    zIndex: 1,
    // padding: SCREEN_WIDTH * 0.05, // Responsive padding
  },
  deliverText: {
    color: '#0b0b0b',
    fontSize: Math.min(SCREEN_WIDTH * 0.04, 16), // Responsive font size with max cap
  },
  address: {
    color: '#141212',
    fontSize: Math.min(SCREEN_WIDTH * 0.03, 12), // Responsive font size with max cap
  },

  tabs: {
    flexDirection: 'row',
    alignItems: 'center',
    // padding: 12,
  },
  activeTab: {
    backgroundColor: '#A8651E',
    // padding: 10,
    borderRadius: 12,
    marginRight: 10,
    alignItems: 'center',
  },
  activeTabText: {color: '#fff', fontSize: 12},
  tabText: {marginHorizontal: 10, color: '#666'},

  categories: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between', // Layout fix: Space between items for 3 per row
    padding: SCREEN_WIDTH * 0.025, // Responsive padding
    // paddingHorizontal: SCREEN_WIDTH * 0.04, // Layout fix: Add horizontal padding
  },
  categoryCard: {
    width: '31%', // Layout fix: 31% width for 3 items per row (accounts for gaps)
    borderRadius: 16,
    alignItems: 'center',
    // padding: SCREEN_WIDTH * 0.02, // Layout fix: Responsive padding
    marginBottom: 12,
  },
  categoryImg: {
    width: SCREEN_WIDTH * 0.25, // Responsive width
    height: SCREEN_WIDTH * 0.25 * 0.7, // Responsive height (maintaining aspect ratio)
    resizeMode: 'contain', // Fixed resizeMode
    alignSelf: 'center',
  },
  categoryText: {fontSize: 12, textAlign: 'center', marginTop: 6},

  price: {fontSize: 16, fontWeight: '700'},

  cartBar: {
    position: 'absolute',
    bottom: 10,
    left: 16,
    right: 16,
    backgroundColor: '#000',
    padding: 14,
    borderRadius: 30,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  cartIconContainer: {
    position: 'relative',
    marginRight: 12,
  },
  badge: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: '#FF4444',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    borderWidth: 2,
    borderColor: '#000',
  },
  badgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '700',
  },
  cartInfo: {
    flex: 1,
  },
  cartText: {color: '#fff', fontWeight: '700', fontSize: 14},
  cartPrice: {color: '#fff', fontSize: 12, opacity: 0.8, marginTop: 2},
  viewCartBtn: {
    paddingLeft: 12,
  },
  cartSub: {color: '#fff', fontWeight: '600', fontSize: 14},

  bottomTab: {
    height: 60,
    borderTopWidth: 1,
    borderColor: '#eee',
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },

  sectionWrapper: {
    // marginTop: SCREEN_HEIGHT * 0.05, // Responsive margin
    // padding: SCREEN_WIDTH * 0.025, // Responsive padding
  },

  sectionTitle: {
    fontSize: Math.min(SCREEN_WIDTH * 0.05, 20), // Responsive font size with max cap
    fontWeight: '700',
    color: '#000',
    marginHorizontal: SCREEN_WIDTH * 0.04, // Responsive margin
    marginBottom: 12,
  },

  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFE51F',
    borderRadius: 8,
    width: 'auto',
    marginTop: 15,
    justifyContent: 'center',
  },

  price: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000',
  },

  mrp: {
    fontSize: 14,
    color: '#000',
    // marginLeft: 8,
    textDecorationLine: 'line-through',
    backgroundColor: '#ffff',
    borderRadius: 6,
    width: 'auto',
    padding: 3,
    fontWeight: '700',
    justifyContent: 'center',
    alignContent: 'center',
    alignItems: 'centre',
  },

  categoryBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    position: 'absolute',
    bottom: 0,
    width: SCREEN_WIDTH, // Full width for proper distribution
  },

  categoryButton: {
    alignItems: 'center',
    padding: 10,
    flex: 1, // Use flex instead of minWidth for responsive sizing
    backgroundColor: '#fff',
    minWidth: SCREEN_WIDTH * 0.25, // Minimum width for small screens
  },

  categoryButtonActive: {
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
    backgroundColor: 'transparent',
  },

  categoryButtonSelected: {
    backgroundColor: '#A8651E',
  },

  categoryLabel: {
    fontSize: 12,
    color: '#888',
    marginTop: 4,
  },

  categoryLabelSelected: {
    color: '#fff',
    fontWeight: '600',
  },
  trendingCard: {
    width: SCREEN_WIDTH * 0.45, // Responsive width (45% of screen)
    padding: 12,
    marginRight: 16,
    marginLeft: 10,
    minWidth: 150, // Minimum width for very small screens
  },

  discountBadge: {
    position: 'absolute',
    top: -12,
    left: -10,
    backgroundColor: '#16A34A',
    paddingHorizontal: 10,
    paddingVertical: 4,
    // borderRadius: 10,
    borderTopLeftRadius: 8,
    borderBottomRightRadius: 8,
    zIndex: 2,
  },

  discountText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 12,
    padding: 2,
  },

  trendingImage: {
    width: SCREEN_WIDTH * 0.45, // Responsive width
    height: SCREEN_WIDTH * 0.42, // Responsive height based on card width
    borderRadius: 24,
    marginTop: -13,
    marginLeft: -9,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    resizeMode: 'cover', // Ensure proper image scaling
    aspectRatio: 0.98, // Maintain aspect ratio
  },

  ratingBadge: {
    position: 'absolute',
    // bottom: SCREEN_WIDTH * 0.756, // Responsive bottom position
    // left: -SCREEN_WIDTH * 0.025,
    // top: SCREEN_WIDTH * 0.313, // Responsive top position

    backgroundColor: '#ffff',
    elevation: 3,
    width: SCREEN_WIDTH * 0.11, // Responsive width
    height: 26,
    borderTopRightRadius: 8,
    borderBottomLeftRadius: 8,
    color: '#0000',
    alignItems: 'center',
    justifyContent: 'center',
    border: '#0000',
    shadowColor: '#000',
    borderWidth: 1,
    minWidth: 41, // Minimum width
    bottom:0,
    left:-9,
  },

  ratingValue: {
    fontSize: 12,
    fontWeight: '700',
    color: '#111',
    // padding: 5,
  },

  plusBtn: {
    position: 'absolute',
    // top: SCREEN_WIDTH * 0.285, // Responsive top position
    // Responsive top position
    // right: SCREEN_WIDTH * 0.010, // Responsive right position
    // left: SCREEN_WIDTH * 0.29,
    // bottom: SCREEN_WIDTH * 0.756, // Responsive bottom position
    width: SCREEN_WIDTH * 0.1, // Responsive width
    height: SCREEN_WIDTH * 0.09, // Responsive height (square)
    borderRadius: 10,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    borderColor: '#178F06',
    shadowColor: '#000',
    borderWidth: 1,
    elevation: 4,
    minWidth: 36, // Minimum width
    minHeight: 36, // Minimum height
    aspectRatio: 1, // Maintain square shape
    bottom:0,
    right:0,
  },

  plusText: {
    color: '#178F06',
    fontSize: 22,
    fontWeight: '800',
  },

  weightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
  },

  weightDot: {
    width: 18,
    height: 18,
  },
  weightText: {
    backgroundColor: '#F2F2F2',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 8,
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 10,
  },

  trendingName: {
    fontSize: 12,
    fontWeight: '700',
    marginTop: 8,
  },

  pricePill: {
    // backgroundColor: '#FACC15',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  qtyBox: {
    backgroundColor: GREEN,
    borderRadius: 12,
    flexDirection: 'row', // Layout fix: Use flexbox instead of absolute
    alignItems: 'center',
    justifyContent: 'center',
    width: SCREEN_WIDTH * 0.23, // Layout fix: Responsive width
    height: 30,
    minWidth: 90, // Layout fix: Minimum width
    paddingHorizontal: 4, // Layout fix: Add padding
    position: 'absolute',
    bottom: 0,
    right: 0,
    // top: -25,
    // left: 150,
  },

  qtyBtnTouchable: {
    padding: 4,
    minWidth: SCREEN_WIDTH * 0.08, // Layout fix: Responsive min width
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1, // Layout fix: Equal distribution
  },
  qtyBtn: {
    color: '#fff',
    fontSize: Math.min(SCREEN_WIDTH * 0.04, 18), // Layout fix: Responsive font size
    fontWeight: '700',
    lineHeight: 18,
  },
  qty: {
    color: '#fff',
    fontWeight: '700',
    fontSize: Math.min(SCREEN_WIDTH * 0.035, 14), // Layout fix: Responsive font size
    marginHorizontal: SCREEN_WIDTH * 0.02, // Layout fix: Responsive margin
    minWidth: SCREEN_WIDTH * 0.06, // Layout fix: Minimum width for number
    textAlign: 'center',
  },
  paginationContainer: {
  flexDirection: 'row',
  justifyContent: 'center',
  alignItems: 'center',
  marginTop: 8,
},

dot: {
  width: 8,
  height: 8,
  borderRadius: 4,
  backgroundColor: '#D3D3D3',
  marginHorizontal: 4,
},

activeDot: {
  width: 18,
  backgroundColor: '#000', // your GREEN
},
});
