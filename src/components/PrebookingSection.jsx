import React, {useCallback, useMemo} from 'react';
import {View, Text, StyleSheet, FlatList, TouchableOpacity} from 'react-native';
import {useSelector} from 'react-redux';
import {useNavigation} from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import PrebookingCard, {usePrebookingAddToCart} from './PrebookingCard';
import {selectCartItems} from '../redux/CartSlice';
import {isPrebookingSoldOut} from '../redux/prebookingSlice';

const CARD_WIDTH = 150;
const CARD_GAP = 10;
const HOME_PREVIEW_LIMIT = 6;

// Available items first, sold-out ones at the end
export const sortPrebookingItems = items =>
  [...items].sort(
    (a, b) => Number(isPrebookingSoldOut(a)) - Number(isPrebookingSoldOut(b)),
  );

/** Horizontal "Pre-Booking" row for Home, filtered to the selected category. */
const PrebookingSection = ({categoryId}) => {
  const navigation = useNavigation();
  const allItems = useSelector(state => state?.prebooking?.items);
  const cartItems = useSelector(selectCartItems);
  const addPrebookingItem = usePrebookingAddToCart();

  // Home shows a short preview; the full list lives behind "View all"
  const items = useMemo(
    () =>
      sortPrebookingItems(
        (allItems || []).filter(
          item => !categoryId || item?.category_id == categoryId,
        ),
      ).slice(0, HOME_PREVIEW_LIMIT),
    [allItems, categoryId],
  );

  const cartByCode = useMemo(() => {
    const map = new Map();
    cartItems.forEach(item => map.set(`${item.unique_code}-${item.id}`, item));
    return map;
  }, [cartItems]);

  const openItem = useCallback(
    item =>
      navigation.navigate('productDetails', {
        UniqueCode: item?.unique_code,
        itemId: item?.id,
        categoryId: item?.category_id,
        subCategoryId: item?.sub_category_id,
        soldOut: isPrebookingSoldOut(item),
      }),
    [navigation],
  );

  const renderItem = useCallback(
    ({item}) => (
      <PrebookingCard
        item={item}
        cartItem={cartByCode.get(`${item.unique_code}-${item.id}`)}
        onAdd={addPrebookingItem}
        onOpen={openItem}
        style={styles.card}
      />
    ),
    [cartByCode, addPrebookingItem, openItem],
  );

  if (items.length === 0) return null;

  return (
    <View style={styles.wrapper}>
      <View style={styles.headerRow}>
        <View style={styles.titleBox}>
          <Text style={styles.title}>Pre-Booking</Text>
          <Text style={styles.subtitle}>
            Book now, get it delivered on your chosen date
          </Text>
        </View>
        <TouchableOpacity
          style={styles.viewAll}
          onPress={() => navigation.navigate('PreBooking', {categoryId})}>
          <Text style={styles.viewAllText}>View all</Text>
          <Icon name="chevron-forward" size={14} color="#16a34a" />
        </TouchableOpacity>
      </View>

      <FlatList
        horizontal
        data={items}
        extraData={cartByCode}
        keyExtractor={(item, index) => `${item?.unique_code || item?.id}-${index}`}
        renderItem={renderItem}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.list}
        getItemLayout={(_, index) => ({
          length: CARD_WIDTH + CARD_GAP,
          offset: (CARD_WIDTH + CARD_GAP) * index,
          index,
        })}
        initialNumToRender={4}
        maxToRenderPerBatch={4}
        windowSize={3}
      />
    </View>
  );
};

export default React.memo(PrebookingSection);

const styles = StyleSheet.create({
  wrapper: {
    marginTop: 10,
    marginBottom: 10,
    paddingVertical: 12,
    backgroundColor: '#F7F3FF',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  titleBox: {
    flex: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000',
  },
  subtitle: {
    fontSize: 12,
    color: '#6B6B6B',
    marginTop: 2,
  },
  viewAll: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  viewAllText: {
    color: '#16a34a',
    fontSize: 13,
    fontWeight: '700',
  },
  list: {
    paddingHorizontal: 16,
  },
  card: {
    width: CARD_WIDTH,
    marginRight: CARD_GAP,
  },
});
