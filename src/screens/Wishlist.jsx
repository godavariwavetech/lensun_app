import React, { useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useDispatch, useSelector } from 'react-redux';
import {
  deleteWishlistItem,
  fetchWishlist,
} from '../redux/wishlistSlice';
import { useNavigation } from '@react-navigation/native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import SkeletonLoader from '../components/SkeletonLoader';
import OptimizedImage from '../components/OptimizedImage';
import {SoldOutBadge} from '../components/SoldOutBadge';
import {fetchSpecialTagItems} from '../redux/specialTagsSlice';
import OfferTag from '../components/OfferTag';
import useProductStatus from '../hooks/useProductStatus';
import {capitalizeFirstLetter} from '../utils/text';

const GREEN = '#138A36';

const Wishlist = () => {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const dispatch = useDispatch();

  const customer = useSelector(state => state.Auth?.customer);
  const customerId =
    customer?.id || customer?.customer_id;

  const wishlistItems = useSelector(state => state?.wishlist?.wishlistItems);
  const wishlistLoading = useSelector(state => state?.wishlist?.fetchLoading);

  useEffect(() => {
    if (customerId) {
      dispatch(fetchWishlist({ customer_id: customerId }));
    }
  }, [customerId]);

  // Wishlist rows may not carry sold_out / active_status, so the shared hook
  // resolves both from the feeds that do (matched by product id).
  const {isSoldOut, isUnavailable} = useProductStatus();

  useEffect(() => {
    // Freshness-guarded: makes sure the feed is loaded when opened without Home
    dispatch(fetchSpecialTagItems());
  }, [dispatch]);

  // Products turned off in the dashboard are hidden, not just disabled.
  const visibleItems = useMemo(
    () => (wishlistItems || []).filter(item => !isUnavailable(item)),
    [wishlistItems, isUnavailable],
  );

  const isEmpty = visibleItems.length === 0;

  // ------------------ PRODUCT CARD ------------------
  const renderItem = ({ item }) => {
    const soldOut = isSoldOut(item);
    return (
    <TouchableOpacity
      onPress={() =>
        navigation.navigate('productDetails', {
          UniqueCode: item.unique_code,
          itemId: item.id,
          categoryId: item.category_id,
          subCategoryId: item.sub_category_id,
          soldOut,
        })
      }
      style={styles.card}
    >
      <View style={styles.imageWrapper}>
        <OptimizedImage
          uri={item.item_image}
          style={styles.image}
        />

        <OfferTag item={item} />

        {soldOut && <SoldOutBadge />}

        {/* Remove Wishlist */}
        <TouchableOpacity
          onPress={() => {
            const WishPayload = {
              item_id: item?.id,
              customer_id: customerId,
            };

            dispatch(deleteWishlistItem(WishPayload))
              .unwrap()
              .then(() => {
                dispatch(
                  fetchWishlist({
                    customer_id: customerId,
                  })
                );
              });
          }}
          style={styles.heartBtn}
        >
          <Icon
            name="heart"
            size={18}
            color="#fa0c0c"
          />
        </TouchableOpacity>
      </View>

      <View style={{ paddingHorizontal: 4 }}>
        <View style={styles.weightRow}>
          <View style={styles.vegDot} />
          <View style={styles.weightBadge}>
            <Text style={styles.weightText}>
              {item.quantity}
            </Text>
          </View>
        </View>

        <Text
          style={styles.title}
          numberOfLines={2}
        >
          {capitalizeFirstLetter(item.item_name)}
        </Text>

        <View style={styles.ratingRow}>
          {[1, 2, 3, 4, 5].map(star => (
            <Icon
              key={star}
              name="star"
              size={14}
              color="#FFB400"
            />
          ))}
          <Text style={styles.reviewText}>
            ({item.product_rating})
          </Text>
        </View>

        <View style={styles.priceRow}>
          <Text style={styles.price}>
            ₹{item.selling_price}
          </Text>
          <Text style={styles.mrp}>
            ₹{item.actual_price}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
    );
  };

  // ------------------ MAIN RETURN ------------------

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor="#fff"
      />

      {/* HEADER */}
      <View style={[styles.header, {paddingTop: insets.top}]}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
        >
          <Icon
            name="arrow-back"
            size={22}
            color="#000"
          />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>
          Wishlist
        </Text>

        <View style={{ width: 22 }} />
      </View>

      {/* EMPTY STATE */}
      {wishlistLoading && isEmpty ? (
        <SkeletonLoader type="wishlistGrid" count={6} />
      ) : isEmpty ? (
        <View style={styles.emptyContainer}>
          <Icon
            name="heart-outline"
            size={80}
            color="#ccc"
          />
          <Text style={styles.emptyTitle}>
            Your Wishlist is Empty
          </Text>
          <Text style={styles.emptySubText}>
            Save items you like to view them here.
          </Text>

          <TouchableOpacity
            style={styles.shopButton}
            onPress={() =>
              navigation.navigate('BottomTabs')
            }
          >
            <Text style={styles.shopButtonText}>
              Start Shopping
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={visibleItems}
          renderItem={renderItem}
          keyExtractor={(item, index) =>
            index.toString()
          }
          numColumns={2}
          columnWrapperStyle={{
            justifyContent: 'space-between',
            paddingHorizontal: 16,
          }}
          contentContainerStyle={{
            paddingTop: 10,
            paddingBottom: 20,
          }}
          showsVerticalScrollIndicator={false}
          initialNumToRender={6}
          maxToRenderPerBatch={8}
          updateCellsBatchingPeriod={40}
          windowSize={7}
        />
      )}
    </View>
  );
};

export default Wishlist;

// ------------------ STYLES ------------------

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderColor: '#eee',
  },

  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
  },

  card: {
    width: '48%',
    marginBottom: 20,
  },

  imageWrapper: {
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: '#fff',
  },

  image: {
    width: '100%',
    height: 180,
    borderRadius: 18,
  },

  heartBtn: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: '#fff',
    width: 34,
    height: 34,
    borderRadius: 17,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
  },

  weightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },

  vegDot: {
    width: 16,
    height: 16,
    borderWidth: 2,
    borderColor: GREEN,
    borderRadius: 4,
    marginRight: 6,
  },

  weightBadge: {
    backgroundColor: '#E5E5E5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },

  weightText: {
    fontSize: 12,
    fontWeight: '600',
  },

  title: {
    marginTop: 6,
    fontSize: 15,
    fontWeight: '600',
    color: '#222',
  },

  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },

  reviewText: {
    marginLeft: 6,
    fontSize: 12,
    color: '#555',
  },

  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
  },

  price: {
    fontSize: 18,
    fontWeight: '700',
    marginRight: 8,
  },

  mrp: {
    fontSize: 13,
    color: '#777',
    textDecorationLine: 'line-through',
  },

  // -------- EMPTY UI --------

  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 30,
  },

  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginTop: 15,
    color: '#333',
  },

  emptySubText: {
    fontSize: 14,
    color: '#888',
    marginTop: 6,
    textAlign: 'center',
  },

  shopButton: {
    marginTop: 20,
    backgroundColor: GREEN,
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 10,
  },

  shopButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
});
