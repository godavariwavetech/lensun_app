import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  StyleSheet,
  TextInput,
  TouchableOpacity,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { searchAllItems } from '../redux/searchSlice';
import { fetchSpecialTagItems } from '../redux/specialTagsSlice';
import useProductStatus from '../hooks/useProductStatus';
import {SoldOutBadge} from '../components/SoldOutBadge';
import SkeletonLoader from '../components/SkeletonLoader';
import OptimizedImage from '../components/OptimizedImage';
import FloatingCart from '../components/FloatingCart';
import useAddToCart from '../hooks/useAddToCart';
import { useNavigation } from '@react-navigation/native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import { clearCart, decrementQuantity, incrementQuantity } from '../redux/CartSlice';
import {AppAlert} from '../components/AppAlert';

const Search = () => {
  const dispatch = useDispatch();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const {handleAddToCart} = useAddToCart();

  const {results, loading} = useSelector(state => state.search);
  const {isSoldOut, isUnavailable} = useProductStatus();

  // search_allitems still lists products turned off in the dashboard, and its
  // rows carry no status field (only a unique_code), so the shared hook decides
  // by code: turned-off products are dropped, sold-out ones get a badge.
  const visibleResults = useMemo(
    () => (results || []).filter(item => !isUnavailable(item)),
    [results, isUnavailable],
  );

  // Freshness-guarded; makes sure the turned-off list is loaded
  useEffect(() => {
    dispatch(fetchSpecialTagItems());
  }, [dispatch]);
    const {items: cartItems} = useSelector(state => state.cart);

  const [searchText, setSearchText] = useState('');

  // 🔥 DEBOUNCE SEARCH
  useEffect(() => {
    const delay = setTimeout(() => {
      dispatch(
        searchAllItems({
          locationId: 1,
          searchTerm: searchText,
        }),
      );
    }, 500); // 500ms debounce

    return () => clearTimeout(delay);
  }, [searchText, dispatch]);

  const renderItem = ({ item }) => {
    const isVeg = item.filter_one?.toLowerCase().includes('veg');


    return (
      <TouchableOpacity 
        style={styles.card} 
        activeOpacity={0.85}
        onPress={() => {
          navigation.navigate('productDetails', {
            UniqueCode: item.unique_code,
            categoryId: item.category_id,
            subCategoryId: item.sub_category_id,
          });
        }}>
        <View style={styles.imageBox}>
          <OptimizedImage
            uri={item.search_image}
            style={[styles.image, {marginRight: 0}]}
          />
          {isSoldOut(item) && <SoldOutBadge compact />}
        </View>

        <View style={styles.info}>
          <Text style={styles.itemName} numberOfLines={1}>
            {item.item_name}
          </Text>

          <Text style={styles.categoryText}>
            {item.category_name} • {item.sub_category_name}
          </Text>

          <View style={styles.tagRow}>
            <View
              style={[
                styles.badge,
                { backgroundColor: isVeg ? '#4CAF50' : '#D32F2F' },
              ]}
            >
              <Text style={styles.badgeText}>
                {item.filter_one}
              </Text>
            </View>

            <Text style={styles.tagline}>
              {item.search_tagline}
            </Text>
          </View>

          {/* Price and Add to Cart */}
          {/* <View style={styles.priceRow}>
            <View>
              <Text style={styles.price}>₹{item.selling_price || item.price}</Text>
              {item.actual_price && item.actual_price > item.selling_price && (
                <Text style={styles.mrp}>₹{item.actual_price}</Text>
              )}
            </View>
           {isInCart?.length == 0 ? (
                          <TouchableOpacity
                            style={styles.addBtn}
                            onPress={e => {
                              console.log(item, '>>>>>>>>>>>>>>>>ITEMM');
                              e.stopPropagation();
          
                              if (
                                cartItems.length == 0 ||
                                cartItems[0].prebookingstatus == item.prebookingstatus
                              ) {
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
                              } else {
                                AppAlert.alert(
                                  'Replace Cart Items?',
                                  'Pre-booking items and regular items have to be ordered separately. Adding this item will remove the items currently in your cart.',
                                  [
                                    {
                                      text: 'Keep Cart',
                                      style: 'cancel',
                                    },
                                    {
                                      text: 'Clear & Add',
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
          </View> */}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {/* SEARCH BAR */}
      <View style={[styles.searchRow, {paddingTop: insets.top}]}>
        <TouchableOpacity
          style={styles.backBtn}
          hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}
          onPress={() =>
            navigation.canGoBack()
              ? navigation.goBack()
              : navigation.navigate('Home')
          }>
          <Icon name="arrow-back" size={22} color="#222" />
        </TouchableOpacity>

        <View style={styles.searchBox}>
          <TextInput
            placeholder="Search food, grocery, items..."
            placeholderTextColor="#999"
            value={searchText}
            onChangeText={setSearchText}
            autoFocus
            style={styles.searchInput}
          />
        </View>
      </View>

      {/* RESULTS */}
      {loading ? (
        <SkeletonLoader type="searchItem" count={5} />
      ) : (
        <FlatList
          data={visibleResults}
          keyExtractor={(_, index) => index.toString()}
          renderItem={renderItem}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 20 }}
          initialNumToRender={8}
          maxToRenderPerBatch={10}
          updateCellsBatchingPeriod={40}
          windowSize={7}
          ListEmptyComponent={
            <Text style={styles.emptyText}>
              No results found
            </Text>
          }
        />
      )}
      {/* FLOATING CART */}
      <FloatingCart />
    </View>
  );
};

export default Search;
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F6FA',
    padding: 14,
  },

  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },

  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },

  searchBox: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 16,
    paddingHorizontal: 16,
    elevation: 4,
  },
  searchInput: {
    height: 48,
    fontSize: 16,
    color: '#222',
  },

  card: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 12,
    marginBottom: 14,
    elevation: 3,
  },

  image: {
    width: 70,
    height: 70,
    borderRadius: 12,
    marginRight: 12,
  },
  imageBox: {
    width: 70,
    height: 70,
    borderRadius: 12,
    marginRight: 12,
    overflow: 'hidden',
  },

  info: {
    flex: 1,
    justifyContent: 'center',
  },

  itemName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1A1A1A',
  },

  categoryText: {
    fontSize: 13,
    color: '#666',
    marginVertical: 4,
  },

  tagRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  badge: {
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginRight: 8,
  },

  badgeText: {
    fontSize: 11,
    color: '#fff',
    fontWeight: '600',
  },

  tagline: {
    fontSize: 11,
    color: '#999',
  },

  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },

  price: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1A1A1A',
  },

  mrp: {
    fontSize: 12,
    color: '#999',
    textDecorationLine: 'line-through',
  },

  addBtn: {
    backgroundColor: '#2ECC71',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 8,
  },

  addText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 12,
  },

  emptyText: {
    textAlign: 'center',
    marginTop: 40,
    color: '#777',
    fontSize: 14,
  },
});
