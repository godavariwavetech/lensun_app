import React, {useEffect, useState, useMemo} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  TextInput,
  StatusBar,
  RefreshControl,
  Dimensions,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {useDispatch, useSelector} from 'react-redux';
import Icon from 'react-native-vector-icons/Ionicons';
import {fetchProducts} from '../../redux/productSlice';
import {fetchSpecialTagItems} from '../../redux/specialTagsSlice';
import {fetchSubCategories} from '../../redux/subcategorySlice';
import SkeletonLoader from '../../components/SkeletonLoader';
import OptimizedImage from '../../components/OptimizedImage';
import FloatingCart from '../../components/FloatingCart';
import useAddToCart from '../../hooks/useAddToCart';
import {
  responsiveWidth,
  responsiveHeight,
  responsiveFontSize,
} from 'react-native-responsive-dimensions';
import {
  addToWishlist,
  deleteWishlistItem,
  fetchWishlist,
} from '../../redux/wishlistSlice';
import {
  clearCart,
  decrementQuantity,
  incrementQuantity,
  selectCartTotalItems,
} from '../../redux/CartSlice';
import {AppAlert} from '../../components/AppAlert';
import {selectOngoingOrderCount} from '../../redux/orderListSlice';
import {isProductDisabled, isSoldOutProduct} from '../../utils/utils';
import {SoldOutBadge, SoldOutAddButton} from '../../components/SoldOutBadge';
import {capitalizeFirstLetter} from '../../utils/text';
import useRemoveFromCart from '../../hooks/useRemoveFromCart';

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

const ProductsScreen = ({route}) => {
  const [refreshing, setRefreshing] = useState(false);

  const dispatch = useDispatch();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const {handleAddToCart} = useAddToCart();
  const {handleDecrementQuantity} = useRemoveFromCart();
  const customer = useSelector(state => state.Auth?.customer);
  const customerId = customer?.id || customer?.customer_id;

  const PRODUCTS = useSelector(state => state.products.products);
  const productsLoading = useSelector(state => state.products.loading);
  const subCategoriesLoading = useSelector(state => state.subCategory.loading);
  const SubCategories = useSelector(state => state.subCategory.subCategories);
  const banners = useSelector(state => state.banner.banners);
  const {items: cartItems} = useSelector(state => state.cart);
  const cartTotalItems = useSelector(selectCartTotalItems);
  const ongoingOrderCount = useSelector(selectOngoingOrderCount);

  const cartItemMap = useMemo(() => {
    const map = new Map();
    cartItems.forEach(item => map.set(item.id, item));
    return map;
  }, [cartItems]);

  const categoryId = route?.params?.category_id;
  const subCategoryId = route?.params?.subCategory;

  const [activeCategory, setActiveCategory] = useState(categoryId);
  const [showFilterDropdown, setShowFilterDropdown] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // getitemslist drops sold-out products server-side, so on this screen they
  // simply vanished instead of showing the SOLD OUT badge the rest of the app
  // uses. specialofferproducts still returns them (with category and
  // sub-category), so merge them back in for the current selection.
  const specialTagsData = useSelector(state => state?.specialTags?.specialTagsData);
  const prebookingItems = useSelector(state => state?.prebooking?.items);

  const soldOutProducts = useMemo(() => {
    // activeCategory starts out equal to the category id and only becomes a
    // sub-category id once one is chosen.
    const subFilter =
      activeCategory != null && String(activeCategory) !== String(categoryId)
        ? String(activeCategory)
        : null;
    const wantedIds = route?.params?.item_id
      ? new Set(
          []
            .concat(route.params.item_id)
            .flatMap(v => String(v).split(','))
            .map(v => v.trim()),
        )
      : null;

    const pool = [
      ...Object.values(specialTagsData || {}).flat(),
      ...(prebookingItems || []),
    ];
    const known = new Set((PRODUCTS || []).map(p => String(p?.id)));
    const extras = [];
    pool.forEach(item => {
      const id = String(item?.id);
      if (
        !isSoldOutProduct(item) ||
        isProductDisabled(item) ||
        known.has(id) ||
        (categoryId && String(item?.category_id) !== String(categoryId)) ||
        (subFilter && String(item?.sub_category_id) !== subFilter) ||
        (wantedIds && !wantedIds.has(id))
      ) {
        return;
      }
      known.add(id);
      extras.push(item);
    });
    return extras;
  }, [
    specialTagsData,
    prebookingItems,
    PRODUCTS,
    categoryId,
    activeCategory,
    route?.params?.item_id,
  ]);

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    // In-stock products first, sold-out ones at the end
    const all = soldOutProducts.length
      ? [...(PRODUCTS || []), ...soldOutProducts]
      : PRODUCTS;
    if (!query) return all;
    return all.filter(item =>
      (item?.item_name || '').toLowerCase().includes(query),
    );
  }, [PRODUCTS, soldOutProducts, searchQuery]);

  const wishlistItems = useSelector(state => state?.wishlist?.wishlistItems);

  const onRefresh = async () => {
    setRefreshing(true);

    try {
      dispatch(
        fetchProducts({
          categoryId,
          subCategoryId: activeCategory || '',
          itemids: route?.params?.item_id,
        }),
      );

      dispatch(fetchSpecialTagItems({force: true}));
      dispatch(fetchWishlist({customer_id: customerId}));
    } catch (error) {
    }

    setRefreshing(false);
  };

  useEffect(() => {
    dispatch(fetchSpecialTagItems());
  }, [dispatch]);

  useEffect(() => {
    console.log('[ProductsScreen] Route params received:', {
      category_id: route?.params?.category_id,
      item_id: route?.params?.item_id,
      subCategory: route?.params?.subCategory,
      all_params: route?.params,
    });
    
    if (categoryId) {
      dispatch(fetchSubCategories(categoryId));
    }

    const subCatId = subCategoryId || '';
    const itemIds = route?.params?.item_id;
    
    console.log('[ProductsScreen] Calling fetchProducts with:', {
      categoryId,
      subCategoryId: subCatId,
      itemids: itemIds,
    });
    
    console.log('[ProductsScreen] Banner click?', !itemIds ? 'YES - no item_ids, showing all category products' : `NO - filtered by item_ids: ${itemIds}`);

    dispatch(
      fetchProducts({
        categoryId,
        subCategoryId: subCatId,
        itemids: itemIds,
      }),
    );
    if (subCategoryId) setActiveCategory(subCategoryId);
    if (customerId) {
      dispatch(fetchWishlist({customer_id: customerId}));
    }
  }, [categoryId, customerId, dispatch, subCategoryId]);

  /* PRODUCT CARD */
  const renderProduct = ({item}) => {
    const filterItem = wishlistItems?.find(wish => wish.id == item.id);
    const isWishlisted = !!filterItem;
    const cartItemForId = cartItemMap.get(item.id);
    const soldOut = isSoldOutProduct(item);
    return (
      <View style={styles.productCard}>
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() =>
            navigation.navigate('productDetails', {
              UniqueCode: item.unique_code,
              itemId: item.id,
              categoryId: item.category_id,
              subCategoryId: item.sub_category_id,
              soldOut,
            })
          }>
          <View
            style={{
              borderRadius: 12,
              overflow: 'hidden',
              width: responsiveWidth(32),
              height: responsiveWidth(33),
            }}>
            <OptimizedImage
              uri={item.item_image}
              style={styles.productImage}
            />
              {item.prebookingstatus === 0 && (
                <Text
                  style={[
                    {
                      width: responsiveWidth(17),
                      fontSize: responsiveFontSize(1.2),
                      fontWeight: '700',
                      textAlign: 'center',
                      justifyContent: 'center',
                      alignItems: 'center',
                      // height: 24,
                      borderTopLeftRadius: 12,
                      borderBottomRightRadius: 12,
                      backgroundColor: '#861527',
                      paddingVertical: 5,
                      // gap: 8,
                      // position: 'absolute',
                      // top: -14.5,
                      // left: -12,
                      color: '#fff',
                    },
                    {},
                  ]}>
                  {'Pre booking'}
                </Text>
              )}
              {soldOut && <SoldOutBadge />}
              <TouchableOpacity
                onPress={async () => {
                  const WishPayload = {
                    item_id: item?.id,
                    customer_id: customerId,
                  };
                  await dispatch(
                    isWishlisted
                      ? deleteWishlistItem(WishPayload)
                      : addToWishlist(WishPayload),
                  );
                  dispatch(fetchWishlist({customer_id: customerId}));
                }}
                style={styles.heartBtn}>
                <Icon
                  name={isWishlisted ? 'heart' : 'heart-outline'}
                  size={22}
                  color="#fa0c0c"
                />
              </TouchableOpacity>

              {/* ADD BUTTON */}
              {soldOut ? (
                <SoldOutAddButton label="ADD" style={styles.addBtn} />
              ) : !cartItemForId ? (
                <TouchableOpacity
                  style={styles.addBtn}
                  onPress={e => {
                    e.stopPropagation();
                    if (
                      cartItems.length == 0 ||
                      cartItems[0].prebookingstatus ==
                        (item.prebookingstatus == 0 ? 1 : 0)
                    ) {
                      handleAddToCart({

                        id: item?.id,
                        name: item?.item_name,
                        image: item?.item_image,
                        price: item?.selling_price,
                        selling_price: item?.selling_price,
                        actual_price: item?.actual_price,
                        category_id: item?.category_id,
                        sub_category_id: item?.sub_category_id,
                        weight: item?.weight,
                        quantity: item?.quantity,
                        variants: item?.variants,
                        ...item,
                        // Grocery items use prebookingstatus 1 = pre-booking, opposite of
                        // the Bulk/cart convention (0 = pre-booking) — normalize here.
                        prebookingstatus: item?.prebookingstatus == 0 ? 1 : 0,
                      });
                    } else {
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
                        prebookingstatus:
                          item?.prebookingstatus == 0 ? 1 : 0,
                      });
                    }
                  }}>
                  <Text style={styles.addText}>ADD</Text>
                </TouchableOpacity>
              ) : (
                <View style={styles.qtyBox}>
                  <TouchableOpacity
                    onPress={() => handleDecrementQuantity(cartItemForId)}
                    style={styles.qtyBtnTouchable}>
                    <Text style={styles.qtyBtn}>−</Text>
                  </TouchableOpacity>
                  <Text style={styles.qty}>{cartItemForId?.quantity}</Text>
                  <TouchableOpacity
                    onPress={() => dispatch(incrementQuantity(item))}
                    style={styles.qtyBtnTouchable}>
                    <Text style={styles.qtyBtn}>+</Text>
                  </TouchableOpacity>
                </View>
              )}
          </View>

          {/* WEIGHT */}
          {/* <View style={styles.weightRow}>
          <View style={styles.radio} />
          <Text style={styles.weightText}>
            {item.weight || item?.variants?.[0]?.quantity || '5 kg'}
          </Text>
        </View> */}

          <View style={styles.weightRow}>
            <Image
              source={
                item.filter_two == 1
                  ? require('../../assets/nv.png')
                  : require('../../assets/veg.png')
              }
              style={styles.weightDot}
            />
            <Text style={styles.weightText}>
              {item.quantity || item?.variants?.[0]?.quantity}
            </Text>

            <Text></Text>
          </View>

          {/* NAME */}
          <Text numberOfLines={2} style={styles.productName}>
            {capitalizeFirstLetter(item.item_name)}
          </Text>

          {/* ⭐ RATING (FIXED) */}
          <View style={styles.ratingRow}>
            {renderStars(item.product_rating)}
            <Text style={styles.ratingText}> ({Number(item?.product_rating || 0).toFixed(1)})</Text>
           
          </View>

          {/* OFFER */}
          <Text style={styles.offerText}>
            {item.discount_percentage || 0}% OFF
          </Text>

          {/* PRICE */}
          <View style={styles.priceRow}>
            <Text style={styles.productPrice}>₹{item.selling_price}</Text>
            <Text style={styles.actualPrice}>MRP ₹{item.actual_price}</Text>
          </View>
        </TouchableOpacity>
      </View>
    );
  };

  /* SIDEBAR CATEGORY */
  const renderCategory = ({item}) => {
    const isActive = activeCategory === item.id;

    return (
      <TouchableOpacity
        onPress={() => {
          dispatch(fetchProducts({categoryId, subCategoryId: item.id}));
          setActiveCategory(item.id);
        }}
        style={[styles.categoryItem, isActive && styles.activeCategory]}>
        <OptimizedImage
          uri={item.sub_category_image}
          style={styles.categoryIcon}
          resizeMode="contain"
        />
        <Text
          style={[styles.categoryText, isActive && styles.activeCategoryText]}>
          {item.sub_category_name}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      {/* HEADER */}
      <View style={[styles.headerContainer, {paddingTop: insets.top}]}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
          accessibilityRole="button"
          accessibilityLabel="Go back">
          <Icon name="arrow-back" size={24} />
        </TouchableOpacity>
        <Text style={styles.header}>Products</Text>
        <View style={styles.headerSpacer} />
      </View>

      {/* SEARCH */}
      <View style={styles.searchBox}>
        <TextInput
          placeholder="Search groceries..."
          placeholderTextColor="#999"
          value={searchQuery}
          onChangeText={setSearchQuery}
          style={styles.searchInput}
        />
      </View>

      {/* CONTENT – only this area shows skeletons; header/search unchanged */}

      <View
        style={[
          styles.content,
          (cartTotalItems > 0 || (customerId && ongoingOrderCount > 0)) &&
            styles.contentWithCart,
        ]}>
        {/* SIDEBAR – skeleton only when subcategories loading */}
        <View style={styles.sidebar}>
          {subCategoriesLoading ? (
            <SkeletonLoader type="sidebarCategory" count={5} />
          ) : (
            <FlatList
              data={SubCategories}
              renderItem={renderCategory}
              keyExtractor={item => item.id}
              showsVerticalScrollIndicator={false}
            />
          )}
        </View>

        {/* PRODUCTS – skeleton grid (2 cols) only when products loading; matches FlatList layout */}
        <View style={styles.products}>
          {productsLoading ? (
            <SkeletonLoader type="productList" count={6} />
          ) : filteredProducts?.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Icon name="cube-outline" size={60} color="#ccc" />
              <Text style={styles.emptyText}>
                {searchQuery.trim()
                  ? 'No results found'
                  : 'No products found'}
              </Text>
              <Text style={styles.emptySubText}>
                {searchQuery.trim()
                  ? 'Try a different search term'
                  : 'Try selecting a different category'}
              </Text>
            </View>
          ) : (
            <FlatList
              data={filteredProducts}
              renderItem={renderProduct}
              keyExtractor={item => item.id.toString()}
              numColumns={2}
              showsVerticalScrollIndicator={false}
              columnWrapperStyle={styles.row}
              contentContainerStyle={styles.productsList}
              initialNumToRender={6}
              maxToRenderPerBatch={8}
              updateCellsBatchingPeriod={40}
              windowSize={7}
              refreshControl={
                <RefreshControl
                  refreshing={refreshing}
                  onRefresh={onRefresh}
                  colors={['#22C55E']} // Android
                  tintColor="#22C55E" // iOS
                />
              }
            />
          )}
        </View>
      </View>

      <FloatingCart />
    </View>
  );
};

export default ProductsScreen;

/* ================= STYLES (UNCHANGED) ================= */
const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#fff', padding: 5},
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    marginBottom: 14,
  },
  backButton: {width: 40, height: 40, justifyContent: 'center'},
  headerSpacer: {width: 40},
  header: {fontSize: 28, fontWeight: '800', textAlign: 'center', flex: 1},
  searchBox: {
    height: 46,
    borderRadius: 14,
    backgroundColor: '#F2F2F2',
    paddingHorizontal: 14,
    justifyContent: 'center',
    marginBottom: 16,
  },
  searchInput: {fontSize: 16, color: '#222', paddingVertical: 0},
  content: {flex: 1, flexDirection: 'row'},
  contentWithCart: {marginBottom: 86},
  sidebar: {width: responsiveWidth(20), marginRight: 6},
  categoryItem: {
    alignItems: 'center',
    paddingVertical: 6,
    borderRadius: 14,
    marginBottom: 6,
    backgroundColor: '#F5F5F5',
  },
  activeCategory: {backgroundColor: '#E8F7EC'},
  categoryIcon: {width: 58, height: 58, marginBottom: 4},
  categoryText: {
    fontSize: 9,
    color: '#555',
    justifyContent: 'center',
    alignItems: 'center',
  },
  activeCategoryText: {color: '#0A9F1C', fontWeight: '700'},
  products: {flex: 1},
  productsList: {
    paddingBottom: 20,
  },
  row: {
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  productCard: {
    width: '48%',
    backgroundColor: '#fff',
    borderRadius: 16,
    borderWidth: 0.5,
    borderColor: 'rgba(26, 29, 95, 0.18)',
    padding: 10,
    shadowColor: '#1a1d5f',
    shadowOffset: {width: 0, height: 3},
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    gap: 10,
  },
  productImage: {
    // width: responsiveWidth(33),
    width: '100%',
    height: responsiveWidth(33),
    borderRadius: 12,
    // marginLeft: -12,
    // marginTop: -15,
    resizeMode: 'cover',
  },
  heartBtn: {
    position: 'absolute',
    top: '1%',
    right: '1%',
    backgroundColor: '#fff',
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    borderColor: '#000',
    borderWidth: 1,
  },

  addBtn: {
    position: 'absolute',
    // top: 92,
    bottom: 2,
    right: 2,
    borderWidth: 1.5,
    borderColor: '#22C55E',
    borderRadius: 10,
    // paddingHorizontal: 16,
    // paddingVertical: 6,
    padding: 6,
    backgroundColor: '#fff',
  },
  addText: {color: '#000', fontWeight: '700'},
  weightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    gap: 8,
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

  radio: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: '#eeeeee',
    marginRight: 6,
    backgroundColor: 'red',
  },
  weightText: {fontSize: 12, fontWeight: '600'},
  productName: {fontSize: 13, fontWeight: '600', marginVertical: 6},
  ratingRow: {flexDirection: 'row', alignItems: 'center'},
  ratingText: {fontSize: 11, marginLeft: 4, color: '#666'},
  offerText: {fontSize: 12, fontWeight: '700', color: '#3B82F6'},
  priceRow: {flexDirection: 'row', alignItems: 'center', marginTop: 4},
  productPrice: {fontSize: 16, fontWeight: '800'},
  actualPrice: {
    fontSize: 12,
    marginLeft: 6,
    textDecorationLine: 'line-through',
    color: '#000',
  },
  emptyContainer: {flex: 1, justifyContent: 'center', alignItems: 'center'},
  emptyText: {fontSize: 18, fontWeight: '700', marginTop: 12},
  emptySubText: {fontSize: 14, color: '#888'},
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
});
