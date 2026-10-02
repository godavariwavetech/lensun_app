import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  StatusBar,
  RefreshControl,
  ActivityIndicator,
  Dimensions,
  ScrollView,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import {useDispatch, useSelector} from 'react-redux';
import {useNavigation} from '@react-navigation/native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import PrebookingCard, {
  usePrebookingAddToCart,
} from '../components/PrebookingCard';
import {sortPrebookingItems} from '../components/PrebookingSection';
import FloatingCart from '../components/FloatingCart';
import {selectCartItems} from '../redux/CartSlice';
import {fetchPrebookingItems, isPrebookingSoldOut} from '../redux/prebookingSlice';

const {width: SCREEN_WIDTH} = Dimensions.get('window');
const GREEN = '#16a34a';
const H_PADDING = 16;
const GAP = 12;
const CARD_WIDTH = Math.floor((SCREEN_WIDTH - H_PADDING * 2 - GAP) / 2);

const PreBooking = ({route}) => {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const dispatch = useDispatch();

  const items = useSelector(state => state?.prebooking?.items) || [];
  const loading = useSelector(state => state?.prebooking?.loading);
  const categories = useSelector(state => state?.category?.categories) || [];
  const cartItems = useSelector(selectCartItems);
  const addPrebookingItem = usePrebookingAddToCart();

  const [categoryId, setCategoryId] = useState(route?.params?.categoryId ?? null);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    dispatch(fetchPrebookingItems());
  }, [dispatch]);

  const onRefresh = async () => {
    setRefreshing(true);
    await dispatch(fetchPrebookingItems());
    setRefreshing(false);
  };

  const filteredItems = useMemo(
    () =>
      sortPrebookingItems(
        items.filter(item => !categoryId || item?.category_id == categoryId),
      ),
    [items, categoryId],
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

  const chips = [{id: null, category_name: 'All'}, ...categories];

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      {/* The navigator applies the status-bar inset, so this is plain spacing */}
      <View style={[styles.header, {paddingTop: insets.top}]}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backBtn}
          hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
          <Icon name="arrow-back" size={22} color="#111" />
        </TouchableOpacity>
        <View style={styles.headerTitleBox}>
          <Text style={styles.headerTitle}>Pre-Booking</Text>
          <Text style={styles.headerSubtitle}>
            Book now, choose your delivery date at checkout
          </Text>
        </View>
        <View style={styles.backBtn} />
      </View>

      <View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}>
          {chips.map(chip => {
            const active = categoryId == chip.id;
            return (
              <TouchableOpacity
                key={String(chip.id)}
                onPress={() => setCategoryId(chip.id)}
                style={[styles.chip, active && styles.chipActive]}>
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {chip.category_name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {loading && items.length === 0 ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={GREEN} />
        </View>
      ) : (
        <FlatList
          data={filteredItems}
          extraData={cartByCode}
          keyExtractor={(item, index) => `${item?.unique_code || item?.id}-${index}`}
          renderItem={renderItem}
          numColumns={2}
          columnWrapperStyle={styles.column}
          contentContainerStyle={
            filteredItems.length ? styles.list : styles.emptyList
          }
          showsVerticalScrollIndicator={false}
          initialNumToRender={6}
          maxToRenderPerBatch={6}
          windowSize={5}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[GREEN]}
              tintColor={GREEN}
            />
          }
          ListEmptyComponent={
            <View style={styles.center}>
              <Icon name="calendar-outline" size={64} color="#ccc" />
              <Text style={styles.emptyTitle}>No pre-booking items</Text>
              <Text style={styles.emptySubText}>
                There are no items available for pre-booking in this category
                right now.
              </Text>
            </View>
          }
        />
      )}

      <FloatingCart />
    </View>
  );
};

export default PreBooking;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F7F7',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingBottom: 10,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  backBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitleBox: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111',
  },
  headerSubtitle: {
    fontSize: 11,
    color: '#777',
    marginTop: 1,
  },
  chipsRow: {
    paddingHorizontal: H_PADDING,
    paddingVertical: 10,
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E3E3E3',
  },
  chipActive: {
    backgroundColor: GREEN,
    borderColor: GREEN,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#444',
  },
  chipTextActive: {
    color: '#fff',
  },
  list: {
    paddingHorizontal: H_PADDING,
    paddingBottom: 90,
  },
  emptyList: {
    flexGrow: 1,
  },
  column: {
    justifyContent: 'space-between',
    marginBottom: GAP,
  },
  card: {
    width: CARD_WIDTH,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#333',
    marginTop: 12,
  },
  emptySubText: {
    fontSize: 13,
    color: '#888',
    textAlign: 'center',
    marginTop: 6,
  },
});
