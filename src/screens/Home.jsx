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
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import {useNavigation} from '@react-navigation/native';
import {useDispatch, useSelector} from 'react-redux';
import {fetchCategories} from '../redux/categorySlice';
import {fetchSubCategories} from '../redux/subcategorySlice';
import {getFCMToken, fetchFCMToken} from '../services/NotificationsService';
import {customerLogin, postPlayerId} from '../redux/reducers/auth';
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
  clearCart,
} from '../redux/CartSlice';
import FastImage from 'react-native-fast-image';
import FloatingCart from '../components/FloatingCart';
import useAddToCart from '../hooks/useAddToCart';
import {fetchWarehouseDetails} from '../redux/warehouseSlice';
import LocationService from '../utils/LocationService';
import {getBulkOrders} from '../redux/bulkOrderSlice';
import {
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';

// Responsive layout helper
const {width: SCREEN_WIDTH, height: SCREEN_HEIGHT} = Dimensions.get('window');

const GREEN = '#16a34a';
const LIGHT_GREEN = '#e7f6ee';
const GRAY = '#f6f6f6';
/* ⭐ RATING HELPER (NEW) */
const renderStars = rating => {
  const stars = [];
  const value = Number(rating || 0);
  const fullStars = Math.floor(value);
  const hasHalfStar = value - fullStars >= 0.5;

  for (let i = 0; i < 5; i++) {
    if (i < fullStars) {
      stars.push(<Icon key={i} name="star" size={12} color="#FFC107" />);
    } else if (i === fullStars && hasHalfStar) {
      stars.push(<Icon key={i} name="star-half" size={12} color="#FFC107" />);
    } else {
      stars.push(
        <Icon key={i} name="star-outline" size={12} color="#FFC107" />,
      );
    }
  }

  return stars;
};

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
  const userType = useSelector(state => state?.Auth?.userRole);
  // console.log(mobile,"+++")
  const SubCategories = useSelector(state => state?.subCategory?.subCategories);
  const bannerss = useSelector(state => state.banner?.banners);
  const [selectedCategory, setSelectedCategory] = useState();
  const {
    specialTagsData,
    loading: specialTagsLoading,
    trendingOffers,
    bestSellers,
  } = useSelector(state => state?.specialTags);
  const cartItems = useSelector(selectCartItems);
  const cartTotalItems = useSelector(selectCartTotalItems);
  const cartTotalAmount = useSelector(selectCartTotalAmount);
  const locationId = useSelector(state => state?.warehouse?.warehouses);
  const selectedAddress = useSelector(state => state?.address?.selectedAddress);
  const bannerScrollRef = useRef(null);
  const [currentBannerIndex, setCurrentBannerIndex] = useState(0);

  const horizontalBanners = bannerss?.filter(
    item => item?.banner_type == 0 && item?.category_id == selectedCategory,
  );
  // console.log(locationId,'------------idddd-----------------------')

  // to get location latidude and longitude

  // console.log(specialTagsData,">>>>>>>>>>>>>>>>>>specialTagsData")

  // console.log(cartItems, '>>>>>>>>>>>>>>>>>>>>>>cartItems');

  const locateMe = async () => {
    try {
      const currentLocation = await LocationService.getLocation();
      console.log(
        currentLocation,
        '*****************************************123',
      );
      // console.log()
     const resp = await dispatch(
        fetchWarehouseDetails({
          latitude: currentLocation?.coords?.latitude,
          longitude: currentLocation?.coords?.longitude,
        }),
      );
      console.log(">>>>>>>>>>>>>RESSSSSSS",resp)
    } catch (error) {
      // console.log('Location Error:', error);
    }
  };

  const syncPlayerId = async () => {
    if (!customerId) return;
    const playerId = await fetchFCMToken();
    if (!playerId) return;
    dispatch(
      postPlayerId({
        userId: customerId,
        playerId,
        userType,
        // User-picked address wins over the GPS-detected warehouse, matching CartScreen's precedence
        locationId: selectedAddress?.location_id || locationId?.[0]?.location_id,
      }),
    );
  };

  useEffect(() => {
    // Bulk orders, charges, categories, subcategories, banners, addresses,
    // special tags and dashboard app data are now fetched earlier, in
    // HomeScreen (the category picker shown before this screen).
    // Keep the backend's player id mapping fresh whenever a notification arrives
    getFCMToken(syncPlayerId);
  }, [dispatch, customerId]);

  useEffect(() => {
    // Re-sync whenever a real location becomes known (GPS-detected warehouse
    // or a manually picked address), correcting any null location_id posted
    // before that (e.g. at app launch).
    if (selectedAddress?.location_id || locationId?.[0]?.location_id) {
      syncPlayerId();
    }
  }, [customerId, selectedAddress?.location_id, locationId?.[0]?.location_id]);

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
      item => item?.banner_type == 0 && item?.category_id == selectedCategory,
    );

    if (!filteredBanners || filteredBanners.length === 0) return;

    const interval = setInterval(() => {
      let nextIndex = currentBannerIndex + 1;

      if (nextIndex >= filteredBanners.length) {
        nextIndex = 0;
      }

      bannerScrollRef.current?.scrollTo({
        x: nextIndex * SCREEN_WIDTH, // 🔥 corrected
        animated: true,
      });

      setCurrentBannerIndex(nextIndex);
    }, 3000);

    return () => clearInterval(interval);
  }, [currentBannerIndex, bannerss, selectedCategory]);
  console.log(selectedAddress , ">>>>>>>>>>>>>>>>");
  console.log(
    {
      addressLocationId: reduxSelectedAddress?.location_id,
      warehouseLocationId: locationId?.[0]?.location_id,
    },
    '>>>>>>>>>>>>>>>> HOME location_id',
  );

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
                  onPress={() => navigation.navigate('AddressList')}>
                  <Text style={styles.deliverText}>
                    Deliver to{' '}
                    <Text numberOfLines={1} style={{fontWeight: '700'}}>
                      {reduxSelectedAddress?.address_type}
                    </Text>{' '}
                    ▼
                  </Text>
                  <Text numberOfLines={1} style={styles.address}>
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
                            width: SCREEN_WIDTH * 0.10,
                            height: SCREEN_WIDTH * 0.10,
                            minWidth: 38,
                            minHeight: 38,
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
                item?.banner_type == 0 && item?.category_id == selectedCategory,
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
                style={{width: SCREEN_WIDTH}}
                contentContainerStyle={{paddingHorizontal: 0}}
                onMomentumScrollEnd={event => {
                  const index = Math.round(
                    event.nativeEvent.contentOffset.x / SCREEN_WIDTH,
                  );
                  setCurrentBannerIndex(index);
                }}>
                {horizontalBanners.map((item, index) => (
                  <View
                    key={item?.id || index}
                    style={{
                      width: SCREEN_WIDTH,
                      paddingHorizontal: 16, // side spacing
                    }}>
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
                      }}>
                      <FastImage
                        source={{uri: item?.banner_image}}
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
          <View style={{flexDirection: 'row', alignItems: 'center'}}>
            <Text style={styles.sectionTitle}>Shop By Category</Text>

            <View
              style={{
                flex: 1,
                height: 1,
                backgroundColor: '#E5E5E5',
                marginLeft: -10,
              }}
            />
          </View>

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
                      backgroundColor: '#FFF9F3',
                      borderRadius: 20,
                      width: '100%',
                      aspectRatio: 1,
                      alignItems: 'center',
                      justifyContent: 'center',
                      overflow: 'hidden',
                      padding: 8,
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

        <View style={{paddingBottom: responsiveHeight(7)}}>
          {specialTagsLoading ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <SkeletonLoader type="productCard" count={3} />
            </ScrollView>
          ) : (
            Object.entries(specialTagsData || {}).map(
              ([sectionTitle, products]) => {
                if (!products || products.length === 0) return null;

                return (
                  <View style={styles.sectionWrapper} key={sectionTitle}>
                    <View
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        marginBottom: 10,
                      }}>
                      <Text style={styles.sectionTitle}>{sectionTitle}</Text>

                      <View
                        style={{
                          flex: 1,
                          height: 2,
                          backgroundColor: '#E5E5E5',
                          marginLeft: 10,
                        }}
                      />
                    </View>

                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}>
                      {products.map((item, index) => {
                        const isInCart = cartItems.filter(
                          cartItem => cartItem.id === item.id,
                        );

                        return (
                          <TouchableOpacity
                            key={index}
                            activeOpacity={0.9}
                            onPress={() =>
                              navigation.push('productDetails', {
                                UniqueCode: item.unique_code,
                                category_id: item.category_id,
                                subCategory: item.sub_category_id,
                              })
                            }>
                            <View style={styles.trendingCard}>
                              <View>
                                {/* DISCOUNT */}
                                {Number(item.discount_percentage) > 0 && (
                                  <View style={styles.discountBadge}>
                                    <Text style={styles.discountText}>
                                      ↓ {item.discount_percentage}%
                                    </Text>
                                  </View>
                                )}

                                {/* IMAGE */}
                                <Image
                                  source={{uri: item.item_image}}
                                  style={styles.trendingImage}
                                />
                                {item?.prebookingstatus == 0 && (
                                  <View style={styles.preBooking}>
                                    <Text style={styles.preBookingText}>
                                      Pre Booking
                                    </Text>
                                  </View>
                                )}

                                {/* RATING
                                {Number(item.product_rating) > 0 && (
                                  <View style={styles.ratingBadge}>
                                    <Text style={styles.ratingValue}>
                                      {item.product_rating} ★
                                    </Text>
                                  </View>
                                )} */}

                                {/* ADD / QTY */}
                                {isInCart?.length === 0 ? (
                                  <TouchableOpacity
                                    style={styles.plusBtn}
                                    onPress={e => {
                                      e.stopPropagation();
                                      if (
                                        cartItems.length === 0 ||
                                        cartItems[0].prebookingstatus ===
                                          item?.prebookingstatus
                                      ) {
                                        handleAddToCart({
                                          ...item,
                                          id: item.id,
                                          name: item.item_name,
                                          image: item.item_image,
                                          price: item.selling_price,
                                        });
                                      } else {
                                        Alert.alert(
                                          'Failed',
                                          'Do you want to clear the cart and add this item?',
                                          [
                                            {text: 'Cancel', style: 'cancel'},
                                            {
                                              text: 'Clear Cart',
                                              onPress: () => {
                                                dispatch(clearCart());
                                                handleAddToCart({
                                                  ...item,
                                                  id: item.id,
                                                  name: item.item_name,
                                                  image: item.item_image,
                                                  price: item.selling_price,
                                                });
                                              },
                                            },
                                          ],
                                        );
                                      }
                                    }}

                                    //                   onPress={e => {
                                    //                         if (
                                    //   cartItems.length === 0 ||
                                    //   cartItems[0].prebookingstatus === item?.prebookingstatus
                                    // ){}
                                    //                     e.stopPropagation();
                                    //                     handleAddToCart({
                                    //                       ...item,
                                    //                       id: item.id,
                                    //                       name: item.item_name,
                                    //                       image: item.item_image,
                                    //                       price: item.selling_price,
                                    //                     });
                                    //                   }}
                                  >
                                    <Text style={styles.plusText}>Add</Text>
                                  </TouchableOpacity>
                                ) : (
                                  <View style={styles.qtyBox}>
                                    <TouchableOpacity
                                      onPress={() =>
                                        dispatch(decrementQuantity(item))
                                      }
                                      style={styles.qtyBtnTouchable}>
                                      <Text style={styles.qtyBtn}>−</Text>
                                    </TouchableOpacity>

                                    <Text style={styles.qty}>
                                      {isInCart[0]?.quantity}
                                    </Text>

                                    <TouchableOpacity
                                      onPress={() =>
                                        dispatch(incrementQuantity(item))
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
                                  {item.quantity}
                                </Text>
                              </View>

                              {/* NAME */}
                              <Text
                                numberOfLines={1}
                                style={styles.trendingName}>
                                {item.item_name}
                              </Text>
                              {/* ⭐ RATING (FIXED) */}
                              <View style={styles.ratingBadge}>
                                {renderStars(item.product_rating)}
                                <Text style={styles.ratingValue}>
                                  (
                                  {Number(item?.product_rating || 0).toFixed(1)}
                                  )
                                </Text>
                              </View>
                              {/* OFFER */}
                              <Text style={styles.offerText}>
                                {item.discount_percentage || 0}% OFF
                              </Text>

                              {/* PRICE */}
                              {/* <View style={styles.priceRow}>
                                <View style={styles.pricePill}>
                                  <Text style={styles.price}>
                                    ₹{item.selling_price}
                                  </Text>
                                </View>
                                {Number(item.actual_price) > 0 && (
                                  <Text style={styles.mrp}>
                                    ₹{item.actual_price}
                                  </Text>
                                )}
                              </View> */}

                              {/* PRICE */}
                              <View style={styles.priceRow}>
                                <Text style={styles.productPrice}>
                                  ₹{item.selling_price}
                                </Text>
                                <Text style={styles.actualPrice}>
                                  MRP ₹{item.actual_price}
                                </Text>
                              </View>
                            </View>
                          </TouchableOpacity>
                        );
                      })}
                    </ScrollView>
                  </View>
                );
              },
            )
          )}
        </View>
      </ScrollView>
      {/* 🔶 Floating Cart */}

      {/* 🔶 Dynamic Special Tags Sections */}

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
    left: SCREEN_WIDTH * 0.03,
    // padding: SCREEN_WIDTH * 0.05, // Responsive padding
  },
  deliverText: {
    color: '#0b0b0b',
    fontSize: Math.min(SCREEN_WIDTH * 0.04, 16), // Responsive font size with max cap
  },
  address: {
    color: '#141212',
    fontSize: Math.min(SCREEN_WIDTH * 0.03, 12), // Responsive font size with max cap
    width: responsiveWidth(40),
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
    justifyContent: 'flex-start', // Layout fix: Space between items for 3 per row
    padding: SCREEN_WIDTH * 0.025, // Responsive padding
    // paddingHorizontal: SCREEN_WIDTH * 0.04, // Layout fix: Add horizontal padding
    gap: 4,
  },
  categoryCard: {
    width: '24%', // Layout fix: 31% width for 3 items per row (accounts for gaps)
    borderRadius: 16,
    alignItems: 'center',
    // padding: SCREEN_WIDTH * 0.02, // Layout fix: Responsive padding
    marginBottom: 12,
  },
  categoryImg: {
    width: '70%',
    height: '70%',
    resizeMode: 'contain',
  },
  categoryText: {
    fontSize: 12,
    textAlign: 'center',
    marginTop: 6,
    fontWeight: 700,
  },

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
  cartText: {color: '#fff', fontSize: 17, fontWeight: '700'},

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
    marginTop: 10,
    marginBottom: 10,
  },

  sectionTitle: {
    fontSize: Math.min(SCREEN_WIDTH * 0.05, 20), // Responsive font size with max cap
    fontWeight: '700',
    color: '#000',
    marginHorizontal: SCREEN_WIDTH * 0.04, // Responsive margin
    marginBottom: 12,
  },

  priceRow: {flexDirection: 'row', alignItems: 'center', marginTop: 4},
  productPrice: {fontSize: 16, fontWeight: '800'},
  actualPrice: {
    fontSize: 12,
    marginLeft: 6,
    textDecorationLine: 'line-through',
    color: '#000',
  },

  // price: {
  //   fontSize: 18,
  //   fontWeight: '700',
  //   color: '#000',
  // },

  // mrp: {
  //   fontSize: 14,
  //   color: '#000',
  //   // marginLeft: 8,
  //   textDecorationLine: 'line-through',
  //   backgroundColor: '#ffff',
  //   borderRadius: 6,
  //   width: 'auto',
  //   padding: 3,
  //   fontWeight: '700',
  //   justifyContent: 'center',
  //   alignContent: 'center',
  //   alignItems: 'centre',
  // },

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
    width: SCREEN_WIDTH * 0.05, // Responsive width (45% of screen)
    padding: 12,
    marginRight: 10,
    marginLeft: 5,
    minWidth: 130, // Minimum width for very small screens
  },

  discountBadge: {
    position: 'absolute',
    top: -12,
    left: -10,
    backgroundColor: '#16A34A',
    // paddingHorizontal: 10,
    // paddingVertical: 4,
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
    width: SCREEN_WIDTH * 0.25, // Responsive width
    height: SCREEN_WIDTH * 0.35, // Responsive height based on card width
    borderRadius: 24,
    marginTop: -13,
    marginLeft: -9,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    resizeMode: 'cover', // Ensure proper image scaling
    aspectRatio: 0.98, // Maintain aspect ratio
  },

  ratingBadge: {
    // position: 'absolute',
    // // bottom: SCREEN_WIDTH * 0.756, // Responsive bottom position
    // // left: -SCREEN_WIDTH * 0.025,
    // // top: SCREEN_WIDTH * 0.313, // Responsive top position

    // backgroundColor: '#ffff',
    // elevation: 3,
    // // width: SCREEN_WIDTH * 0.11, // Responsive width
    // height: 26,
    // borderTopRightRadius: 8,
    // borderBottomLeftRadius: 8,
    // color: '#0000',
    // alignItems: 'center',
    // justifyContent: 'center',
    // border: '#0000',
    // shadowColor: '#000',
    // borderWidth: 1,
    // minWidth: 41, // Minimum width
    // bottom: 0,
    // left: -9,
    flexDirection: 'row',
    alignItems: 'center',
  },

  ratingValue: {
    fontSize: 11,
    marginLeft: 4,
    color: '#666',
  },

  // plusBtn: {
  //   position: 'absolute',
  //   // top: SCREEN_WIDTH * 0.285, // Responsive top position
  //   // Responsive top position
  //   // right: SCREEN_WIDTH * 0.010, // Responsive right position
  //   // left: SCREEN_WIDTH * 0.29,
  //   // bottom: SCREEN_WIDTH * 0.756, // Responsive bottom position
  //   // width: SCREEN_WIDTH * 0.1, // Responsive width
  //   // height: SCREEN_WIDTH * 0.09, // Responsive height (square)
  //   borderRadius: 10,
  //   backgroundColor: '#fff',
  //   alignItems: 'center',
  //   justifyContent: 'center',
  //   borderColor: '#178F06',
  //   shadowColor: '#000',
  //   borderWidth: 1,
  //   elevation: 4,
  //   // minWidth: 36, // Minimum width
  //   // minHeight: 36, // Minimum height
  //   aspectRatio: 1, // Maintain square shape
  //   bottom: 0,
  //   right: 0,
  // },

  // plusText: {
  //   color: '#178F06',
  //   fontSize: 22,
  //   fontWeight: '800',
  // },

  plusBtn: {
    position: 'absolute',
    // top: 92,
    bottom: 0,
    right: -20,
    borderWidth: 1.5,
    borderColor: '#22C55E',
    borderRadius: 10,
    // paddingHorizontal: 16,
    // paddingVertical: 6,
    padding: 6,
    backgroundColor: '#fff',
  },
  plusText: {color: '#000', fontWeight: '700'},
  weightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 1,
    // gap: 2,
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
  offerText: {fontSize: 12, fontWeight: '700', color: '#3B82F6'},

  preBooking: {
    position: 'absolute',
    backgroundColor: '#B91C1C',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderTopRightRadius: 8,
    borderBottomLeftRadius: 8,
    right: -20,
    top: -12,
  },

  preBookingText: {color: '#fff', fontSize: 12},

  trendingName: {
    fontSize: 13,
    fontWeight: '600',
    marginVertical: 6,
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
    width: SCREEN_WIDTH * 0.13, // Layout fix: Responsive width
    height: 25,
    minWidth: 80, // Layout fix: Minimum width
    paddingHorizontal: 4, // Layout fix: Add padding
    position: 'absolute',
    bottom: 0,
    right: -20,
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
    // fontSize: Math.min(SCREEN_WIDTH * 0.04, 18), // Layout fix: Responsive font size
    fontWeight: '700',
    lineHeight: 18,
  },
  qty: {
    color: '#fff',
    fontWeight: '700',
    fontSize: Math.min(SCREEN_WIDTH * 0.035, 14), // Layout fix: Responsive font size
    // marginHorizontal: SCREEN_WIDTH * 0.02, // Layout fix: Responsive margin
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
