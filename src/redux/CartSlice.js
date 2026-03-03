import { createSlice, createSelector } from '@reduxjs/toolkit';

const initialState = {
  items: [],
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart: (state, action) => {
        console.log(action.payload,">>>>>>>>>>>>>>ACTION PAYLOADD")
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
      console.log(action.payload,">>>>>>>>>>>>>>ACTION PAYLOADD")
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
  clearCart,
  loadCart,
} = cartSlice.actions;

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