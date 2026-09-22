import { createSlice, createSelector } from '@reduxjs/toolkit';

const initialState = {
  items: [],
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart: (state, action) => {
      const product = action.payload;

      const price =
        Number(product.price) ||
        Number(product.selling_price) ||
        0;

      if (!product.unique_code || !product.id) {
        console.warn('Invalid product data:', product);
        return;
      }

      // 🔥 IMPORTANT: Check by unique_code + variant_id
      const existingItem = state.items.find(
        i =>
          i.unique_code === product.unique_code &&
          i.id === product.id
      );

      if (existingItem) {
        existingItem.quantity += 1;
        existingItem.totalPrice =
          existingItem.price * existingItem.quantity;
      } else {
        const newItem = {
          ...product,
          quantity: 1,
          // unique_code: product.unique_code,
          // product_id: product.id,
          // variant_id: product.variant_id,

          // name: product.item_name,
          // image: product.image,
          // price: price,
          // actual_price: Number(product.actual_price) || price,

          // quantity: 1,
          totalPrice: price,

          // variant_label: product.variant, // 1kg / 5kg
          // category_id: product.category_id || null,
          // sub_category_id: product.sub_category_id || null,
        };

        state.items.push(newItem);
      }
    },

    incrementQuantity: (state, action) => {
      const { unique_code, id } = action.payload;


      const item = state.items.find(
        i =>
          i.unique_code === unique_code &&
          i.id === id
      );

      if (item) {
        item.quantity += 1;
        item.totalPrice = item.price * item.quantity;
      }
    },

    decrementQuantity: (state, action) => {
      const { unique_code, id } = action.payload;

      const item = state.items.find(
        i =>
          i.unique_code === unique_code &&
          i.id === id
      );

      if (item) {
        if (item.quantity > 1) {
          item.quantity -= 1;
          item.totalPrice = item.price * item.quantity;
        } else {
          state.items = state.items.filter(
            i =>
              !(
                i.unique_code === unique_code &&
                i.id === id
              )
          );
        }
      }
    },

    removeFromCart: (state, action) => {
      const { unique_code, variant_id } = action.payload;

      state.items = state.items.filter(
        i =>
          !(
            i.unique_code === unique_code &&
            i.variant_id === variant_id
          )
      );
    },

    // Removes every cart line for the given products (all variants), e.g. when
    // they go sold out. Payload: array of unique_code values.
    removeCartItemsByUniqueCode: (state, action) => {
      const codes = new Set(action.payload || []);
      state.items = state.items.filter(i => !codes.has(i.unique_code));
    },

    // Replaces the whole cart with a reconciled list (see syncCartWithCatalogue
    // in cartSync.js). Quantities are preserved by the caller.
    setCartItems: (state, action) => {
      state.items = Array.isArray(action.payload) ? action.payload : [];
    },

    clearCart: state => {
      state.items = [];
    },

    loadCart: (state, action) => {
      if (action.payload && Array.isArray(action.payload.items)) {
        state.items = action.payload.items;
      }
    },
  },
});

export const {
  addToCart,
  incrementQuantity,
  decrementQuantity,
  removeFromCart,
  removeCartItemsByUniqueCode,
  setCartItems,
  clearCart,
  loadCart,
} = cartSlice.actions;

// Pre-booking items (from getprebookingitems) are tagged with is_prebooking
// when added to the cart; they can't be mixed with regular items.
export const isPrebookingCartItem = item => item?.is_prebooking === true;

// Whether the cart should offer a Pre-Book / Instant choice for this item.
//
// prebookingstatus is inverted, like sold_out and active_status elsewhere in
// this API: 0 = pre-bookable, 1 = not. Verified against live data - every one
// of the 186 tagged products with prebookingstatus 0 appears in the
// getprebookingitems catalogue, and all 76 with prebookingstatus 1 do not
// (the same holds for the bulk list: 180/180).
//
// Note this is deliberately wider than isPrebookingCartItem, which governs the
// "pre-booking and regular items can't share a cart" rule.
export const isPrebookableCartItem = item =>
  isPrebookingCartItem(item) || Number(item?.prebookingstatus) === 0;

export const selectCartItems = state => state.cart.items;

export const selectCartTotalItems = createSelector(
  [selectCartItems],
  items => items.reduce((total, item) => total + item.quantity, 0)
);

export const selectCartTotalAmount = createSelector(
  [selectCartItems],
  items => items.reduce((total, item) => total + item.totalPrice, 0)
);

export default cartSlice.reducer;