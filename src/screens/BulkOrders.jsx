import React, {useEffect, useState, useMemo} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  FlatList,
  Image,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Dimensions,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import {useDispatch, useSelector} from 'react-redux';
import Toast from 'react-native-toast-message';
import useAddToCart from '../hooks/useAddToCart';
import SkeletonLoader from '../components/SkeletonLoader';
import OptimizedImage from '../components/OptimizedImage';
import {
  addToWishlist,
  deleteWishlistItem,
  fetchWishlist,
} from '../redux/wishlistSlice';
import {useNavigation} from '@react-navigation/native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {
  clearCart,
  decrementQuantity,
  incrementQuantity,
  selectCartItems,
} from '../redux/CartSlice';
import FloatingCart from '../components/FloatingCart';
import {AppAlert} from '../components/AppAlert';
import {isProductDisabled, isSoldOutProduct} from '../utils/utils';
import OfferTag from '../components/OfferTag';
import {fetchSpecialTagItems} from '../redux/specialTagsSlice';
import useProductStatus from '../hooks/useProductStatus';
import {SoldOutBadge, SoldOutAddButton} from '../components/SoldOutBadge';
import useRemoveFromCart from '../hooks/useRemoveFromCart';

import { 
  widthPercentageToDP as wp, 
  heightPercentageToDP as hp 
} from 'react-native-responsive-screen';


const {width: SCREEN_WIDTH, height: SCREEN_HEIGHT} = Dimensions.get('window');

const GREEN = '#16A34A';
const LIGHT_GRAY = '#F3F4F6';

const BulkOrders = () => {
  const [selectedCategory, setSelectedCategory] = useState(0);

  const BulkProducts = useSelector(state => state?.bulk);
  const insets = useSafeAreaInsets();
  const customer = useSelector(state => state.Auth?.customer);
  const customerId = customer?.id || customer?.customer_id;
  const wishlistItems = useSelector(state => state?.wishlist?.wishlistItems);
  const navigation = useNavigation();

  const [searchQuery, setSearchQuery] = useState('');

  const dispatch = useDispatch();
  const {handleAddToCart} = useAddToCart();
  const {handleDecrementQuantity} = useRemoveFromCart();

  const cartItems = useSelector(selectCartItems);
  const {isUnavailable} = useProductStatus();

  useEffect(() => {
    // Freshness-guarded: supplies the sold-out bulk items and turned-off list
    dispatch(fetchSpecialTagItems());
  }, [dispatch]);
  const specialTagsData = useSelector(state => state?.specialTags?.specialTagsData);

  const cartItemMap = useMemo(() => {
    const map = new Map();
    cartItems.forEach(item => map.set(item.id, item));
    return map;
  }, [cartItems]);
  /* =========================
     UNIQUE CATEGORIES
  ========================== */

  const categories = useMemo(() => {
    return [
      {category_id: 0, category_name: 'All'},
      ...Object.values(
        BulkProducts?.bulkItems?.reduce((acc, item) => {
          if (item?.category_id && !acc[item.category_id]) {
            acc[item.category_id] = {
              category_id: item.category_id,
              category_name: item.category_name,
            };
          }
          return acc;
        }, {}) || {},
      ),
    ];
  }, [BulkProducts?.bulkItems]);

  /* =========================
     FILTERED PRODUCTS
  ========================== */

 const filteredProducts = useMemo(() => {
  let products = BulkProducts?.bulkItems || [];

  // getitemslist drops sold-out products server-side, so sold-out bulk items
  // never arrived and vanished instead of showing SOLD OUT. The special-offer
  // feed still lists them; merge in the ones that belong to the same group as
  // the loaded list, at the end. The group is read from the list itself rather
  // than assumed: this endpoint currently returns the bulk_order 0 rows for
  // either value of its bulk_order parameter.
  const known = new Set(products.map(p => String(p?.id)));
  const feedGroup = products.length ? Number(products[0]?.bulk_order) : null;
  const soldOutBulk = Object.values(specialTagsData || {})
    .flat()
    .filter(item => {
      const id = String(item?.id);
      if (
        feedGroup === null ||
        Number(item?.bulk_order) !== feedGroup ||
        !isSoldOutProduct(item) ||
        isProductDisabled(item) ||
        known.has(id)
      ) {
        return false;
      }
      known.add(id);
      return true;
    });
  products = [...products, ...soldOutBulk].filter(
    item => !isUnavailable(item),
  );

  // Category filter
  if (selectedCategory !== 0) {
    products = products.filter(
      item => item?.category_id === selectedCategory,
    );
  }

  // Search filter
  if (searchQuery.trim() !== '') {
    products = products.filter(item =>
      item?.item_name
        ?.toLowerCase()
        .includes(searchQuery.toLowerCase()),
    );
  }

  return products;
}, [selectedCategory, searchQuery, BulkProducts?.bulkItems, specialTagsData, isUnavailable]);

  /* =========================
     RENDER PRODUCT CARD
  ========================== */

  const renderItem = ({item}) => {
    const filterItem = wishlistItems?.find(wish => wish.id == item.id);
    const isWishlisted = !!filterItem;
    const cartItemForId = cartItemMap.get(item.id);
    const soldOut = isSoldOutProduct(item);
    const openDetails = () =>
      navigation.navigate('productDetails', {
        UniqueCode: item?.unique_code,
        categoryId: item?.category_id,
        subCategoryId: item?.sub_category_id,
        soldOut,
      });
    return (
      <View style={styles.card}>
        <TouchableOpacity activeOpacity={0.9} onPress={openDetails}>
          <View style={styles.imageWrapper}>
            <OptimizedImage uri={item?.item_image} style={styles.image} />

            <OfferTag item={item} />

            {item?.prebookingstatus == 0 && (
              <View style={styles.preBooking}>
                <Text style={styles.preBookingText}>Pre Booking</Text>
              </View>
            )}

            {soldOut && <SoldOutBadge />}

            <TouchableOpacity
              onPress={async () => {
                const WishPayload = {
                  item_id: item?.id,
                  customer_id: customerId,
                };

                if (isWishlisted) {
                  await dispatch(deleteWishlistItem(WishPayload));
                  Toast.show({
                    type: 'info',
                    text1: 'Removed from Wishlist',
                    text2: `${item?.item_name} removed from wishlist`,
                    position: 'bottom',
                    visibilityTime: 2000,
                  });
                } else {
                  await dispatch(addToWishlist(WishPayload));
                  Toast.show({
                    type: 'success',
                    text1: 'Added to Wishlist',
                    text2: `${item?.item_name} added to wishlist`,
                    position: 'bottom',
                    visibilityTime: 2000,
                  });
                }

                dispatch(fetchWishlist({customer_id: customerId}));
              }}
              style={styles.heartBtn}>
              <Icon
                name={isWishlisted ? 'heart' : 'heart-outline'}
                size={22}
                color="#fa0c0c"
              />
            </TouchableOpacity>

        
          </View>
        </TouchableOpacity>

        <TouchableOpacity activeOpacity={0.9} onPress={openDetails}>

        <Text style={styles.name} numberOfLines={2}>
          {item?.item_name}
        </Text>

        <View style={styles.weightRow}>
          {/* <View style={styles.vegIndicator} /> */}

          <View style={styles.weightRow}>
            <Image
              source={
                item.filter_two == 1
                  ? require('../assets/nv.png')
                  : require('../assets/veg.png')
              }
              style={styles.weightDot}
            />
            <Text style={styles.weight}>{item?.quantity}</Text>

            {/* <Text style={styles.weightText}>{item.quantity}</Text> */}
          </View>
        </View>

        {item?.item_brand && (
          <Text style={styles.brand}>{item.item_brand}</Text>
        )}

        {/* <Text style={styles.name} numberOfLines={2}>
          {item?.item_name}
        </Text> */}

        <View style={styles.priceRow}>
          <Text style={styles.price}>₹{item?.selling_price}</Text>
          <Text style={styles.mrp}> ₹{item?.actual_price}</Text>
        </View>


        {soldOut ? (
              <SoldOutAddButton label="ADD" style={styles.addButton} />
            ) : !cartItemForId ? (
              <TouchableOpacity
                style={styles.addButton}
                onPress={e => {
                  e.stopPropagation();
                  if (
                    cartItems.length === 0 ||
                    cartItems[0].prebookingstatus === item?.prebookingstatus
                  ) {
                    handleAddToCart({
                      ...item,
                      id: item.id,
                      name: item.item_name,
                      image: item.item_image,
                      price: item.selling_price,
                    });
                  } else {
                    handleAddToCart({
                      ...item,
                      id: item.id,
                      name: item.item_name,
                      image: item.item_image,
                      price: item.selling_price,
                    });
                  }
                }}
              >
                <Text style={styles.plusText}>ADD</Text>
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
                  onPress={() => dispatch(incrementQuantity(cartItemForId))}
                  style={styles.qtyBtnTouchable}>
                  <Text style={styles.qtyBtn}>+</Text>
                </TouchableOpacity>
              </View>
            )}

        </TouchableOpacity>
      </View>
    );
  };

  /* =========================
     UI
  ========================== */

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      {/* Header */}
      <View style={[styles.headerContainer, {paddingTop: insets.top || 10}]}>
        <View style={styles.headerTop}>
          <TouchableOpacity 
            onPress={() => navigation.goBack()}
            style={styles.backBtn}>
            {/* <Icon name="arrow-back" size={24} color="#000" /> */}
            <Image source={require('../assets/back.png')} style={styles.backBtn} />
          </TouchableOpacity>
          <Text style={styles.title}>Bulk Orders</Text>
        </View>
      </View>

      <View style={styles.searchBox}>
        <Icon name="search-outline" size={18} color="#9CA3AF" />
        <TextInput
          placeholder="Search"
          placeholderTextColor="#9CA3AF"
          style={styles.searchInput}
          value={searchQuery}
          onChangeText={text => setSearchQuery(text)}
        />
      </View>

      {/* Categories Section */}
      <View style={styles.categoryWrapper}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryScroll}>
          {categories.map(cat => (
            <TouchableOpacity
              key={cat.category_id}
              activeOpacity={0.8}
              onPress={() => setSelectedCategory(cat.category_id)}
              style={[
                styles.categoryButton,
                selectedCategory === cat.category_id && styles.activeCategory,
              ]}>
              <Text
                style={[
                  styles.categoryText,
                  selectedCategory === cat.category_id &&
                    styles.activeCategoryText,
                ]}>
                {cat.category_name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Products */}
      {BulkProducts?.loading && (!BulkProducts?.bulkItems || BulkProducts.bulkItems.length === 0) ? (
        <SkeletonLoader type="bulkGrid" count={6} />
      ) : (
        <FlatList
          data={filteredProducts}
          keyExtractor={item => item?.id?.toString()}
          numColumns={2}
          renderItem={renderItem}
          showsVerticalScrollIndicator={false}
          initialNumToRender={6}
          maxToRenderPerBatch={8}
          updateCellsBatchingPeriod={40}
          windowSize={7}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Icon name="basket-outline" size={60} color="#D1D5DB" />
              <Text style={styles.emptyText}>No Products Found</Text>
            </View>
          }
        />
      )}
      <FloatingCart />
    </View>
  );
};

export default BulkOrders;

/* =========================
   STYLES
========================= */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },

  headerContainer: {
    paddingHorizontal: wp('3%'),
    paddingTop: hp('7%'),
    paddingBottom: hp('0.9%'),
    backgroundColor: '#fff',
    marginBottom: hp('2%'),
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
    borderWidth: 1,
    borderColor: '#f0f0f0ff'
  },

  headerTop : {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp('4%'),
    // justifyContent: 'center'
  },

  backBtn: {
    padding: 8,
    justifyContent: 'center',
    alignItems: 'center',
    height: wp('5%'),
    width: wp('5%')
  },

  title: {
    fontSize: 26,
    fontWeight: '600',
    // marginBottom: 10,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 10,
    paddingHorizontal: 12,
    minHeight: 48,
    // height: 38,
    width: wp('94%'),
    borderWidth: 1,
    borderColor: '#e6e6e6ff',
    marginLeft: wp('2%'),
    marginBottom: hp('1.4%'),
  },

  searchInput: {
    flex: 1,
    marginLeft: 6,
    fontSize: 14,
    color: '#000',
    paddingVertical: 10,
  },

  /* Category Styles */

  categoryWrapper: {
    height: 60,
    justifyContent: 'center',
  },

  categoryScroll: {
    paddingHorizontal: 12,
    alignItems: 'center',
  },

  categoryButton: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    backgroundColor: '#ffffffff',
    borderRadius: 25,
    marginRight: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },

  activeCategory: {
    backgroundColor: GREEN,
    borderColor: GREEN,
    elevation: 2,
  },

  categoryText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
  },

  activeCategoryText: {
    color: '#fff',
    fontWeight: '600',
  },

  /* Product Card */

  card: {
    flex: 1, 
    margin: 10,
    // borderBottomWidth: 2,
    // borderBottomColor: '#ecececff'
    backgroundColor: '#ffffffff',
    borderRadius: 10,
  },

  imageWrapper: {
    position: 'relative',
    overflow: 'visible',
  },

  image: {
    width: '100%', 
    height: 150, 
    borderRadius: 12
  },

  preBooking: {
    position: 'absolute',
    backgroundColor: '#B91C1C',
    paddingHorizontal: 8,
    paddingVertical: 4,
    // borderTopLeftRadius: 8,
    // borderBottomLeftRadius: 8,

    borderTopRightRadius: 8,
    borderBottomLeftRadius: 8,
    top: 0,
    right: 0,
    zIndex: 100,
  },

  preBookingText: {
    color: '#fff', 
    fontSize: 12
  },

  heartBtn: {
    position: 'absolute',
    top: hp('11.5%'),
    right: 8,
    backgroundColor: '#fff',
    padding: 4,
    borderRadius: 40,
    elevation: 3,
  },

  addButton: {
    position: 'absolute',
    bottom: hp('1.4%'),
    right: 8,
    borderWidth: 1.5,
    borderColor: GREEN,
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: '#fff',
  },

  addText: {color: '#000', fontWeight: '600'},

  weightRow: {
    flexDirection: 'row', 
    alignItems: 'row', 
    marginTop: hp('0.4%'), 
    gap: 10,
    marginLeft: wp('1%')
  },

  weightDot: {
    width: 18,
    height: 18,
  },

  weight: {
    backgroundColor: LIGHT_GRAY,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    fontSize: 12,
    justifyContent: 'center',
  },

  brand: {
    marginTop: 6,
    backgroundColor: GREEN,
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    color: '#fff',
    fontSize: 12,
  },

  name: {
    marginTop: 6, 
    fontWeight: '500',
    marginLeft: wp('2%')
  },

  priceRow: {
    flexDirection: 'column', 
    // alignItems: 'center', 
    marginTop: 6,
    marginLeft: wp('2%'),
    marginBottom: hp('1.6%')
  },

  price: {fontSize: 16, fontWeight: '700', marginRight: 6},

  mrp: {
    fontSize: 12,
    color: '#888',
    textDecorationLine: 'line-through',
  },

  emptyContainer: {
    marginTop: 80,
    alignItems: 'center',
  },

  emptyText: {
    marginTop: 10,
    fontSize: 16,
    color: '#888',
  },

  qtyBox: {
    backgroundColor: GREEN,
    borderRadius: 8,
    flexDirection: 'row', // Layout fix: Use flexbox instead of absolute
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: hp('0.3%'),
    paddingHorizontal: wp('1%'),
    // width: wp('20%'),
    position: 'absolute',
    bottom: hp('1.4%'),
    right: 8,
  },

  qtyBtnTouchable: {
    // padding: 4,
    paddingVertical: wp('0.6%'),
    alignItems: 'center',
    justifyContent: 'center',
    // backgroundColor: '#fff',
    // color: GREEN
    // flex: 1, // Layout fix: Equal distribution
  },
  qtyBtn: {
    // color: '#fff',
    backgroundColor: '#f5f5f5ff',
    color: GREEN,
    fontSize: Math.min(SCREEN_WIDTH * 0.04, 18), // Layout fix: Responsive font size
    fontWeight: '700',
    lineHeight: 18,
    paddingHorizontal: wp('1%'),
    paddingVertical: hp('0.1%'),
    borderRadius: 4,
  },
  qty: {
    color: '#fff',
    fontWeight: '700',
    fontSize: Math.min(SCREEN_WIDTH * 0.035, 14), // Layout fix: Responsive font size
    // marginHorizontal: SCREEN_WIDTH * 0.02, // Layout fix: Responsive margin
    marginHorizontal: wp('1%'),
    minWidth: SCREEN_WIDTH * 0.06, // Layout fix: Minimum width for number
    textAlign: 'center',
  },
  paginationContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },
});
