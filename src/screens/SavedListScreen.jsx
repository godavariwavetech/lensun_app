import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useDispatch, useSelector } from 'react-redux';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {
  getSavedCart,
  removeCartItem,
  removeTotalCartItems,
} from '../redux/cartSaveSlice';
import useAddToCart from '../hooks/useAddToCart';
import SkeletonLoader from '../components/SkeletonLoader';
import OptimizedImage from '../components/OptimizedImage';
import { clearCart } from '../redux/CartSlice';
import {AppAlert} from '../components/AppAlert';

const SavedListScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const insets = useSafeAreaInsets();
  const { handleAddToCart } = useAddToCart();

  const { savedCartData, fetchLoading } = useSelector(state => state.cartSave);

  const cartItems = useSelector(state => state.cart?.cartItems || []);

  const customer = useSelector(state => state.Auth?.customer);
  const customerId = customer?.id || customer?.customer_id;

  useEffect(() => {
    if (customerId) {
      dispatch(getSavedCart({ customer_id: customerId }));
    }
  }, [customerId, dispatch]);

  const SavedCart = savedCartData;
  const isEmpty = !SavedCart?.data || SavedCart?.data.length === 0;

  // ---------------- ADD TO CART ----------------
  const HandleCart = (items, orderId) => {
    if (!items || items.length === 0) return;

    items.forEach(product => {
      const payload = {
        id: product.item_id,
        unique_code: product.unique_code || String(product.item_id),
        variant_id: product.variant_id ?? product.item_id,
        name: product.item_name,
        item_name: product.item_name,
        price: product.selling_price ?? product.item_price,
        selling_price: product.selling_price ?? product.item_price,
        actual_price: product.actual_price ?? product.actualitem_price,
        image: product.item_image,
        item_image: product.item_image,
        quantity: product.sub_item_count ?? 1,
        variant: product.item_size,
        category_id: product.category_id,
        sub_category_id: product.sub_category_id,
        shop_id: product.shop_id,
        filter_two: product.filter_two,
      };
      handleAddToCart(payload);
    });

    if (orderId != null) {
      dispatch(removeTotalCartItems({ order_id: orderId }))
        .unwrap()
        .then(() => {
          dispatch(getSavedCart({ customer_id: customerId }));
        });
    }

    navigation.navigate('CartScreen');
  };

  // ---------------- PRODUCT CARD ----------------
  const renderProduct = item => (
    <View style={styles.productCard}>
      <View style={{ flex: 1 }}>
        <Text numberOfLines={2} style={styles.productTitle}>
          {item.item_name}
        </Text>

        <View style={styles.weightRow}>
          <Image
            source={
              item.filter_two == 1
                ? require('../assets/nv.png')
                : require('../assets/veg.png')
            }
            style={styles.weightDot}
          />
          <Text style={styles.weightText}>
            {item.item_size || item?.variants?.[0]?.quantity}
          </Text>
        </View>

        <View style={styles.priceRow}>
          <Text style={styles.price}>₹{item.item_price}</Text>
          <Text style={styles.oldPrice}>₹{item.actualitem_price}</Text>
        </View>
      </View>

      <View style={styles.imageWrapper}>
        <OptimizedImage
          uri={item.item_image}
          style={styles.productImage}
        />

        <TouchableOpacity
          onPress={async () => {
            await dispatch(removeCartItem({ id: item.id }))
              .unwrap()
              .then(() => {
                dispatch(getSavedCart({ customer_id: customerId }));
              });
          }}
          style={styles.deleteIcon}
        >
          <Icon name="trash-2" size={16} color="red" />
        </TouchableOpacity>
      </View>
    </View>
  );

  // ---------------- LIST CARD ----------------
  const renderList = ({ item }) => (
    <View style={styles.listCard}>
      <View style={styles.listHeader}>
        <Text style={styles.itemsText}>
          Items {item.items?.length || 0}
        </Text>

        <TouchableOpacity
          onPress={() => {
            dispatch(removeTotalCartItems({ order_id: item.order_id }))
              .unwrap()
              .then(() => {
                dispatch(getSavedCart({ customer_id: customerId }));
              });
          }}
        >
          <Text style={styles.removeList}>Remove List</Text>
        </TouchableOpacity>
      </View>

      {item.items?.map(product => (
        <View key={product.id}>{renderProduct(product)}</View>
      ))}

      <TouchableOpacity
        onPress={() => {
          if (
            cartItems.length === 0 ||
            cartItems[0].prebookingstatus === item?.prebookingstatus
          ) {
            HandleCart(item.items, item.order_id);
          } else {
            AppAlert.alert(
              'Replace Cart Items?',
              'Pre-booking items and regular items have to be ordered separately. Adding this saved list will remove the items currently in your cart.',
              [
                { text: 'Keep Cart', style: 'cancel' },
                {
                  text: 'Clear & Add',
                  onPress: () => {
                    dispatch(clearCart());
                    HandleCart(item.items, item.order_id);
                  },
                },
              ],
            );
          }
        }}
        style={styles.addButton}
      >
        <Text style={styles.addButtonText}>Add to cart</Text>
      </TouchableOpacity>
    </View>
  );

  // ---------------- MAIN ----------------
  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <View style={[styles.header, {paddingTop: insets.top}]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-left" size={22} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Saved List</Text>
      </View>

      {fetchLoading && isEmpty ? (
        <SkeletonLoader type="savedList" count={2} />
      ) : isEmpty ? (
        <View style={styles.emptyContainer}>
          <Icon name="shopping-cart" size={70} color="#ccc" />
          <Text style={styles.emptyTitle}>No Saved Products</Text>
          <Text style={styles.emptySubText}>
            You haven't saved any products yet.
          </Text>

          <TouchableOpacity
            style={styles.shopButton}
            onPress={() => navigation.navigate('BottomTabs')}
          >
            <Text style={styles.shopButtonText}>Start Shopping</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={SavedCart?.data}
          keyExtractor={(item, index) =>
            item.id?.toString() || index.toString()
          }
          renderItem={renderList}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 20 }}
          initialNumToRender={5}
          maxToRenderPerBatch={5}
          updateCellsBatchingPeriod={40}
          windowSize={7}
        />
      )}
    </View>
  );
};

export default SavedListScreen;

// ---------------- STYLES ----------------

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f4f4f4' },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff',
  },

  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginLeft: 12,
  },

  listCard: {
    backgroundColor: '#fff',
    margin: 12,
    borderRadius: 14,
    padding: 14,
    elevation: 3,
  },

  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },

  itemsText: { fontSize: 16, fontWeight: '600' },

  removeList: { color: 'red', fontWeight: '500' },

  productCard: {
    flexDirection: 'row',
    backgroundColor: '#fafafa',
    borderRadius: 12,
    padding: 10,
    marginBottom: 12,
  },

  productTitle: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 6,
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
    marginLeft: 8,
  },

  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
  },

  price: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'green',
  },

  oldPrice: {
    marginLeft: 8,
    textDecorationLine: 'line-through',
    color: '#888',
  },

  imageWrapper: {
    width: 90,
    height: 90,
    marginLeft: 10,
  },

  productImage: {
    width: '100%',
    height: '100%',
    borderRadius: 12,
  },

  deleteIcon: {
    position: 'absolute',
    top: 6,
    right: 6,
    backgroundColor: '#fff',
    padding: 4,
    borderRadius: 20,
    elevation: 2,
  },

  addButton: {
    backgroundColor: 'green',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 10,
  },

  addButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },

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
    backgroundColor: 'green',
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