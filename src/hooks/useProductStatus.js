import {useCallback, useMemo} from 'react';
import {useSelector} from 'react-redux';
import {
  selectDisabledProductCodes,
  selectDisabledProductIds,
} from '../redux/specialTagsSlice';
import {isProductDisabled, isSoldOutProduct} from '../utils/utils';

/**
 * One place that answers "is this product turned off / sold out?" for screens
 * whose rows don't carry the flags themselves (wishlist, cart lines, search).
 *
 * getitemdetails, search_allitems and the cart snapshot carry no reliable
 * active_status / sold_out, so the answer comes from the special-offer feed -
 * the only one that returns sold-out and turned-off products - plus the other
 * product lists already in the store.
 *
 *   turned off  -> active_status 1   (withdrawn from the dashboard)
 *   sold out    -> sold_out 0        (out of stock, expected back)
 *
 * They are different states and are reported separately. Matching is by id
 * when the row has one; search rows only have a unique_code, which is shared
 * between variants, so a code only counts when EVERY row using it agrees.
 */
const useProductStatus = () => {
  const specialTagsData = useSelector(
    state => state?.specialTags?.specialTagsData,
  );
  const prebookingItems = useSelector(state => state?.prebooking?.items);
  const listedProducts = useSelector(state => state?.products?.products);
  const disabledIds = useSelector(selectDisabledProductIds);
  const disabledCodes = useSelector(selectDisabledProductCodes);

  const {soldOutIds, soldOutCodes} = useMemo(() => {
    const ids = new Set();
    const soldCodes = new Set();
    const inStockCodes = new Set();
    [
      ...Object.values(specialTagsData || {}).flat(),
      ...(prebookingItems || []),
      ...(listedProducts || []),
    ].forEach(product => {
      const code = String(product?.unique_code);
      if (isSoldOutProduct(product)) {
        ids.add(String(product.id));
        soldCodes.add(code);
      } else {
        inStockCodes.add(code);
      }
    });
    inStockCodes.forEach(code => soldCodes.delete(code));
    return {soldOutIds: ids, soldOutCodes: soldCodes};
  }, [specialTagsData, prebookingItems, listedProducts]);

  const isSoldOut = useCallback(
    item => {
      if (isSoldOutProduct(item)) {
        return true;
      }
      return item?.id != null
        ? soldOutIds.has(String(item.id))
        : soldOutCodes.has(String(item?.unique_code));
    },
    [soldOutIds, soldOutCodes],
  );

  const isUnavailable = useCallback(
    item => {
      if (isProductDisabled(item)) {
        return true;
      }
      return item?.id != null
        ? disabledIds.includes(String(item.id))
        : disabledCodes.includes(String(item?.unique_code));
    },
    [disabledIds, disabledCodes],
  );

  return {isSoldOut, isUnavailable};
};

export default useProductStatus;
