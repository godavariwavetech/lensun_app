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
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import {useDispatch, useSelector} from 'react-redux';
import {useNavigation} from '@react-navigation/native';
import {
  clearProductDetails,
  fetchProductDetails,
} from '../../redux/ProductDetailsSlice';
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
const {width: SCREEN_WIDTH, height: SCREEN_HEIGHT} = Dimensions.get('window');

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

const ProductDetails = ({route}) => {
  const [weight, setWeight] = useState('');
  const [selectedVariant, setSelectedVariant] = useState(null);

  const {width} = Dimensions.get('window');

  const Details = useSelector(state => state.productDetails.product);
  const productDetailsLoading = useSelector(
    state => state.productDetails.loading,
  );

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

  const wishlistItems = useSelector(state => state?.wishlist?.wishlistItems);
  const filterItem = wishlistItems?.find(wish => wish.id == Details?.id);
  const cartItems = useSelector(selectCartItems);

  const cartItemMap = useMemo(() => {
    const map = new Map();
    cartItems.forEach(item => map.set(item.id, item));
    return map;
  }, [cartItems]);
  const isWishlisted = !!filterItem;

  /* ================= FETCH ================= */
  useEffect(() => {
    // The store still holds the previously viewed product; drop it so the
    // screen shows the skeleton until this product arrives, instead of
    // flashing the old one first.
    dispatch(clearProductDetails());
    dispatch(fetchProductDetails(route?.params?.UniqueCode));
    // Freshness-guarded: makes sure the turned-off product list is loaded even
    // when this screen is reached without passing through Home.
    dispatch(fetchSpecialTagItems());
  }, [route?.params]);

  /* ================= DEFAULT VARIANT ================= */
  useEffect(() => {
    if (Details?.variants?.length) {
      setSelectedVariant(Details.variants[0]);
      setWeight(Details.variants[0].quantity);
    } else if (Details) {
      // Handle products without variants (meat, fish, vegetables, etc.)
      setSelectedVariant(null);
    }
  }, [Details]);

  /* ================= VARIANT CHANGE ================= */
  useEffect(() => {
    if (!weight || !Details?.variants) return;

    const found = Details.variants.find(v => v.quantity === weight);
    if (found) setSelectedVariant(found);
  }, [weight]);

  /* ================= PRICE (DYNAMIC FOR ALL CATEGORIES) ================= */
  // Handle products with variants (grocery) and without variants (meat, fish, vegetables)
  const sellingPrice = Details?.variants?.length
    ? Number(
        selectedVariant?.selling_price ||
          Details?.variants?.[0]?.selling_price ||
          0,
      )
    : Number(Details?.selling_price || Details?.item_selling_price || 0);

  const discountAmount = Details?.variants?.length
    ? Number(selectedVariant?.discount_amount || 0)
    : Number(Details?.discount_amount || 0);

  const actualPrice = Details?.variants?.length
    ? discountAmount > 0
      ? sellingPrice + discountAmount
      : sellingPrice
    : Number(
        Details?.actual_price || Details?.item_actual_price || sellingPrice,
      );

  const selectedQuantity = Details?.variants?.length
    ? selectedVariant?.quantity
    : Details?.weight || Details?.quantity || '1';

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
    if (route?.params?.soldOut === true) {
      return true;
    }
    if (isSoldOutProduct(Details) || isSoldOutProduct(selectedVariant)) {
      return true;
    }
    const pool = [
      ...(products || []),
      ...(prebookingItems || []),
      ...Object.values(specialTagsData || {}).flat(),
    ];
    const id = String(Details?.id ?? '');
    const code = String(Details?.unique_code ?? '');
    const match =
      pool.find(p => String(p?.id) === id) ||
      pool.find(p => String(p?.unique_code) === code);
    return isSoldOutProduct(match);
  }, [
    route?.params?.soldOut,
    Details,
    selectedVariant,
    products,
    prebookingItems,
    specialTagsData,
  ]);

  // Turned off in the dashboard. getitemdetails still serves such a product
  // (and search still lists it) without any status field, so it is matched by
  // id against the list the special-offer feed reports.
  const unavailable = [Details?.id, ...(Details?.variants || []).map(v => v?.id)]
    .filter(id => id != null)
    .some(id => disabledProductIds.includes(String(id)));

  // The very first render happens before the effect above has cleared the
  // store, so also treat a product that isn't the requested one as not loaded.
  const isStaleDetails =
    !!Details &&
    String(Details.unique_code) !== String(route?.params?.UniqueCode);

  if ((productDetailsLoading && !Details) || isStaleDetails) {
    return (
      <View style={styles.container}>
        <SkeletonLoader type="productDetail" />
      </View>
    );
  }

  const handleWish = async () => {
    const wishPayload = {
      customer_id: customerId,
      item_id: Details?.id,
    };
    await dispatch(
      isWishlisted
        ? deleteWishlistItem(wishPayload)
        : addToWishlist(wishPayload),
    );
    dispatch(fetchWishlist({customer_id: customerId}));
  };

  const existingCartItem = cartItems.find(
    item =>
      item.unique_code === Details?.unique_code &&
      item.id === selectedVariant?.id,
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#000" />

      {/* IMAGE SECTION */}
      <View style={styles.imageContainer}>
        <FlatList
          data={Details?.images || []}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item, index) => index.toString()}
          initialNumToRender={1}
          maxToRenderPerBatch={2}
          windowSize={3}
          renderItem={({item}) => (
            <View style={{width}}>
              <OptimizedImage uri={item} style={styles.image} />
            </View>
          )}
        />

        <View style={styles.topIcons}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Icon name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity onPress={handleWish}>
            <Icon
              name={isWishlisted ? 'heart' : 'heart-outline'}
              size={28}
              color="#fa0c0c"
            />
          </TouchableOpacity>
        </View>

        <View style={styles.dots}>
          {Details?.images?.map((_, index) => (
            <View
              key={index}
              style={[styles.dot, index === 0 && styles.dotActive]}
            />
          ))}
        </View>

        {soldOut && <SoldOutBadge />}
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* TITLE */}
        <View style={styles.section}>
          <Text style={styles.title}>{Details?.item_name}</Text>
          {/* <Text style={styles.subTitle}>Bone-in | Small Cuts | Curry Cut</Text> */}
        </View>

        {/* META INFO */}

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{paddingHorizontal: 10, paddingVertical: 10}}>
          {Details?.variants?.map((v, i) => {
            const isSelected = weight === v.quantity;

            const pricePerKg =
              v.selling_price && v.quantity
                ? (v.selling_price / parseFloat(v.quantity)).toFixed(1)
                : null;

            const CardWrapper = isSelected ? LinearGradient : View;

            return (
              <TouchableOpacity
                key={i}
                activeOpacity={0.9}
                onPress={() => setWeight(v.quantity)}
                style={{marginRight: 12}}>
                <CardWrapper
                  {...(isSelected && {
                    colors: ['#5e8bc6', '#DCEBFF'],
                    start: {x: 0, y: 0},
                    end: {x: 1, y: 1},
                  })}
                  style={{      borderRadius: 16,}}
                >
                    <View   style={{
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

                    {v.actual_price && (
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
                  </View>
                </CardWrapper>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
        <View style={styles.metaWrapper}>
          {(() => {
            const serveValue = Details?.variants?.length
              ? selectedVariant?.serve ?? Details?.variants?.[0]?.serve
              : Details?.serve ?? Details?.serves;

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
          <Text style={styles.desc}>{Details?.item_description}</Text>
        </View>

        {/* ================= NUTRITION (UPDATED UI) ================= */}
        {(() => {
          // Check if there's any nutrition data available
          const hasNutritionData = nutritionKeys.some(key => {
            const nutritionValue = Details?.variants?.length
              ? selectedVariant?.[key]
              : Details?.[key];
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
                    const nutritionValue = Details?.variants?.length
                      ? selectedVariant?.[key]
                      : Details?.[key];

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
              {Details?.item_name} - Key Highlights
            </Text>
          </View>

          {Details?.key_highlights?.map((item, index) => (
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
                        key={i.unique_code}
                        activeOpacity={0.9}
                        onPress={() =>
                          navigation.push('productDetails', {
                            UniqueCode: i.unique_code,
                            categoryId: i.category_id,
                            subCategoryId: i.sub_category_id,
                          })
                        }>
                        <View style={styles.trendingCard}>
                          {/* DISCOUNT BADGE */}
                          <OfferTag
                            item={i}
                            style={{
                              top: 12,
                              left: 1.5,
                              paddingHorizontal: 10,
                              paddingVertical: 4,
                              borderTopLeftRadius: 8,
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
                                if (
                                  cartItems.length === 0 ||
                                  cartItems[0].prebookingstatus ===
                                    (i?.prebookingstatus == 0 ? 1 : 0)
                                ) {
                                  handleAddToCart({
                                    ...i,
                                    id: i.id,
                                    name: i.item_name,
                                    image: i.item_image,
                                    price: i.selling_price,
                                    // Grocery items use prebookingstatus 1 = pre-booking, opposite
                                    // of the Bulk/cart convention (0 = pre-booking) — normalize here.
                                    prebookingstatus: i?.prebookingstatus == 0 ? 1 : 0,
                                  });
                                } else {
                                  AppAlert.alert(
                                    'Replace Cart Items?',
                                    'Pre-booking items and regular items have to be ordered separately. Adding this item will remove the items currently in your cart.',

                                    [
                                      {text: 'Keep Cart', style: 'cancel'},
                                      {
                                        text: 'Clear & Add',
                                        onPress: () => {
                                          dispatch(clearCart());
                                          handleAddToCart({
                                            ...i,
                                            id: i.id,
                                            name: i.item_name,
                                            image: i.item_image,
                                            price: i.selling_price,
                                            prebookingstatus:
                                              i?.prebookingstatus == 0 ? 1 : 0,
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
                              <Text style={styles.plusText}>+</Text>
                            </TouchableOpacity>
                          ) : (
                            <View style={styles.qtyBox}>
                              <TouchableOpacity
                                onPress={() => dispatch(decrementQuantity(i))}
                                style={styles.qtyBtnTouchable}>
                                <Text style={styles.qtyBtn}>−</Text>
                              </TouchableOpacity>

                              <Text style={styles.qty}>
                                {cartItemForId?.quantity}
                              </Text>

                              <TouchableOpacity
                                onPress={() => dispatch(incrementQuantity(i))}
                                style={styles.qtyBtnTouchable}>
                                <Text style={styles.qtyBtn}>+</Text>
                              </TouchableOpacity>
                            </View>
                          )}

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
                dispatch(
                  decrementQuantity({
                    ...selectedVariant,
                    unique_code: Details?.unique_code,
                  }),
                )
              }>
              <Text style={styles.qtyText}>-</Text>
            </TouchableOpacity>

            <Text style={styles.qtyCount}>{existingCartItem.quantity}</Text>

            <TouchableOpacity
              style={styles.qtyBtn}
              onPress={() =>
                dispatch(
                  incrementQuantity({
                    ...selectedVariant,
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
              if (
                cartItems.length === 0 ||
                cartItems[0].prebookingstatus ===
                  (Details?.prebookingstatus == 0 ? 1 : 0)
              ) {
                handleAddToCart({
                  ...selectedVariant,
                  unique_code: Details.unique_code,
                  product_id: Details.id,
                  variant_id: selectedVariant.id,
                  item_name: Details.item_name,
                  image: Details.images?.[0],
                  // Grocery items use prebookingstatus 1 = pre-booking, opposite
                  // of the Bulk/cart convention (0 = pre-booking) — normalize here.
                  prebookingstatus: Details?.prebookingstatus == 0 ? 1 : 0,
                });
              } else {
                AppAlert.alert(
                  'Replace Cart Items?',
                  'Pre-booking items and regular items have to be ordered separately. Adding this item will remove the items currently in your cart.',
                  [
                    {text: 'Keep Cart', style: 'cancel'},
                    {
                      text: 'Clear & Add',
                      onPress: () => {
                        dispatch(clearCart());
                        handleAddToCart({
                          ...selectedVariant,
                          unique_code: Details.unique_code,
                          product_id: Details.id,
                          variant_id: selectedVariant.id,
                          item_name: Details.item_name,
                          image: Details.images?.[0],
                          prebookingstatus:
                            Details?.prebookingstatus == 0 ? 1 : 0,
                        });
                      },
                    },
                  ],
                );
              }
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

  imageContainer: {height: 300, backgroundColor: '#000'},
  image: {width: '100%', height: '100%'},

  topIcons: {
    position: 'absolute',
    top: 50,
    left: 16,
    right: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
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
    padding: 12,
    marginRight: 16,
    marginLeft: 10,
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
    width: 166,
    height: 170,
    borderRadius: 24,
    marginTop: -13,
    marginLeft: -9,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
   preBooking: {
    position: 'absolute',
    backgroundColor: '#B91C1C',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderTopRightRadius: 8,
    borderBottomLeftRadius: 8,
    right:0,
    // top:-12
    
  },

  preBookingText: {color: '#fff', fontSize: 12},

  ratingBadge: {
    position: 'absolute',
    bottom: 120,
    left: 3,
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
    right: 1,
    bottom: 120,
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
    bottom: 0,
    right: 0,
    top: SCREEN_WIDTH * 0.355,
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
