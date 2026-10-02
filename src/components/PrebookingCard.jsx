import React, {useCallback} from 'react';
import {View, Text, Image, StyleSheet, TouchableOpacity} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import {useDispatch} from 'react-redux';
import Toast from 'react-native-toast-message';
import OptimizedImage from './OptimizedImage';
import {decrementQuantity, incrementQuantity} from '../redux/CartSlice';
import {isPrebookingSoldOut} from '../redux/prebookingSlice';
import useAddToCart from '../hooks/useAddToCart';
import useRemoveFromCart from '../hooks/useRemoveFromCart';

const GREEN = '#16a34a';

const renderStars = rating => {
  const value = Number(rating || 0);
  const full = Math.floor(value);
  const half = value - full >= 0.5;
  return [0, 1, 2, 3, 4].map(i => (
    <Icon
      key={i}
      name={i < full ? 'star' : i === full && half ? 'star-half' : 'star-outline'}
      size={11}
      color="#FFC107"
    />
  ));
};

/**
 * Hook shared by the Home row and the full Pre-Booking screen: adds a
 * pre-booking item to the cart, tagged with is_prebooking so the cart can
 * offer Instant / Pre-book delivery. Sold-out items are refused.
 */
export const usePrebookingAddToCart = () => {
  const {handleAddToCart} = useAddToCart();

  return useCallback(
    item => {
      if (isPrebookingSoldOut(item)) {
        Toast.show({
          type: 'error',
          text1: 'Sold Out',
          text2: `${item?.item_name} is currently not available`,
          position: 'bottom',
          visibilityTime: 2000,
        });
        return;
      }
      handleAddToCart({
        ...item,
        id: item.id,
        name: item.item_name,
        image: item.item_image,
        price: item.selling_price,
        is_prebooking: true,
      });
    },
    [handleAddToCart],
  );
};

const PrebookingCard = ({
  item,
  cartItem,
  onAdd,
  onOpen,
  style,
  showBadge = true,
}) => {
  const dispatch = useDispatch();
  const {handleDecrementQuantity} = useRemoveFromCart();
  const soldOut = isPrebookingSoldOut(item);
  const sellingPrice = Number(item?.selling_price || 0);
  const actualPrice = Number(item?.actual_price || 0);
  const discount = Number(item?.discount_percentage || 0);

  return (
    <TouchableOpacity
      activeOpacity={soldOut ? 1 : 0.9}
      disabled={soldOut || !onOpen}
      onPress={() => onOpen?.(item)}
      style={[styles.card, style]}>
      <View style={styles.imageBox}>
        <OptimizedImage
          uri={item?.item_image}
          style={[styles.image, soldOut && styles.soldOutFade]}
          resizeMode="cover"
        />

        {discount > 0 && (
          <Text style={styles.imageOfferText}>{discount}% OFF</Text>
        )}

        {showBadge && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>Pre Booking</Text>
          </View>
        )}

        {soldOut && (
          <View style={styles.soldOutOverlay}>
            <Text style={styles.soldOutText}>SOLD OUT</Text>
          </View>
        )}
      </View>

      <View style={[styles.body, soldOut && styles.soldOutFade]}>
        <Text style={styles.name} numberOfLines={2}>
          {item?.item_name}
        </Text>
        <View style={styles.metaRow}>
          <Image
            source={
              item?.filter_two == 1
                ? require('../assets/nv.png')
                : require('../assets/veg.png')
            }
            style={styles.vegDot}
          />
          {!!item?.quantity && (
            <Text style={styles.quantity} numberOfLines={1}>
              {item.quantity}
            </Text>
          )}
        </View>

        <View style={styles.ratingRow}>
          {renderStars(item?.product_rating)}
          <Text style={styles.ratingValue}>
            ({Number(item?.product_rating || 0).toFixed(1)})
          </Text>
        </View>
        <View style={styles.footer}>
          <View style={styles.priceBox}>
            <Text style={styles.price}>₹{sellingPrice}</Text>
            {actualPrice > sellingPrice && (
              <Text style={styles.mrp}>₹{actualPrice}</Text>
            )}
          </View>

          {soldOut ? (
            <View style={[styles.addBtn, styles.addBtnDisabled]}>
              <Text style={[styles.addText, styles.addTextDisabled]}>Add</Text>
            </View>
          ) : cartItem ? (
            <View style={styles.stepper}>
              <TouchableOpacity
                style={styles.stepperBtn}
                onPress={() => handleDecrementQuantity(cartItem)}>
                <Text style={styles.stepperText}>−</Text>
              </TouchableOpacity>
              <Text style={styles.stepperQty}>{cartItem.quantity}</Text>
              <TouchableOpacity
                style={styles.stepperBtn}
                onPress={() => dispatch(incrementQuantity(cartItem))}>
                <Text style={styles.stepperText}>+</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity style={styles.addBtn} onPress={() => onAdd(item)}>
              <Text style={styles.addText}>Add</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
};

export default React.memo(PrebookingCard);

const styles = StyleSheet.create({
  card: {
    width: 150,
    backgroundColor: '#fff',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#EFEFEF',
    overflow: 'hidden',
  },
  imageBox: {
    width: '100%',
    aspectRatio: 1.15,
    backgroundColor: '#F6F6F6',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  badge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    zIndex: 2,
    backgroundColor: '#B91C1C',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderTopLeftRadius: 8,
  },
  badgeText: {
    color: '#fff',
    fontSize: 12,
  },
  soldOutOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255,255,255,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  soldOutText: {
    backgroundColor: '#4B4B4B',
    color: '#fff',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    overflow: 'hidden',
  },
  soldOutFade: {
    opacity: 0.45,
  },
  body: {
    padding: 10,
  },
  name: {
    fontSize: 13,
    fontWeight: '600',
    color: '#222',
    minHeight: 20,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  vegDot: {
    width: 16,
    height: 16,
    marginRight: 6,
  },
  quantity: {
    flex: 1,
    fontSize: 11,
    color: '#888',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 3,
  },
  ratingValue: {
    fontSize: 10,
    marginLeft: 3,
    color: '#666',
  },
  imageOfferText: {
    position: 'absolute',
    top: 0,
    right: 0,
    zIndex: 2,
    backgroundColor: '#16a34a',
    borderBottomLeftRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 3,
    overflow: 'hidden',
    fontSize: 11,
    fontWeight: '700',
    color: '#fff',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  priceBox: {
    flexShrink: 1,
  },
  price: {
    fontSize: 14,
    fontWeight: '800',
    color: '#111',
  },
  mrp: {
    fontSize: 11,
    color: '#999',
    textDecorationLine: 'line-through',
  },
  addBtn: {
    borderWidth: 1.5,
    borderColor: GREEN,
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 5,
    backgroundColor: '#fff',
  },
  addBtnDisabled: {
    borderColor: '#CFCFCF',
    backgroundColor: '#F2F2F2',
  },
  addText: {
    color: GREEN,
    fontSize: 13,
    fontWeight: '700',
  },
  addTextDisabled: {
    color: '#A0A0A0',
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: GREEN,
    borderRadius: 8,
  },
  stepperBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  stepperText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
  },
  stepperQty: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '700',
    minWidth: 14,
    textAlign: 'center',
  },
});
