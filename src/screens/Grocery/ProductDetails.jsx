import React, {useEffect, useState, useMemo} from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  FlatList,
  useWindowDimensions,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import {useDispatch, useSelector} from 'react-redux';
import {useNavigation} from '@react-navigation/native';
import Toast from 'react-native-toast-message';
import {fetchProductDetails} from '../../redux/ProductDetailsSlice';
import {Dimensions, Platform} from 'react-native';
import {Picker} from '@react-native-picker/picker';
import FloatingCart from '../../components/FloatingCart';
import useAddToCart from '../../hooks/useAddToCart';
import SkeletonLoader from '../../components/SkeletonLoader';
import OptimizedImage from '../../components/OptimizedImage';
import LinearGradient from 'react-native-linear-gradient';
import {
  addToWishlist,
  deleteWishlistItem,
  fetchWishlist,
} from '../../redux/wishlistSlice';
import {
  clearCart,
  decrementQuantity,
  incrementQuantity,
  selectCartItems,
} from '../../redux/CartSlice';
import {AppAlert} from '../../components/AppAlert';
import {isSoldOutProduct} from '../../utils/utils';
import OfferTag from '../../components/OfferTag';
import {
  fetchSpecialTagItems,
  selectDisabledProductIds,
} from '../../redux/specialTagsSlice';
import {SoldOutBadge} from '../../components/SoldOutBadge';
import useRemoveFromCart from '../../hooks/useRemoveFromCart';
const {width: SCREEN_WIDTH, height: SCREEN_HEIGHT} = Dimensions.get('window');

import {widthPercentageToDP as wp} from 'react-native-responsive-screen';


/* ================= NUTRITION KEYS ================= */
const nutritionKeys = [
  'energy',
  'carbohydrates',
  'fat',
  'protein',
  'moisture',
  'fiber',
  'mineral',
  'calcium',
  'phosphorus',
  'iron',
];

/* ================= HELPERS (TEXT ONLY) ================= */
const getNutritionUnit = key => {
  if (key === 'energy') return 'Kcal';
  return 'grams';
};

const getNutritionLabel = key => {
  const map = {
    energy: 'Total Energy',
    carbohydrates: 'Carbohydrate',
    fat: 'Fat',
    protein: 'Protein',
    moisture: 'Moisture',
    fiber: 'Fiber',
    mineral: 'Mineral',
    calcium: 'Calcium',
    phosphorus: 'Phosphorus',
    iron: 'Iron',
  };
  return map[key] || key;
};

const renderStars = rating => {
  const value = Number(rating || 0);
  const fullStars = Math.floor(value);
  const hasHalfStar = value - fullStars >= 0.5;

  return Array.from({length: 5}, (_, index) => (
    <Icon
      key={index}
      name={
        index < fullStars
          ? 'star'
          : index === fullStars && hasHalfStar
            ? 'star-half'
            : 'star-outline'
      }
      size={14}
      color="#FFC107"
    />
  ));
};

const ProductDetails = ({route}) => {
  const [selectedVariantId, setSelectedVariantId] = useState(null);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [loadedDetails, setLoadedDetails] = useState(null);
  const [productDetailsLoading, setProductDetailsLoading] = useState(true);

  const {width} = useWindowDimensions();

  const uniqueCode = route?.params?.UniqueCode;
  const Details =
    loadedDetails && String(loadedDetails.unique_code) === String(uniqueCode)
      ? loadedDetails
      : null;

  const products = useSelector(state => state.products.products);

  const disabledProductIds = useSelector(selectDisabledProductIds);

  // Feeds that still carry sold_out, unlike getitemslist/getitemdetails.
  const prebookingItems = useSelector(state => state?.prebooking?.items);
  const specialTagsData = useSelector(
    state => state?.specialTags?.specialTagsData,
  );

  const customer = useSelector(state => state.Auth?.customer);
  const customerId = customer?.id || customer?.customer_id;

  const dispatch = useDispatch();
  const navigation = useNavigation();
  const {handleAddToCart} = useAddToCart();
  const {handleDecrementQuantity} = useRemoveFromCart();

  const wishlistItems = useSelector(state => state?.wishlist?.wishlistItems);
  const requestedItemId = route?.params?.itemId;
  const selectedVariant = Details?.variants?.length
    ? Details.variants.find(
        variant =>
          String(variant.id) === String(selectedVariantId ?? requestedItemId),
      ) || Details.variants[0]
    : null;
  const activeItem = selectedVariant || Details;
  const activeItemId = activeItem?.id;
  const filterItem = wishlistItems?.find(wish => String(wish.id) === String(activeItemId));
  const cartItems = useSelector(selectCartItems);

  const cartItemMap = useMemo(() => {
    const map = new Map();
    cartItems.forEach(item => map.set(item.id, item));
    return map;
  }, [cartItems]);
  const isWishlisted = !!filterItem;

  /* ================= FETCH ================= */
  useEffect(() => {
    let active = true;
    setSelectedVariantId(null);
    setActiveImageIndex(0);
    setLoadedDetails(null);
    setProductDetailsLoading(true);
    dispatch(fetchProductDetails(uniqueCode))
      .unwrap()
      .then(product => {
        if (active) {
          setLoadedDetails(product);
          setProductDetailsLoading(false);
        }
      })
      .catch(() => {
        if (active) setProductDetailsLoading(false);
      });
    // Freshness-guarded: makes sure the turned-off product list is loaded even
    // when this screen is reached without passing through Home.
    dispatch(fetchSpecialTagItems());
    return () => {
      active = false;
    };
  }, [dispatch, uniqueCode]);

  const catalogItem = useMemo(() => {
    const items = [
      ...(products || []),
      ...(prebookingItems || []),
      ...Object.values(specialTagsData || {}).flat(),
    ];
    return items.find(item => String(item?.id) === String(activeItemId));
  }, [activeItemId, products, prebookingItems, specialTagsData]);
  const productRating =
    activeItem?.product_rating ??
    catalogItem?.product_rating ??
    Details?.product_rating ??
    0;

  const productImages = useMemo(() => {
    const images = [
      selectedVariant?.item_image,
      selectedVariant?.image,
      selectedVariant?.images,
      selectedVariant?.item_images,
      Details?.images,
      Details?.item_images,
      Details?.item_image,
      catalogItem?.item_image,
    ];
    const urls = images
      .flat()
      .map(image =>
        typeof image === 'string'
          ? image
          : image?.uri ||
            image?.url ||
            image?.image_url ||
            image?.item_image ||
            image?.image,
      )
      .filter(Boolean);
    return [...new Set(urls)];
  }, [Details, selectedVariant, catalogItem]);

  /* ================= PRICE (DYNAMIC FOR ALL CATEGORIES) ================= */
  // Handle products with variants (grocery) and without variants (meat, fish, vegetables)
  const sellingPrice = Number(
    activeItem?.selling_price ?? Details?.item_selling_price ?? 0,
  );

  const discountAmount = Number(activeItem?.discount_amount ?? 0);

  const actualPrice =
    Number(activeItem?.actual_price) > 0
      ? Number(activeItem.actual_price)
      : Number(Details?.item_actual_price) > 0
        ? Number(Details.item_actual_price)
        : discountAmount > 0
          ? sellingPrice + discountAmount
          : sellingPrice;

  // getitemdetails returns neither sold_out nor active_status (both come back
  // null), so the flag has to come from elsewhere:
  //   1. the card that opened this screen already knew it - it is passed
  //      through as a route param;
  //   2. failing that, look the product up in the feeds that DO carry the flag.
  // `products` alone is not enough: getitemslist drops sold-out rows
  // server-side, so the very products we are looking for are never in it.
  // Matching is by id first - unique_code is NOT unique (one code can cover
  // two separate products, only one of which is sold out).
  const soldOut = useMemo(() => {
    // The param can only ADD a sold-out state, never suppress one: some feeds
    // (wishlist, search) omit sold_out entirely and would otherwise pass a
    // meaningless `false` that masks what the lookup below knows.
    if (
      route?.params?.soldOut === true &&
      (requestedItemId == null || String(activeItemId) === String(requestedItemId))
    ) {
      return true;
    }
    if (isSoldOutProduct(activeItem)) {
      return true;
    }
    const pool = [
      ...(products || []),
      ...(prebookingItems || []),
      ...Object.values(specialTagsData || {}).flat(),
    ];
    const id = String(activeItemId ?? '');
    const match = pool.find(p => String(p?.id) === id);
    return isSoldOutProduct(match);
  }, [
    route?.params?.soldOut,
    requestedItemId,
    activeItemId,
    activeItem,
    Details,
    products,
    prebookingItems,
    specialTagsData,
  ]);

  // Turned off in the dashboard. getitemdetails still serves such a product
  // (and search still lists it) without any status field, so it is matched by
  // id against the list the special-offer feed reports.
  const unavailable = [activeItemId]
    .filter(id => id != null)
    .some(id => disabledProductIds.includes(String(id)));

  if (!Details) {
    return (
      <View style={styles.container}>
        {productDetailsLoading ? (
          <SkeletonLoader type="productDetail" />
        ) : (
          <View style={{flex: 1, alignItems: 'center', justifyContent: 'center'}}>
            <Text>Unable to load this product.</Text>
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <Text>Go Back</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    );
  }

  const handleWish = async () => {
    const wishPayload = {
      customer_id: customerId,
      item_id: activeItemId,
    };
    
    if (isWishlisted) {
      await dispatch(deleteWishlistItem(wishPayload));
      Toast.show({
        type: 'info',
        text1: 'Removed from Wishlist',
        text2: `${Details?.item_name} removed from wishlist`,
        position: 'bottom',
        visibilityTime: 2000,
      });
    } else {
      await dispatch(addToWishlist(wishPayload));
      Toast.show({
        type: 'success',
        text1: 'Added to Wishlist',
        text2: `${Details?.item_name} added to wishlist`,
        position: 'bottom',
        visibilityTime: 2000,
      });
    }
    
    dispatch(fetchWishlist({customer_id: customerId}));
  };

  const existingCartItem = cartItems.find(
    item =>
      item.unique_code === Details?.unique_code &&
      String(item.id) === String(activeItemId),
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      <ScrollView showsVerticalScrollIndicator={false}>
      {/* IMAGE SECTION */}
      <View style={[styles.imageContainer, {height: width}]}>
        <FlatList
          style={{flex: 1}}
          key={String(activeItemId ?? Details?.unique_code)}
          data={productImages}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={event =>
            setActiveImageIndex(
              Math.round(event.nativeEvent.contentOffset.x / width),
            )
          }
          keyExtractor={(item, index) => index.toString()}
          initialNumToRender={1}
          maxToRenderPerBatch={2}
          windowSize={3}
          renderItem={({item}) => (
            <View style={{width, height: width}}>
              <OptimizedImage
                uri={item}
                style={styles.image}
                resizeMode="contain"
              />
            </View>
          )}
        />

        <View style={styles.topIcons}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}
            accessibilityRole="button"
            accessibilityLabel="Go back">
            <Icon name="arrow-back" size={24} color="#111" />
          </TouchableOpacity>
          <TouchableOpacity onPress={handleWish} style={{backgroundColor: '#fff', borderRadius: wp('20%'), paddingHorizontal: wp('1%'), paddingVertical: wp('1%')}}>
            <Icon
              name={isWishlisted ? 'heart' : 'heart-outline'}
              size={28}
              color="#fa0c0c"
            />
          </TouchableOpacity>
        </View>

        <View style={styles.dots}>
          {productImages.map((_, index) => (
            <View
              key={index}
              style={[styles.dot, index === activeImageIndex && styles.dotActive]}
            />
          ))}
        </View>

        {soldOut && <SoldOutBadge />}
      </View>

        {/* TITLE */}
        <View style={styles.section}>
          <Text style={styles.title}>
            {activeItem?.item_name || Details?.item_name}
          </Text>
          <View style={styles.ratingRow}>
            {renderStars(productRating)}
            <Text style={styles.ratingText}>
              ({Number(productRating || 0).toFixed(1)})
            </Text>
          </View>
          {/* <Text style={styles.subTitle}>Bone-in | Small Cuts | Curry Cut</Text> */}
        </View>

        {/* META INFO */}

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{paddingHorizontal: 10, paddingVertical: 10}}>
          {Details?.variants?.map((v, i) => {
            const isSelected = String(activeItemId) === String(v.id);

            const quantityMatch = String(v.quantity ?? '')
              .trim()
              .match(/^([\d.]+)\s*(kg|kgs|g|gm|gms|gram|grams)\b/i);
            const quantityKg = quantityMatch
              ? Number(quantityMatch[1]) /
                (quantityMatch[2].toLowerCase().startsWith('k') ? 1 : 1000)
              : 0;
            const pricePerKg =
              v.selling_price && quantityKg > 0
                ? (Number(v.selling_price) / quantityKg).toFixed(1)
                : null;

            const CardWrapper = isSelected ? LinearGradient : View;

            return (
              <TouchableOpacity
                key={String(v.id ?? i)}
                activeOpacity={0.9}
                onPress={() => {
                  setSelectedVariantId(v.id);
                  setActiveImageIndex(0);
                }}
                style={{marginRight: 12}}>
                <CardWrapper
                  {...(isSelected && {
                    colors: ['#5e8bc6', '#DCEBFF'],
                    start: {x: 0, y: 0},
                    end: {x: 1, y: 1},
                  })}
                  style={{
                    width: 150,
                    borderWidth: 1,
                    borderColor: isSelected ? '#DCEBFF' : '#E0E0E0',
                    borderRadius: 16,
                    padding: 14,
                    backgroundColor: isSelected ? undefined : '#FFFFFF',
                    position: 'relative',
                  }}>
                  {/* Discount Badge */}
                  {v.discount_percentage > 0 && (
                    <View
                      style={{
                        position: 'absolute',
                        // top: -1,
                        // left: -1,
                        backgroundColor: isSelected ? '#5e8bc6' : '#0000',
                        paddingHorizontal: 10,
                        paddingVertical: 4,
                        borderTopLeftRadius: 16,
                        borderBottomRightRadius: 12,
                        // borderTopRightRadius: 16,
                        // width:148
                      }}>
                      <Text
                        style={{
                          color: '#FFFFFF',
                          fontSize: 8,
                          fontWeight: '700',
                        }}>
                        {v.discount_percentage}% OFF
                      </Text>
                    </View>
                  )}

                  {/* Quantity */}
                  <Text
                    style={{
                      fontSize: 14,
                      fontWeight: '600',
                      color: '#000',
                      marginTop: 5,
                    }}>
                    {v.quantity}
                  </Text>

                  {/* Price + MRP */}
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      marginTop: 6,
                    }}>
                    <Text
                      style={{
                        fontSize: 14,
                        fontWeight: '700',
                        color: '#000',
                      }}>
                      ₹{v.selling_price}
                    </Text>

                    {Number(v.actual_price) > 0 && (
                      <Text
                        style={{
                          fontSize: 13,
                          color: '#e60707',
                          textDecorationLine: 'line-through',
                          marginLeft: 6,
                        }}>
                        ₹{v.actual_price}
                      </Text>
                    )}
                  </View>

                  {/* Price Per Kg */}
                  {pricePerKg && (
                    <Text
                      style={{
                        marginTop: 4,
                        fontSize: 13,
                        color: '#444',
                      }}>
                      ₹{pricePerKg}/kg
                    </Text>
                  )}
                </CardWrapper>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
        <View style={styles.metaWrapper}>
          {(() => {
            const serveValue = activeItem?.serve ?? Details?.serve ?? Details?.serves;

            if (serveValue && serveValue > 0) {
              return (
                <View style={styles.serveCard}>
                  <View style={styles.iconContainer}>
                    <Image
                      source={require('../../assets/serve.png')}
                      style={styles.serveIcon}
                    />
                  </View>
                  <Text style={styles.serveText}>
                    Serves{' '}
                    <Text style={styles.serveHighlight}>{serveValue}</Text>
                  </Text>
                </View>
              );
            }
            return null;
          })()}
        </View>

        {/* DESCRIPTION */}
        <View style={styles.section1}>
          <Text style={styles.desc}>
            {activeItem?.item_description || Details?.item_description}
          </Text>
        </View>

        {/* ================= NUTRITION (UPDATED UI) ================= */}
        {(() => {
          // Check if there's any nutrition data available
          const hasNutritionData = nutritionKeys.some(key => {
            const nutritionValue = activeItem?.[key] ?? Details?.[key];
            return (
              nutritionValue !== null &&
              nutritionValue !== undefined &&
              nutritionValue !== ''
            );
          });

          // Only render if nutrition data exists
          if (!hasNutritionData) {
            return null;
          }

          return (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Nutritional Information</Text>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.nutritionScrollContent}>
                <View style={styles.nutritionRow}>
                  {nutritionKeys.map(key => {
                    const nutritionValue = activeItem?.[key] ?? Details?.[key];

                    return nutritionValue !== null &&
                      nutritionValue !== undefined &&
                      nutritionValue !== '' ? (
                      <View key={key} style={styles.nutritionItemContainer}>
                        <View style={styles.nutritionItem}>
                          <Text style={styles.nutritionValue}>
                            {nutritionValue}
                          </Text>
                          <Text style={styles.nutritionUnit}>
                            {getNutritionUnit(key)}
                          </Text>
                        </View>
                        <Text style={styles.nutritionLabel}>
                          {getNutritionLabel(key)}
                        </Text>
                      </View>
                    ) : null;
                  })}
                </View>
              </ScrollView>
            </View>
          );
        })()}

        {/* KEY HIGHLIGHTS */}
        <View style={styles.highlightBox}>
          <View style={styles.highlightTitle}>
            <Text style={{color: '#fff', fontWeight: '700'}}>
              {activeItem?.item_name || Details?.item_name} - Key Highlights
            </Text>
          </View>

          {(activeItem?.key_highlights || Details?.key_highlights)?.map((item, index) => (
            <View key={index} style={styles.bulletRow}>
              <View style={styles.bullet} />
              <Text style={styles.bulletText}>{item}</Text>
            </View>
          ))}
        </View>

        {/* YOU MAY ALSO LIKE */}
        {products &&
          products.filter(p => p.unique_code !== Details?.unique_code).length >
            0 && (
            <View style={styles.sectionWrapper}>
              <Text style={styles.sectionTitle}>You may also like</Text>

              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {products
                  .filter(p => p.unique_code !== Details?.unique_code)
                  .slice(0, 10)
                  .map(i => {
                    const cartItemForId = cartItemMap.get(i.id);
                    return (
                      <TouchableOpacity
                        key={`${i.unique_code}-${i.id}`}
                        activeOpacity={0.9}
                        onPress={() =>
                          navigation.push('productDetails', {
                            UniqueCode: i.unique_code,
                            itemId: i.id,
                            categoryId: i.category_id,
                            subCategoryId: i.sub_category_id,
                          })
                        }>
                        <View style={styles.trendingCard}>
                          <View style={styles.trendingImageBox}>
                          {/* DISCOUNT BADGE */}
                          <OfferTag
                            item={i}
                            style={{
                              top: 0,
                              left: 0,
                              paddingHorizontal: 10,
                              paddingVertical: 4,
                              borderTopLeftRadius: 16,
                            }}
                          />

                          {/* PRODUCT IMAGE */}
                          <OptimizedImage
                            uri={i.item_image}
                            style={styles.trendingImage}
                          />
                          {i?.prebookingstatus == 0 && (
                            <View style={styles.preBooking}>
                              <Text style={styles.preBookingText}>
                                Pre Booking
                              </Text>
                            </View>
                          )}

                          {/* RATING BADGE */}
                          {i.product_rating>0 && <View style={styles.ratingBadge}>
                            <Text style={styles.ratingValue}>
                              {i.product_rating } ★
                            </Text>
                          </View>}

                          {/* ADD BUTTON */}
                          {!cartItemForId ? (
                            <TouchableOpacity
                              style={styles.plusBtn}
                              onPress={e => {
                                e.stopPropagation();
                                handleAddToCart({
                                  ...i,
                                  id: i.id,
                                  name: i.item_name,
                                  image: i.item_image,
                                  price: i.selling_price,
                                  // Grocery items use prebookingstatus 1 = pre-booking, opposite
                                  // of the Bulk/cart convention (0 = pre-booking) — normalize here.
                                  is_prebooking: i?.prebookingstatus == 0,
                                });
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
                              <Text style={styles.plusText}>+</Text>
                            </TouchableOpacity>
                          ) : (
                            <View style={styles.qtyBox}>
                              <TouchableOpacity
                                onPress={e => {
                                  e.stopPropagation();
                                  handleDecrementQuantity(cartItemForId);
                                }}
                                style={styles.qtyBtnTouchable}>
                                <Text style={styles.qtyBtn}>−</Text>
                              </TouchableOpacity>

                              <Text style={styles.qty}>
                                {cartItemForId?.quantity}
                              </Text>

                              <TouchableOpacity
                                onPress={e => {
                                  e.stopPropagation();
                                  dispatch(incrementQuantity(cartItemForId));
                                }}
                                style={styles.qtyBtnTouchable}>
                                <Text style={styles.qtyBtn}>+</Text>
                              </TouchableOpacity>
                            </View>
                          )}

                          </View>
                          <View style={styles.trendingInfo}>

                          {/* WEIGHT */}
                          <View style={styles.weightRow}>
                            <Image
                              source={require('../../assets/nv.png')}
                              style={styles.weightDot}
                            />
                            <Text style={styles.weightText}>
                              {i.quantity ||
                                i?.variants?.[0]?.quantity ||
                                'Standard'}
                            </Text>
                          </View>

                          {/* NAME */}
                          <Text numberOfLines={1} style={styles.trendingName}>
                            {i.item_name}
                          </Text>

                          {/* PRICE */}
                          <View style={styles.priceRow}>
                            <View style={styles.pricePill}>
                              <Text style={styles.price}>
                                ₹{i.selling_price}
                              </Text>
                            </View>
                            <Text style={styles.mrp}>₹{i.actual_price}</Text>
                          </View>
                          </View>
                        </View>
                      </TouchableOpacity>
                    );
                  })}
              </ScrollView>
            </View>
          )}

        <View style={{height: 120}} />
      </ScrollView>

      {/* FLOATING CART */}
      <FloatingCart customeContainerStyle={{bottom: 80}} />

      {/* BOTTOM BAR */}
      <View style={styles.bottomBar}>
        <View>
          <Text style={styles.bottomPrice}>₹{sellingPrice}</Text>
          <Text style={styles.bottomMrp}>MRP ₹{actualPrice} (incl. taxes)</Text>
        </View>

        {unavailable ? (
          <View pointerEvents="none" style={[styles.cartBtn, styles.cartBtnDisabled]}>
            <Text style={[styles.cartText, styles.cartTextDisabled]}>
              Unavailable
            </Text>
          </View>
        ) : soldOut ? (
          <View pointerEvents="none" style={[styles.cartBtn, styles.cartBtnDisabled]}>
            <Text style={[styles.cartText, styles.cartTextDisabled]}>
              Sold Out
            </Text>
          </View>
        ) : existingCartItem ? (
          <View style={styles.qtyContainer}>
            <TouchableOpacity
              style={styles.qtyBtn}
              onPress={() =>
                handleDecrementQuantity({
                  ...activeItem,
                  unique_code: Details?.unique_code,
                  name: activeItem?.item_name || Details?.item_name,
                })
              }>
              <Text style={styles.qtyText}>-</Text>
            </TouchableOpacity>

            <Text style={styles.qtyCount}>{existingCartItem.quantity}</Text>

            <TouchableOpacity
              style={styles.qtyBtn}
              onPress={() =>
                dispatch(
                  incrementQuantity({
                    ...activeItem,
                    unique_code: Details?.unique_code,
                  }),
                )
              }>
              <Text style={styles.qtyText}>+</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity
            style={styles.cartBtn}
            onPress={() => {
              handleAddToCart({
                ...activeItem,
                id: activeItemId,
                unique_code: Details.unique_code,
                product_id: Details.id,
                variant_id: activeItemId,
                item_name: activeItem?.item_name || Details.item_name,
                name: activeItem?.item_name || Details.item_name,
                image: productImages[0],
                item_image: productImages[0],
                price: sellingPrice,
                selling_price: sellingPrice,
                actual_price: actualPrice,
                category_id: activeItem?.category_id ?? Details.category_id,
                sub_category_id:
                  activeItem?.sub_category_id ?? Details.sub_category_id,
                // Grocery items use prebookingstatus 1 = pre-booking, opposite
                // of the Bulk/cart convention (0 = pre-booking) — normalize here.
                is_prebooking: Details?.prebookingstatus == 0,
              });
            }}>
            <Text style={styles.cartText}>Add to cart</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

export default ProductDetails;

/* ================= STYLES ================= */
const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#fff'},

  imageContainer: {
    backgroundColor: '#fff',
    overflow: 'hidden',
  },
  image: {width: '100%', height: '100%'},

  topIcons: {
    position: 'absolute',
    top: 12,
    left: 16,
    right: 16,
    zIndex: 2,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E5E5E5',
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 3,
    shadowOffset: {width: 0, height: 1},
  },

  dots: {
    position: 'absolute',
    bottom: 15,
    flexDirection: 'row',
    alignSelf: 'center',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#aaa',
    marginHorizontal: 4,
  },
  dotActive: {backgroundColor: '#fff'},
  section1: {padding: 16},
  section: {padding: 6, backgroundColor: '#F6F6F6'},
  title: {fontSize: 20, fontWeight: '800'},
  ratingRow: {flexDirection: 'row', alignItems: 'center', marginTop: 6},
  ratingText: {fontSize: 12, marginLeft: 4, color: '#666'},
  subTitle: {color: '#666', marginTop: 4},

  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 10,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#eee',
  },
  metaWrapper: {
    marginTop: 16,
    alignItems: 'flex-start',
  },

  serveCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF5F2',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    elevation: 2, // Android shadow
    shadowColor: '#000', // iOS shadow
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: {width: 0, height: 2},
    left: '4%',
    // right: "50%",
  },

  iconContainer: {
    backgroundColor: '#FFE3DB',
    padding: 6,
    borderRadius: 8,
    marginRight: 10,
  },

  serveIcon: {
    width: 18,
    height: 18,
    tintColor: '#FF6B4A',
  },

  serveText: {
    fontSize: 14,
    color: '#444',
    fontWeight: '500',
  },

  serveHighlight: {
    color: '#FF6B4A',
    fontWeight: '700',
    fontSize: 15,
  },

  picker: {height: 60, width: 120, marginLeft: 6, color: '#000'},
  metaText: {marginTop: 4, fontSize: 12},

  desc: {lineHeight: 20, color: '#444'},
  sectionWrapper: {
    marginTop: 40,
    padding: 10,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#000',
    marginHorizontal: 16,
    marginBottom: 12,
    marginBottom: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },

  /* ===== NUTRITION (NEW) ===== */
  nutritionScrollContent: {
    paddingBottom: 50,
    paddingHorizontal: 8,
  },
  nutritionRow: {
    flexDirection: 'row',
    paddingVertical: 8,
    alignItems: 'flex-start',
  },
  nutritionItemContainer: {
    alignItems: 'center',
    marginRight: 13,
    width: 100,
  },
  nutritionItem: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#FFFBDD',
    borderWidth: 8,
    borderColor: '#FFD166',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  nutritionValue: {
    fontSize: 15,
    fontWeight: '800',
    color: '#000',
  },
  nutritionUnit: {
    fontSize: 12,
    color: '#000',
    marginTop: 2,
  },
  nutritionLabel: {
    width: 100,
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '600',
    color: '#000',
    marginTop: 4,
  },

  highlightBox: {
    margin: 16,
    padding: 16,
    marginTop: 36,
    backgroundColor: '#FFEDED',
    borderRadius: 12,
  },
  highlightTitle: {
    width: '110%',
    height: 30,
    backgroundColor: '#D32F2F',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: -18,
    marginTop: -18,
    marginBottom: 10,
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
  },

  bulletRow: {flexDirection: 'row', marginBottom: 6},
  bullet: {
    width: 6,
    height: 6,
    backgroundColor: '#121111',
    borderRadius: 3,
    marginTop: 6,
    marginRight: 8,
  },
  bulletText: {color: '#333'},

  trendingCard: {
    width: 170,
    marginRight: 16,
    marginLeft: 10,
    marginVertical: 8,
    backgroundColor: '#fff',
    borderRadius: 16,
    borderWidth: 0.5,
    borderColor: 'rgba(26, 29, 95, 0.18)',
    shadowColor: '#1a1d5f',
    shadowOffset: {width: 0, height: 3},
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  trendingImageBox: {
    width: '100%',
    height: 170,
    borderRadius: 16,
    overflow: 'hidden',
  },
  trendingInfo: {
    padding: 12,
  },

  discountBadge: {
    position: 'absolute',
    left: 1.5,
    backgroundColor: '#16A34A',
    paddingHorizontal: 10,
    paddingVertical: 4,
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
    width: '100%',
    height: '100%',
  },
   preBooking: {
    position: 'absolute',
    backgroundColor: '#B91C1C',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderTopRightRadius: 8,
    borderBottomLeftRadius: 8,
    top: 0,
    right: 0,
  },

  preBookingText: {color: '#fff', fontSize: 12},

  ratingBadge: {
    position: 'absolute',
    bottom: 4,
    left: 4,
    backgroundColor: '#ffff',
    elevation: 3,
    width: 41,
    height: 26,
    borderTopRightRadius: 8,
    borderBottomLeftRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    shadowColor: '#000',
  },

  ratingValue: {
    fontSize: 12,
    fontWeight: '700',
    color: '#111',
  },

  plusBtn: {
    position: 'absolute',
    right: 4,
    bottom: 4,
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    borderColor: '#178F06',
    shadowColor: '#000',
    borderWidth: 1,
    elevation: 4,
  },

  plusText: {
    color: '#178F06',
    fontSize: 22,
    fontWeight: '800',
  },
  qtyBox: {
    backgroundColor: '#16a34a',
    borderRadius: 12,
    flexDirection: 'row', // Layout fix: Use flexbox instead of absolute
    alignItems: 'center',
    justifyContent: 'center',
    width: SCREEN_WIDTH * 0.23, // Layout fix: Responsive width
    height: 30,
    minWidth: 90, // Layout fix: Minimum width
    paddingHorizontal: 4, // Layout fix: Add padding
    position: 'absolute',
    bottom: 4,
    right: 4,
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

  weightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 0,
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

  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },

  pricePill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },

  price: {
    fontSize: 16,
    fontWeight: '700',
    color: '#000',
  },

  mrp: {
    fontSize: 14,
    color: '#999',
    marginLeft: 8,
    textDecorationLine: 'line-through',
  },

  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderColor: '#eee',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    height: Platform.OS === 'android' ? 74 : 84,
  },
  bottomPrice: {fontSize: 18, fontWeight: '800'},
  bottomMrp: {fontSize: 12, color: '#777'},

  cartBtn: {
    backgroundColor: '#D32F2F',
    paddingHorizontal: 25,
    paddingVertical: 10,
    borderRadius: 10,
    height:'auto',
    width:'auto',
    justifyContent:'center',alignItems:'center'
  },
   cartText: {color: '#fff',fontSize:17, fontWeight: '700'},

   cartBtnDisabled: {
    backgroundColor: '#CFCFCF',
  },
   cartTextDisabled: {color: '#A0A0A0'},


  qtyContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0C831F',
    borderRadius: 8,
    paddingHorizontal: 10,
    
     height:35,
    width:'auto',
  },

  qtyBtn: {
    paddingHorizontal: 8,
  },

  qtyText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },

  qtyCount: {
    color: '#fff',
    fontSize: 16,
    marginHorizontal: 10,
  },
});
