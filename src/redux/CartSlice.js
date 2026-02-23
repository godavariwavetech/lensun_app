import {createSlice} from '@reduxjs/toolkit';
import {createSelector} from '@reduxjs/toolkit';

const initialState = {
  items: [], // [{id, name, image, price, quantity, totalPrice}]
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart: (state, action) => {
      const product = action.payload;
      // Ensure required fields - accept both price and selling_price
      const price = Number(product.price) || Number(product.selling_price) || 0;
      if (!product.id || price === 0) {
        console.warn('Invalid product data:', product);
        return;
      }

      const existingItem = state.items.find(i => i.id === product.id);

      if (existingItem) {
        // Product already exists, increment quantity
        existingItem.quantity += 1;
        existingItem.totalPrice = existingItem.price * existingItem.quantity;
      } else {
        // Add new product to cart
        const newItem = {
          id: product.id,
          name: product.name || product.item_name || 'Unknown Product',
          image: product.image || product.item_image || null,
          price: price,
          quantity: typeof product.quantity === 'string' ? 1 : (product.quantity || 1),
          totalPrice: price * (typeof product.quantity === 'string' ? 1 : (product.quantity || 1)),
          variant: product.variant || product.quantity || null,
          category_id: product.category_id || null,
          sub_category_id: product.sub_category_id || null,
          actual_price: product.actual_price || product.mrp || price,
          mrp: product.actual_price || product.mrp || price,
          ...product
        };
        state.items.push(newItem);
      }
    },

    incrementQuantity: (state, action) => {
      const id = action.payload;
      const item = state.items.find(i => i.id === id);
      console.log(item,"iiiiiiiiiiiiiitemmmmmmmmmmmmmmmmmm")

      if (item) {
        item.quantity += 1;
        item.totalPrice = item.price * item.quantity;
      }
    },

    decrementQuantity: (state, action) => {
      const id = action.payload;
      const item = state.items.find(i => i.id === id);

      if (item) {
        if (item.quantity > 1) {
          item.quantity -= 1;
          item.totalPrice = item.price * item.quantity;
        } else {
          // Remove item if quantity becomes 0
          state.items = state.items.filter(i => i.id !== id);
        }
      }
    },

    removeFromCart: (state, action) => {
      const id = action.payload;
      state.items = state.items.filter(i => i.id !== id);
    },

    clearCart: state => {
      state.items = [];
    },

    // Action to load cart from AsyncStorage on app startup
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

// Selectors for derived values
export const selectCartItems = state => state.cart.items;
console.log(selectCartItems,'*****')

export const selectCartTotalItems = createSelector([selectCartItems], items =>
  items.reduce((total, item) => total + item.quantity, 0),
);

export const selectCartTotalAmount = createSelector([selectCartItems], items =>
  items.reduce((total, item) => total + item.totalPrice, 0),
);

export default cartSlice.reducer;
