import {useCallback, useMemo} from 'react';
import {useDispatch, useSelector} from 'react-redux';
import {addToCart, clearCart, isPrebookingCartItem} from '../redux/CartSlice';
import Toast from 'react-native-toast-message';
import {selectCartItems} from '../redux/CartSlice';
import {AppAlert} from '../components/AppAlert';
import {isProductDisabled, isSoldOutProduct} from '../utils/utils';
import {selectDisabledProductIds} from '../redux/specialTagsSlice';

const useAddToCart = () => {
  const dispatch = useDispatch();
  const cartItems = useSelector(selectCartItems);
  const prebookingItems = useSelector(state => state?.prebooking?.items);
  const disabledProductIds = useSelector(selectDisabledProductIds);

  // Whether a product is a pre-booking product is decided by its presence in
  // the pre-booking catalogue, not by which screen added it. Matching is by id:
  // some unique_codes cover several variants where only one is pre-bookable.
  const prebookingIds = useMemo(
    () => new Set((prebookingItems || []).map(item => String(item?.id))),
    [prebookingItems],
  );

  const handleAddToCart = useCallback(
    product => {
      // Normalize product data for all categories (grocery, meat, fish, vegetable)
      const price = Number(product.price) || Number(product.selling_price) || 0;
      const productId = product.id 
      const productName = product.name || product.item_name || 'Product';
      const productImage = product.image || product.item_image || null;

      if (!productId || price === 0) {
        Toast.show({
          type: 'error',
          text1: 'Cannot Add Product',
          text2: `${productName} cannot be added - it has no valid price`,
          position: 'bottom',
          visibilityTime: 2000,
        });
        return;
      }

      // Withdrawn from the dashboard (active_status: 1). Not a stock problem,
      // so it must not read as "Sold Out" - the product is gone for good.
      // Most add paths (details page, search, reorder) carry no active_status
      // on the product itself, so also check the ids the dashboard turned off.
      const turnedOff =
        isProductDisabled(product) ||
        [product.id, product.product_id, product.variant_id].some(
          id => id != null && disabledProductIds.includes(String(id)),
        );
      if (turnedOff) {
        Toast.show({
          type: 'error',
          text1: 'Unavailable',
          text2: `${productName} is no longer available`,
          position: 'bottom',
          visibilityTime: 2000,
        });
        return;
      }

      // Out of stock (sold_out: 0 in this API) - expected back later.
      if (isSoldOutProduct(product)) {
        Toast.show({
          type: 'error',
          text1: 'Sold Out',
          text2: `${productName} is currently not available`,
          position: 'bottom',
          visibilityTime: 2000,
        });
        return;
      }

      // Extract variant/weight information
      // Priority: product.variant > product.weight > product.quantity (if string) > variants[0].quantity > null
      let variantValue = product.variant;
      if (!variantValue) {
        variantValue = product.weight || 
                       (typeof product.quantity === 'string' ? product.quantity : null) ||
                       product?.variants?.[0]?.quantity ||
                       null;
      }

      // Pre-booking products reach the cart from the Pre-Booking row, but also
      // from special-tag rows, search and product details. Only the first used
      // to set is_prebooking, so the same product added from anywhere else
      // behaved like a regular item - no Pre-Book / Instant choice in the cart.
      const isPrebookingProduct =
        product.is_prebooking === true || prebookingIds.has(String(productId));

      // Prepare normalized product for cart
      const normalizedProduct = {
        ...product,
        is_prebooking: isPrebookingProduct,
        id: productId,
        name: productName,
        image: productImage,
        price: price,
        selling_price: product.selling_price || price,
        actual_price: product.actual_price || product.mrp || price,
        quantity: typeof product.quantity === 'string' ? 1 : (product.quantity || 1),
        variant: variantValue,
        category_id: product.category_id || null,
        sub_category_id: product.sub_category_id || null,
      };

      // Pre-booking and regular items can't share a cart
      const productIsPrebooking = isPrebookingCartItem(normalizedProduct);
      const mixesCartTypes =
        cartItems.length > 0 &&
        cartItems.some(item => isPrebookingCartItem(item) !== productIsPrebooking);
      if (mixesCartTypes) {
        AppAlert.alert(
          'Replace Cart Items?',
          productIsPrebooking
            ? 'Pre-booking items have to be ordered separately from regular items. Adding this item will remove the items currently in your cart.'
            : 'Your cart has pre-booking items, which have to be ordered separately. Adding this item will remove them from your cart.',
          [
            {text: 'Keep Cart', style: 'cancel'},
            {
              text: 'Clear & Add',
              onPress: () => {
                dispatch(clearCart());
                dispatch(addToCart(normalizedProduct));
                Toast.show({
                  type: 'success',
                  text1: 'Added to Cart',
                  text2: `${productName} added successfully`,
                  position: 'bottom',
                  visibilityTime: 2000,
                });
              },
            },
          ],
        );
        return;
      }

      // Check if product already exists in cart
      const existingItem = cartItems.find(item => item.id === normalizedProduct.id);

      if (existingItem) {
        // Item already in cart, increment quantity
        dispatch(addToCart(normalizedProduct));
        Toast.show({
          type: 'success',
          text1: 'Added to Cart',
          text2: `${productName} quantity updated`,
          position: 'bottom',
          visibilityTime: 2000,
        });
      } else {
        // New item added to cart
        dispatch(addToCart(normalizedProduct));
        Toast.show({
          type: 'success',
          text1: 'Added to Cart',
          text2: `${productName} added successfully`,
          position: 'bottom',
          visibilityTime: 2000,
        });
      }
    },
    [cartItems, dispatch, prebookingIds, disabledProductIds],
  );

  return {handleAddToCart};
};

export default useAddToCart;
