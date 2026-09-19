import React, {useEffect, useState, useRef, useMemo, useCallback} from 'react';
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
  FlatList,
  InteractionManager,
  BackHandler,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import {useNavigation, useFocusEffect} from '@react-navigation/native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {useDispatch, useSelector} from 'react-redux';
import {fetchCategories} from '../redux/categorySlice';
import {fetchSubCategories} from '../redux/subcategorySlice';
import {getFCMToken, fetchFCMToken} from '../services/NotificationsService';
import {customerLogin, postPlayerId} from '../redux/reducers/auth';
import SkeletonLoader from '../components/SkeletonLoader';
import useDeliveryLabel from '../hooks/useDeliveryLabel';
import {getBanners} from '../redux/bannerSlice';
import {getCustomerAddresses} from '../redux/addressSlice';
import {fetchSpecialTagItems} from '../redux/specialTagsSlice';
import {
  selectCartItems,
  incrementQuantity,
  decrementQuantity,
  clearCart,
} from '../redux/CartSlice';
import FastImage from 'react-native-fast-image';
import OptimizedImage from '../components/OptimizedImage';
import FloatingCart from '../components/FloatingCart';
import useAddToCart from '../hooks/useAddToCart';
import {fetchWarehouseDetails} from '../redux/warehouseSlice';
import LocationService from '../utils/LocationService';
import {getBulkOrders} from '../redux/bulkOrderSlice';
import {fetchPrebookingItems} from '../redux/prebookingSlice';
import PrebookingSection from '../components/PrebookingSection';
import {
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import {AppAlert} from '../components/AppAlert';
import {isSoldOutProduct} from '../utils/utils';
import {SoldOutBadge, SoldOutAddButton} from '../components/SoldOutBadge';

// Responsive layout helper
const {width: SCREEN_WIDTH, height: SCREEN_HEIGHT} = Dimensions.get('window');

// trendingCard width (130) + marginLeft (5) + marginRight (10)
const SPECIAL_CARD_WIDTH = 145;

const EMPTY_SECTIONS = [];
const tagSectionKey = ([sectionTitle]) => sectionTitle;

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

/* ================= SPECIAL TAGS PRODUCT CARD (memoized) ================= */
const SpecialTagsCard = React.memo(
  ({
    item,
    inCartItem,
    cartEmpty,
    cartPrebookingStatus,
    onOpen,
    onAdd,
    onClearCartAndAdd,
  }) => {
    const dispatch = useDispatch();
    const soldOut = isSoldOutProduct(item);

    return (
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() => onOpen(item)}
        style={styles.trendingCard}>
        <View>
          {Number(item.discount_percentage) > 0 && (
            <View style={styles.discountBadge}>
              <Text style={styles.discountText}>
                ↓ {item.discount_percentage}%
              </Text>
            </View>
          )}

          <FastImage
            source={{uri: item.item_image}}
            style={styles.trendingImage}
            resizeMode={FastImage.resizeMode.cover}
          />
          {item?.prebookingstatus == 0 && (
            <View style={styles.preBooking}>
              <Text style={styles.preBookingText}>Pre Booking</Text>
            </View>
          )}

          {soldOut && <SoldOutBadge />}

          {soldOut ? (
            <SoldOutAddButton label="Add" style={styles.plusBtn} />
          ) : !inCartItem ? (
            <TouchableOpacity
              style={styles.plusBtn}
              onPress={e => {
                e.stopPropagation();
                if (
                  cartEmpty ||
                  cartPrebookingStatus === item?.prebookingstatus
                ) {
                  onAdd(item);
                } else {
                  onClearCartAndAdd(item);
                }
              }}>
              <Text style={styles.plusText}>Add</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.qtyBox}>
              <TouchableOpacity
                onPress={() => dispatch(decrementQuantity(inCartItem))}
                style={styles.qtyBtnTouchable}>
                <Text style={styles.qtyBtn}>−</Text>
              </TouchableOpacity>

              <Text style={styles.qty}>{inCartItem?.quantity}</Text>

              <TouchableOpacity
                onPress={() => dispatch(incrementQuantity(inCartItem))}
                style={styles.qtyBtnTouchable}>
                <Text style={styles.qtyBtn}>+</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        <View style={styles.weightRow}>
          <Image
            source={
              item.filter_two == 1
                ? require('../assets/nv.png')
                : require('../assets/veg.png')
            }
            style={styles.weightDot}
          />

          <Text style={styles.weightText}>{item.quantity}</Text>
        </View>

        <Text numberOfLines={1} style={styles.trendingName}>
          {item.item_name}
        </Text>
        <View style={styles.ratingBadge}>
          {renderStars(item.product_rating)}
          <Text style={styles.ratingValue}>
            ({Number(item?.product_rating || 0).toFixed(1)})
          </Text>
        </View>
        <Text style={styles.offerText}>
          {item.discount_percentage || 0}% OFF
        </Text>

        <View style={styles.priceRow}>
          <Text style={styles.productPrice}>₹{item.selling_price}</Text>
          <Text style={styles.actualPrice}>MRP ₹{item.actual_price}</Text>
        </View>
      </TouchableOpacity>
    );
  },
);

/* ================= SPECIAL TAGS SECTION (memoized) ================= */
const SpecialTagsSection = React.memo(
  ({
    name,
    products,
    cartMap,
    cartEmpty,
    cartPrebookingStatus,
    onOpen,
    onAdd,
    onClearCartAndAdd,
  }) => (
    <View style={styles.sectionWrapper}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          marginBottom: 10,
        }}>
        <Text style={styles.sectionTitle}>{name}</Text>

        <View
          style={{
            flex: 1,
            height: 2,
            backgroundColor: '#E5E5E5',
            marginLeft: 10,
          }}
        />
      </View>

      {/* Virtualized: some tags have 200+ products, rendering them all at once froze the screen */}
      <FlatList
        horizontal
        data={products}
        extraData={cartMap}
        showsHorizontalScrollIndicator={false}
        // unique_code repeats across items, so the index keeps keys unique
        keyExtractor={(item, index) =>
          `${item?.unique_code || item?.id}-${index}`
        }
        getItemLayout={(_, index) => ({
          length: SPECIAL_CARD_WIDTH,
          offset: SPECIAL_CARD_WIDTH * index,
          index,
        })}
        initialNumToRender={4}
        maxToRenderPerBatch={4}
        windowSize={3}
        removeClippedSubviews
        renderItem={({item}) => (
          <SpecialTagsCard
            item={item}
            inCartItem={cartMap.get(item.id)}
            cartEmpty={cartEmpty}
            cartPrebookingStatus={cartPrebookingStatus}
            onOpen={onOpen}
            onAdd={onAdd}
            onClearCartAndAdd={onClearCartAndAdd}
          />
        )}
      />
    </View>
  ),
);

/* ================= HORIZONTAL BANNER CAROUSEL (memoized) =================
 * Owns its own auto-scroll state, so the 3s timer no longer re-renders the
 * whole Home screen. */
const BannerCarousel = React.memo(({banners, onPressBanner}) => {
  const scrollRef = useRef(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    setCurrentIndex(0);
    scrollRef.current?.scrollTo({x: 0, animated: false});
    if (banners.length < 2) return;

    const interval = setInterval(() => {
      setCurrentIndex(index => {
        const nextIndex = (index + 1) % banners.length;
        scrollRef.current?.scrollTo({
          x: nextIndex * SCREEN_WIDTH,
          animated: true,
        });
        return nextIndex;
      });
    }, 3000);

    return () => clearInterval(interval);
  }, [banners]);

  if (banners.length === 0) return null;

  return (
    <>
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        bounces={false}
        showsHorizontalScrollIndicator={false}
        style={{width: SCREEN_WIDTH}}
        onMomentumScrollEnd={event => {
          setCurrentIndex(
            Math.round(event.nativeEvent.contentOffset.x / SCREEN_WIDTH),
          );
        }}>
        {banners.map((item, index) => (
          <View
            key={item?.id || index}
            style={{width: SCREEN_WIDTH, paddingHorizontal: 16}}>
            <TouchableOpacity
              activeOpacity={0.9}
              onPress={() => onPressBanner(item)}>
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

      <View style={styles.paginationContainer}>
        {banners.map((_, index) => (
          <View
            key={index}
            style={[styles.dot, currentIndex === index && styles.activeDot]}
          />
        ))}
      </View>
    </>
  );
});

// One tag group comes back with 200+ products; a horizontal row that long is
// pure cost with no one scrolling to the end.
const MAX_ITEMS_PER_TAG_ROW = 20;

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
  const insets = useSafeAreaInsets();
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

  const cartItemMap = useMemo(() => {
    const map = new Map();
    cartItems.forEach(item => map.set(item.id, item));
    return map;
  }, [cartItems]);
  const locationId = useSelector(state => state?.warehouse?.warehouses);
  const selectedAddress = useSelector(state => state?.address?.selectedAddress);
  // Falls back to the device's current location (then to a prompt) when the
  // user has no saved address, so the header is never blank.
  const deliveryLabel = useDeliveryLabel();
  // Mount the special-tag sections once the navigation animation finishes,
  // in a single render. (The old one-section-per-60ms reveal re-rendered the
  // whole screen 30+ times in a row.)
  const [tagsReady, setTagsReady] = useState(false);
  useEffect(() => {
    const task = InteractionManager.runAfterInteractions(() =>
      setTagsReady(true),
    );
    return () => task.cancel();
  }, []);

  // Android back from the Home tab must return to the category picker, not
  // exit the app. Depending on how the user got here the tabs can be the only
  // screen on the stack (login and OTP both reset to a single route), and then
  // the default back behaviour closes the app.
  useFocusEffect(
    useCallback(() => {
      const onBackPress = () => {
        if (navigation.canGoBack()) {
          navigation.goBack();
        } else {
          navigation.navigate('HomeScreen');
        }
        return true;
      };

      const subscription = BackHandler.addEventListener(
        'hardwareBackPress',
        onBackPress,
      );
      return () => subscription.remove();
    }, [navigation]),
  );

  // Pre-booking items (also removes any sold-out ones from the cart).
  // Deferred until after the navigation animation: the response is ~270KB of
  // JSON and parsing it mid-transition is what makes the category tap feel
  // like it hangs.
  useEffect(() => {
    const task = InteractionManager.runAfterInteractions(() =>
      dispatch(fetchPrebookingItems()),
    );
    return () => task.cancel();
  }, [dispatch]);

  const tagSections = useMemo(() => {
    // The API returns 34 groups, several of which differ only by case
    // ("Fresh"/"fresh", "Best seller"/"Bestseller"), which showed up as
    // duplicate rows. Merge them, then cap each row: one group ("Others")
    // carries 200+ products, and nobody scrolls a horizontal list that far.
    const merged = new Map();

    Object.entries(specialTagsData || {}).forEach(([name, products]) => {
      if (!products?.length) {
        return;
      }
      const key = name.trim().toLowerCase();
      const existing = merged.get(key);
      if (existing) {
        existing[1] = existing[1].concat(products);
      } else {
        merged.set(key, [name.trim(), [...products]]);
      }
    });

    return [...merged.values()].map(([name, products]) => {
      const seen = new Set();
      const unique = products.filter(product => {
        const id = `${product?.unique_code || ''}-${product?.id}`;
        if (seen.has(id)) {
          return false;
        }
        seen.add(id);
        return true;
      });
      return [name, unique.slice(0, MAX_ITEMS_PER_TAG_ROW)];
    });
  }, [specialTagsData]);

  const horizontalBanners = useMemo(
    () =>
      bannerss?.filter(
        item => item?.banner_type == 0 && item?.category_id == selectedCategory,
      ) || [],
    [bannerss, selectedCategory],
  );

  const openBanner = useCallback(
    item => {
      if (item?.product_assign == 1 && item?.item_id && item?.item_id != 0) {
        navigation.navigate('products', {
          item_id: item?.item_id,
          category_id: item?.category_id,
          ...item,
        });
      }
    },
    [navigation],
  );
  // console.log(locationId,'------------idddd-----------------------')

  // to get location latidude and longitude

  // console.log(specialTagsData,">>>>>>>>>>>>>>>>>>specialTagsData")

  // console.log(cartItems, '>>>>>>>>>>>>>>>>>>>>>>cartItems');

  const locateMe = async () => {
    try {
      const currentLocation = await LocationService.getLocation();
      // console.log()
     const resp = await dispatch(
        fetchWarehouseDetails({
          latitude: currentLocation?.coords?.latitude,
          longitude: currentLocation?.coords?.longitude,
        }),
      );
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

  /* ================= SPECIAL TAGS CALLBACKS (stable) ================= */
  const openProduct = useCallback(
    item =>
      navigation.push('productDetails', {
        UniqueCode: item.unique_code,
        category_id: item.category_id,
        subCategory: item.sub_category_id,
      }),
    [navigation],
  );

  // Read the latest cart through refs so these callbacks keep the same identity
  // across cart changes; otherwise every memoized product card re-renders on
  // each add/remove.
  const cartItemsRef = useRef(cartItems);
  cartItemsRef.current = cartItems;
  const handleAddToCartRef = useRef(handleAddToCart);
  handleAddToCartRef.current = handleAddToCart;

  const addProduct = useCallback(item => {
    const items = cartItemsRef.current;
    if (
      items.length === 0 ||
      items[0].prebookingstatus === item?.prebookingstatus
    ) {
      handleAddToCartRef.current({
        ...item,
        id: item.id,
        name: item.item_name,
        image: item.item_image,
        price: item.selling_price,
      });
    }
  }, []);

  const clearCartAndAddProduct = useCallback(
    item => {
      AppAlert.alert(
        'Replace Cart Items?',
        'Pre-booking items and regular items have to be ordered separately. Adding this item will remove the items currently in your cart.',
        [
          {text: 'Keep Cart', style: 'cancel'},
          {
            text: 'Clear & Add',
            onPress: () => {
              dispatch(clearCart());
              handleAddToCartRef.current({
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
    },
    [dispatch],
  );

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
  }, [categoryId, MainCategories]);

  const onRefresh = async () => {
    try {
      setRefreshing(true);

      // These were awaited one after another, so a refresh took as long as all
      // seven round trips added together. They don't depend on each other.
      await Promise.all([
        locateMe(),
        dispatch(getBulkOrders(1)),
        dispatch(fetchCategories()),
        dispatch(fetchSubCategories(categoryId)),
        dispatch(getBanners()),
        // force: the freshness window must not swallow a deliberate refresh
        dispatch(fetchSpecialTagItems({force: true})),
        dispatch(fetchPrebookingItems({force: true})),
        customerId ? dispatch(getCustomerAddresses(customerId)) : null,
      ]);
    } catch (error) {
    } finally {
      setRefreshing(false);
    }
  };

  const tagsVisible = !specialTagsLoading && tagsReady;
  const cartEmpty = cartItems.length === 0;
  const cartPrebookingStatus = cartItems[0]?.prebookingstatus;

  const renderTagSection = useCallback(
    ({item: [sectionTitle, products]}) => (
      <SpecialTagsSection
        name={sectionTitle}
        products={products}
        cartMap={cartItemMap}
        cartEmpty={cartEmpty}
        cartPrebookingStatus={cartPrebookingStatus}
        onOpen={openProduct}
        onAdd={addProduct}
        onClearCartAndAdd={clearCartAndAddProduct}
      />
    ),
    [
      cartItemMap,
      cartEmpty,
      cartPrebookingStatus,
      openProduct,
      addProduct,
      clearCartAndAddProduct,
    ],
  );

  // The header - banner, delivery label, every category, the carousel, every
  // sub-category and the pre-booking row - used to be inline JSX. That rebuilt
  // the whole subtree on EVERY Home render, including every add-to-cart, even
  // though none of it reads cart state. Memoised against only what it actually
  // uses, so cart updates now re-render just the product rows.
  const listHeader = useMemo(
    () => (
      <>
        {/* 🔶 Banner section – skeleton only when categories (banner) loading */}
        {categoriesLoading ? (
          <SkeletonLoader type="homeBanner" />
        ) : (
          <View style={[styles.banner, {paddingTop: insets.top}]}>
            <View style={styles.bannerContent}>
              <View style={styles.deliverContainer}>
                <TouchableOpacity
                  onPress={() => navigation.navigate('AddressList')}>
                  <Text style={styles.deliverText}>
                    {deliveryLabel.isCurrentLocation
                      ? 'Deliver near'
                      : 'Deliver to'}{' '}
                    <Text numberOfLines={1} style={styles.deliverName}>
                      {deliveryLabel.title}
                    </Text>{' '}
                    ▼
                  </Text>
                  <Text numberOfLines={1} style={styles.address}>
                    {deliveryLabel.subtitle}
                  </Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                style={styles.notificationBtn}
                activeOpacity={0.8}
                hitSlop={{top: 8, bottom: 8, left: 8, right: 8}}
                onPress={() => navigation.navigate('Notifications')}>
                <Icon name="notifications-outline" size={22} color="#000" />
              </TouchableOpacity>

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
              </View>

              {/* Floating category switcher, overlapping the banner's bottom edge */}
              <View style={styles.categoryBar}>
                {MainCategories?.map(category => {
                  const isSelected = selectedCategory === category?.id;
                  const count = MainCategories.length;
                  // exact share of the card's inner width (margins 12*2, padding 6*2, gaps 6)
                  const buttonWidth = Math.floor(
                    (SCREEN_WIDTH - 24 - 12 - 6 * (count - 1)) / count,
                  );
                  return (
                    <TouchableOpacity
                      key={category.id}
                      onPress={() => {
                        setSelectedCategory(category?.id);
                        dispatch(fetchSubCategories(category?.id));
                      }}
                      activeOpacity={0.8}
                      style={[
                        styles.categoryButton,
                        {width: buttonWidth},
                        isSelected && styles.categoryButtonActive,
                      ]}>
                      <OptimizedImage
                        uri={category?.category_image}
                        resizeMode="contain"
                        style={styles.categoryIcon}
                      />
                      <Text
                        numberOfLines={2}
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

        <BannerCarousel
          banners={horizontalBanners}
          onPressBanner={openBanner}
        />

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
                      padding: 2,
                    }}>
                    <OptimizedImage
                      style={styles.categoryImg}
                      uri={item.sub_category_image}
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

        {/* 🔶 Pre-Booking items for the selected category */}
        {tagsReady && <PrebookingSection categoryId={selectedCategory} />}
      </>
    ),
    [
      categoriesLoading,
      deliveryLabel,
      MainCategories,
      SubCategories,
      subCategoriesLoading,
      selectedCategory,
      horizontalBanners,
      bannerss,
      tagsReady,
      openBanner,
      insets.top,
      navigation,
      dispatch,
    ],
  );

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor={'transparent'} translucent />
      {/* // style={[styles.container, {background: MainCategories?.color_code}]}> */}
      {/* <StatusBar barStyle="light-content" backgroundColor="#A8651E" /> */}
      {/* A vertical FlatList instead of a ScrollView: the 30+ special-tag rows
          are virtualized, so only the rows near the viewport are mounted. */}
      <FlatList
        data={tagsVisible ? tagSections : EMPTY_SECTIONS}
        keyExtractor={tagSectionKey}
        renderItem={renderTagSection}
        extraData={cartItemMap}
        initialNumToRender={1}
        maxToRenderPerBatch={2}
        windowSize={5}
        // Detach off-screen rows from the native view hierarchy: with 30+
        // sections each holding a horizontal list, keeping them all attached is
        // what makes scrolling and gestures feel heavy.
        removeClippedSubviews
        updateCellsBatchingPeriod={60}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{paddingBottom: responsiveHeight(7)}}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#FF5900']} // Android spinner color
            tintColor="#FF5900" // iOS spinner color
          />
        }
        ListFooterComponent={
          tagsVisible ? null : (
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <SkeletonLoader type="productCard" count={3} />
            </ScrollView>
          )
        }
        ListHeaderComponent={listHeader}
      />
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
  notificationBtn: {
    position: 'absolute',
    top: SCREEN_HEIGHT * 0.03, // lines up with the "Deliver to" block
    right: 14,
    zIndex: 2,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.9)',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 4,
    shadowOffset: {width: 0, height: 2},
  },
  deliverText: {
    color: '#0b0b0b',
    fontSize: Math.min(SCREEN_WIDTH * 0.04, 16), // Responsive font size with max cap
  },
  deliverName: {
    fontWeight: '700',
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
    width: '95%',
    height: '95%',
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

  // White floating card that overlaps the bottom of the top banner
  categoryBar: {
    flexDirection: 'row',
    alignItems: 'stretch',
    marginHorizontal: 12,
    marginTop: -28,
    marginBottom: 10, // room for the shadow (banner clips overflow)
    padding: 6,
    gap: 6,
    backgroundColor: '#fff',
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 6,
  },

  categoryButton: {
    alignItems: 'center',
    paddingTop: 6,
    paddingBottom: 6,
    paddingHorizontal: 4,
    borderRadius: 12,
  },

  categoryButtonActive: {
    backgroundColor: '#FFF1E8',
  },

  categoryIcon: {
    width: SCREEN_WIDTH * 0.16,
    height: SCREEN_WIDTH * 0.16,
  },

  categoryLabel: {
    fontSize: 11,
    lineHeight: 14,
    color: '#555',
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 4,
  },

  categoryLabelSelected: {
    color: '#FF5900',
    fontWeight: '700',
  },
  trendingCard: {
    width: 130, // fixed: must match SPECIAL_CARD_WIDTH used by getItemLayout
    padding: 12,
    marginRight: 10,
    marginLeft: 5,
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
