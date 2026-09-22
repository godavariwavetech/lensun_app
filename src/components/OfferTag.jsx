import React from 'react';
import {View, Text, StyleSheet} from 'react-native';
import {showOfferTag} from '../utils/utils';

/**
 * Green tag in the top-left corner of a product image.
 *
 * Shown when `offer_tags_indication` is 0 (see showOfferTag) and hidden for
 * any other value. A product with no discount still shows the tag, reading
 * "0%", instead of the tag disappearing. Overlay it inside the image wrapper.
 */
const OfferTag = ({item, style}) => {
  if (!showOfferTag(item)) {
    return null;
  }
  const discount = Number(item?.discount_percentage) || 0;
  return (
    <View pointerEvents="none" style={[styles.tag, style]}>
      <Text style={styles.text}>↓ {discount}%</Text>
    </View>
  );
};

export default React.memo(OfferTag);

const styles = StyleSheet.create({
  tag: {
    position: 'absolute',
    top: 0,
    left: 0,
    zIndex: 2,
    backgroundColor: '#16a34a',
    borderBottomRightRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 3,
  },
  text: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 11,
  },
});
