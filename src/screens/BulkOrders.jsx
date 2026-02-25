import React, {useState, useMemo} from 'react';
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
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import {useDispatch, useSelector} from 'react-redux';
import useAddToCart from '../hooks/useAddToCart';
import {
  addToWishlist,
  deleteWishlistItem,
  fetchWishlist,
} from '../redux/wishlistSlice';
import {useNavigation} from '@react-navigation/native';

const GREEN = '#16A34A';
const LIGHT_GRAY = '#F3F4F6';

const BulkOrders = () => {
  const [selectedCategory, setSelectedCategory] = useState(0);

  const BulkProducts = useSelector(state => state?.bulk);
 const customer = useSelector(state => state.Auth?.customer);
   const customerId = customer?.id || customer?.customer_id;
  const wishlistItems = useSelector(state => state?.wishlist?.wishlistItems);
  const navigation = useNavigation();

  const dispatch = useDispatch();
  const {handleAddToCart} = useAddToCart();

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
    if (selectedCategory === 0) {
      return BulkProducts?.bulkItems || [];
    }

    return (
      BulkProducts?.bulkItems?.filter(
        item => item?.category_id === selectedCategory,
      ) || []
    );
  }, [selectedCategory, BulkProducts?.bulkItems]);

  /* =========================
     RENDER PRODUCT CARD
  ========================== */

  const renderItem = ({item}) => {
    console.log(item,'>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>')
    
    const filterItem = wishlistItems?.find(wish => wish.item_id == item.id);
    const isWishlisted = !!filterItem;
console.log(isWishlisted,">>>>>>>>>>>>>>>>>>>>>>>>>>>>>wishlist")
    return (
      <View style={styles.card}>
        <TouchableOpacity
          >
          <View style={styles.imageWrapper}>
            <Image source={{uri: item?.item_image}} style={styles.image} />

            {item?.prebookingstatus == 1 && (
              <View style={styles.preBooking}>
                <Text style={styles.preBookingText}>Pre Booking</Text>
              </View>
            )}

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
                size={18}
                color="#fa0c0c"
              />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={e => {
                e.stopPropagation();
                handleAddToCart({
                  ...item,
                  id: item.id,
                  name: item.item_name,
                  image: item.item_image,
                  price: item.selling_price,
                  selling_price: item.selling_price,
                  actual_price: item.actual_price,
                });
              }}
              style={styles.addButton}>
              <Text style={styles.addText}>ADD</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>

        <View style={styles.weightRow}>
          <View style={styles.vegIndicator} />
          <Text style={styles.weight}>{item?.quantity}</Text>
        </View>

        {item?.item_brand && (
          <Text style={styles.brand}>{item.item_brand}</Text>
        )}

        <Text style={styles.name} numberOfLines={2}>
          {item?.item_name}
        </Text>

        <View style={styles.priceRow}>
          <Text style={styles.price}>₹{item?.selling_price}</Text>
          <Text style={styles.mrp}>MRP ₹{item?.actual_price}</Text>
        </View>
      </View>
    );
  };

  /* =========================
     UI
  ========================== */

  return (
    <View style={styles.container}>
      {/* <StatusBar barStyle="dark-content" backgroundColor="#fff" /> */}

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Bulk Orders</Text>

        <View style={styles.searchBox}>
          <Icon name="search" size={18} color="#999" />
          <TextInput
            placeholder="Search"
            placeholderTextColor="#999"
            style={styles.searchInput}
          />
        </View>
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
      <FlatList
        data={filteredProducts}
        keyExtractor={item => item?.id?.toString()}
        numColumns={2}
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Icon name="basket-outline" size={60} color="#D1D5DB" />
            <Text style={styles.emptyText}>No Products Found</Text>
          </View>
        }
      />
    </View>
  );
};

export default BulkOrders;

/* =========================
   STYLES
========================= */

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#fff'},

  header: {
    marginVertical: 10,
    marginTop: 20,
    paddingHorizontal: 12,
  },

  title: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 10,
  },

  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: LIGHT_GRAY,
    borderRadius: 25,
    paddingHorizontal: 12,
    height: 42,
  },

  searchInput: {flex: 1, marginLeft: 8, color: '#000'},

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
    backgroundColor: '#F3F4F6',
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

  card: {flex: 1, margin: 10},

  imageWrapper: {position: 'relative'},

  image: {width: '100%', height: 150, borderRadius: 12},

  preBooking: {
    position: 'absolute',
    backgroundColor: '#B91C1C',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderTopLeftRadius: 8,
    borderBottomRightRadius: 8,
  },

  preBookingText: {color: '#fff', fontSize: 12},

  heartBtn: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#fff',
    padding: 6,
    borderRadius: 20,
    elevation: 3,
  },

  addButton: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    borderWidth: 1.5,
    borderColor: GREEN,
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: '#fff',
  },

  addText: {color: '#000', fontWeight: '600'},

  weightRow: {flexDirection: 'row', alignItems: 'center', marginTop: 8},

  vegIndicator: {
    width: 14,
    height: 14,
    borderWidth: 1.5,
    borderColor: GREEN,
    marginRight: 6,
  },

  weight: {
    backgroundColor: LIGHT_GRAY,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    fontSize: 12,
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

  name: {marginTop: 6, fontWeight: '500'},

  priceRow: {flexDirection: 'row', alignItems: 'center', marginTop: 6},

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
});
