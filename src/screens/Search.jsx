import React, { useEffect, useState } from 'react';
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
import SkeletonLoader from '../components/SkeletonLoader';
import FloatingCart from '../components/FloatingCart';
import useAddToCart from '../hooks/useAddToCart';
import { useNavigation } from '@react-navigation/native';

const Search = () => {
  const dispatch = useDispatch();
  const navigation = useNavigation();
  const {handleAddToCart} = useAddToCart();

  const { results, loading } = useSelector(state => state.search);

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
        <Image
          source={{ uri: item.search_image }}
          style={styles.image}
        />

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
          <View style={styles.priceRow}>
            <View>
              <Text style={styles.price}>₹{item.selling_price || item.price}</Text>
              {item.actual_price && item.actual_price > item.selling_price && (
                <Text style={styles.mrp}>₹{item.actual_price}</Text>
              )}
            </View>
            <TouchableOpacity
              style={styles.addBtn}
              onPress={e => {
                e.stopPropagation();
                handleAddToCart({
                  id: item.unique_code || item.id,
                  name: item.item_name,
                  image: item.search_image || item.item_image,
                  price: item.selling_price || item.price,
                  selling_price: item.selling_price || item.price,
                  actual_price: item.actual_price,
                  category_id: item.category_id,
                  sub_category_id: item.sub_category_id,
                  weight: item.weight,
                  quantity: item.quantity,
                  variants: item.variants,
                });
              }}>
              <Text style={styles.addText}>ADD</Text>
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {/* SEARCH BAR */}
      <View style={styles.searchBox}>
        <TextInput
          placeholder="Search food, grocery, items..."
          placeholderTextColor="#999"
          value={searchText}
          onChangeText={setSearchText}
          style={styles.searchInput}
        />
      </View>

      {/* RESULTS */}
      {loading ? (
        <SkeletonLoader type="searchItem" count={5} />
      ) : (
        <FlatList
          data={results}
          keyExtractor={(_, index) => index.toString()}
          renderItem={renderItem}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 20 }}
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
    paddingTop:30
  },

  searchBox: {
    backgroundColor: '#fff',
    borderRadius: 16,
    paddingHorizontal: 16,
    marginBottom: 12,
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
