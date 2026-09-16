import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  TextInput,
  StatusBar,
  Alert,
  RefreshControl,
  ImageBackground,
  Dimensions,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {useDispatch, useSelector} from 'react-redux';
import Icon from 'react-native-vector-icons/Ionicons';
import {fetchProducts} from '../../redux/productSlice';
import SkeletonLoader from '../../components/SkeletonLoader';
import FastImage from 'react-native-fast-image';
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
} from '../../redux/CartSlice';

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
  const navigation = useNavigation();
  const {handleAddToCart} = useAddToCart();
  const customer = useSelector(state => state.Auth?.customer);
  const customerId = customer?.id || customer?.customer_id;
  console.log(customer, '||||||||||||||||||||||');

  const PRODUCTS = useSelector(state => state.products.products);
  console.log(PRODUCTS, '>>>>>>>>>>>>>>>>>>>>>.pppppppp');
  const productsLoading = useSelector(state => state.products.loading);
  const subCategoriesLoading = useSelector(state => state.subCategory.loading);
  const SubCategories = useSelector(state => state.subCategory.subCategories);
  const banners = useSelector(state => state.banner.banners);
  const {items: cartItems} = useSelector(state => state.cart);

  const categoryId = route?.params?.category_id;
  const subCategoryId = route?.params?.subCategory;

  const [activeCategory, setActiveCategory] = useState(categoryId);
  const [showFilterDropdown, setShowFilterDropdown] = useState(false);

  console.log(route.params, '<<<<<<<<<<<<<<<<<ROUTE PAEAMS');
  const wishlistItems = useSelector(state => state?.wishlist?.wishlistItems);
  console.log(
    wishlistItems,
    '>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>wishlists',
  );

  const onRefresh = async () => {
    setRefreshing(true);

    try {
      await dispatch(
        fetchProducts({
          categoryId,
          subCategoryId: activeCategory,
          itemids: route?.params?.item_id,
        }),
      );

      await dispatch(fetchWishlist({customer_id: customerId}));
    } catch (error) {
      console.log('Refresh error:', error);
    }

    setRefreshing(false);
  };

  useEffect(() => {
    dispatch(
      fetchProducts({
        categoryId,
        subCategoryId,
        itemids: route?.params?.item_id,
      }),
    );
    if (subCategoryId) setActiveCategory(subCategoryId);
    dispatch(fetchWishlist({customer_id: customerId}));
  }, [dispatch]);

  /* PRODUCT CARD */
  const renderProduct = ({item}) => {
    const filterItem = wishlistItems?.find(wish => wish.id == item.id);
    const isWishlisted = !!filterItem;
    const isInCart = cartItems.filter(cartItem => cartItem.id === item.id);
    console.log(
      wishlistItems,
      '>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>filterItem',
    );
    return (
      <View style={styles.productCard}>
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() =>
            navigation.navigate('productDetails', {
              UniqueCode: item.unique_code,
              categoryId: item.category_id,
              subCategoryId: item.sub_category_id,
            })
          }>
          <View
            style={{
              borderRadius: 12,
              overflow: 'hidden',
              width: responsiveWidth(32),
              height: responsiveWidth(33),
            }}>
            <ImageBackground
              source={{uri: item.item_image}}
              style={styles.productImage}>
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
              <TouchableOpacity
                onPress={async () => {
                  const WishPayload = {
                    item_id: item?.id,
                    customer_id: customerId,
                  };
                  console.log(
                    WishPayload,
                    '>>>>>>>>>>PPPPPPPPPPaaaaaaaaaaaaYYYYYYYYYYLLLLLLLLLLLLoooooooooaaaaaaaaaaddddddddd',
                  );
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
                  size={18}
                  color="#fa0c0c"
                />
              </TouchableOpacity>

              {/* ADD BUTTON */}
              {isInCart?.length == 0 ? (
                <TouchableOpacity
                  style={styles.addBtn}
                  onPress={e => {
                    console.log(item, '>>>>>>>>>>>>>>>>ITEMM');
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
                      Alert.alert(
                        'Replace Cart Items',
                        'Pre-booking and regular products must be ordered separately.\n\nAdding this item will clear your current cart.?',
                        [
                          {
                            text: 'Keep Cart',
                            style: 'cancel',
                          },
                          {
                            text: 'clear Cart',
                            onPress: () => {
                              dispatch(clearCart());
                              handleAddToCart(
                                {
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
                                },
                                true,
                              ); // Pass true to indicate cart should be cleared
                            },
                          },
                        ],
                      );
                    }
                  }}>
                  <Text style={styles.addText}>ADD</Text>
                </TouchableOpacity>
              ) : (
                <View style={styles.qtyBox}>
                  <TouchableOpacity
                    onPress={() => dispatch(decrementQuantity(item))}
                    style={styles.qtyBtnTouchable}>
                    <Text style={styles.qtyBtn}>−</Text>
                  </TouchableOpacity>
                  <Text style={styles.qty}>{isInCart[0]?.quantity}</Text>
                  <TouchableOpacity
                    onPress={() => dispatch(incrementQuantity(item))}
                    style={styles.qtyBtnTouchable}>
                    <Text style={styles.qtyBtn}>+</Text>
                  </TouchableOpacity>
                </View>
              )}
            </ImageBackground>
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
            {item.item_name}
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
        <Image
          source={{uri: item.sub_category_image}}
          style={styles.categoryIcon}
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
      <View style={styles.headerContainer}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={24} />
        </TouchableOpacity>
        <Text style={styles.header}>Products</Text>
        <View style={{width: 24}} />
      </View>

      {/* SEARCH */}
      <View style={styles.searchBox}>
        <TextInput
          placeholder="Search groceries..."
          placeholderTextColor="#999"
          style={styles.searchInput}
        />
      </View>

      {/* CONTENT – only this area shows skeletons; header/search unchanged */}

      <View style={styles.content}>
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
          ) : PRODUCTS?.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Icon name="cube-outline" size={60} color="#ccc" />
              <Text style={styles.emptyText}>No products found</Text>
              <Text style={styles.emptySubText}>
                Try selecting a different category
              </Text>
            </View>
          ) : (
            <FlatList
              data={PRODUCTS}
              renderItem={renderProduct}
              keyExtractor={item => item.id.toString()}
              numColumns={2}
              showsVerticalScrollIndicator={false}
              columnWrapperStyle={styles.row}
              contentContainerStyle={styles.productsList}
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
  container: {flex: 1, backgroundColor: '#fff', padding: 5, marginTop: 24},
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  header: {fontSize: 28, fontWeight: '800', textAlign: 'center', flex: 1},
  searchBox: {
    height: 46,
    borderRadius: 14,
    backgroundColor: '#F2F2F2',
    paddingHorizontal: 14,
    justifyContent: 'center',
    marginBottom: 16,
  },
  searchInput: {fontSize: 16},
  content: {flex: 1, flexDirection: 'row'},
  sidebar: {width: responsiveWidth(22), marginRight: 10},
  categoryItem: {
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 14,
    marginBottom: 10,
    backgroundColor: '#F5F5F5',
  },
  activeCategory: {backgroundColor: '#E8F7EC'},
  categoryIcon: {width: 46, height: 46, marginBottom: 6},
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
    padding: 15,
    // elevation: 4,
    gap: 10,
  },
  productImage: {
    width: responsiveWidth(32),
    height: responsiveWidth(33),
    borderRadius: 12,
    // marginLeft: -12,
    // marginTop: -15,
    resizeMode: 'cover',
  },
  heartBtn: {
    position: 'absolute',
    // top: -12,
    right: 0,
    backgroundColor: '#fff',
    width: responsiveWidth(9),
    height: responsiveWidth(9),
    alignSelf: 'flex-end',
    marginRight: 5,
    borderRadius: 17,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    borderColor: '#000',
    borderWidth: 1,
  },

  addBtn: {
    position: 'absolute',
    // top: 92,
    bottom: 0,
    right: 0,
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
