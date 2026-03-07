import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../utils/api';

/* ===================== SAVE CART ===================== */
export const saveCart = createAsyncThunk(
  'cartSave/saveCart',
  async (cartPayload, { rejectWithValue }) => {
    try {
      const response = await api.post(
        'public_app/cartsaved',
        cartPayload
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to save cart'
      );
    }
  }
);

/* ===================== GET SAVED CART ===================== */
export const getSavedCart = createAsyncThunk(
  'cartSave/getSavedCart',
  async ({ customer_id }, { rejectWithValue }) => {
    try {
      const response = await api.post(
        '/public_app/getsavedcart',
        { customer_id }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch saved cart'
      );
    }
  }
);

/* ===================== REMOVE TOTAL CART ITEMS ===================== */
export const removeTotalCartItems = createAsyncThunk(
  'cartSave/removeTotalCartItems',
  async ({ order_id }, { rejectWithValue }) => {
    try {
      const response = await api.post(
        '/public_app/removetotalcartitems',
        { order_id }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to remove all cart items'
      );
    }
  }
);

/* ===================== REMOVE SINGLE CART ITEM ===================== */
export const removeCartItem = createAsyncThunk(
  'cartSave/removeCartItem',
  async ({ id }, { rejectWithValue }) => {
    try {
      const response = await api.post(
        '/public_app/removecartitem',
        { id }
      );
      console.log(">>>>>>>>>>>>>>>>>>>M<M<M<M<M<M<",response)
      return { data: response.data, id }; // return id for local removal
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to remove cart item'
      );
    }
  }
);

const cartSaveSlice = createSlice({
  name: 'cartSave',
  initialState: {
    loading: false,
    success: false,
    error: null,
    response: null,

    fetchLoading: false,
    savedCartData: [],
    fetchError: null,

    removeLoading: false,
    removeSuccess: false,
    removeError: null,
  },

  reducers: {
    resetCartSave: (state) => {
      state.loading = false;
      state.success = false;
      state.error = null;
      state.response = null;
    },

    resetSavedCart: (state) => {
      state.fetchLoading = false;
      state.savedCartData = [];
      state.fetchError = null;
    },

    resetRemoveState: (state) => {
      state.removeLoading = false;
      state.removeSuccess = false;
      state.removeError = null;
    },
  },

  extraReducers: (builder) => {
    builder

      /* ===== SAVE CART ===== */
      .addCase(saveCart.pending, (state) => {
        state.loading = true;
        state.success = false;
        state.error = null;
      })
      .addCase(saveCart.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.response = action.payload;
        console.log(action.payload,">>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>saved cart <<<<<<<<<<<<<<<<<<<<<<<<<<<<<<")
      })
      .addCase(saveCart.rejected, (state, action) => {
        state.loading = false;
        state.success = false;
        state.error = action.payload;
      })

      /* ===== GET SAVED CART ===== */
      .addCase(getSavedCart.pending, (state) => {
        state.fetchLoading = true;
        state.fetchError = null;
      })
      .addCase(getSavedCart.fulfilled, (state, action) => {
        state.fetchLoading = false;
        console.log(action.payload,">>>>>>>>>>>>>>>>>>>SAVEDDD")
        state.savedCartData = action.payload;
      })
      .addCase(getSavedCart.rejected, (state, action) => {
        state.fetchLoading = false;
        state.fetchError = action.payload;
      })

      /* ===== REMOVE TOTAL CART ITEMS ===== */
      .addCase(removeTotalCartItems.pending, (state) => {
        state.removeLoading = true;
        state.removeSuccess = false;
        state.removeError = null;
      })
      .addCase(removeTotalCartItems.fulfilled, (state) => {
        state.removeLoading = false;
        state.removeSuccess = true;
        state.savedCartData = []; // clear locally
      })
      .addCase(removeTotalCartItems.rejected, (state, action) => {
        state.removeLoading = false;
        state.removeError = action.payload;
      })

      /* ===== REMOVE SINGLE CART ITEM ===== */
      // .addCase(removeCartItem.pending, (state) => {
      //   state.removeLoading = true;
      //   state.removeSuccess = false;
      //   state.removeError = null;
      // })
      // .addCase(removeCartItem.fulfilled, (state, action) => {
      //   state.removeLoading = false;
      //   state.removeSuccess = true;

      //   const removedId = action.payload.id;

      //   // remove locally using correct id
      //   state.savedCartData = state.savedCartData.filter(
      //     item => item.id !== removedId
      //   );
      // })
      // .addCase(removeCartItem.rejected, (state, action) => {
      //   state.removeLoading = false;
      //   state.removeError = action.payload;
      // });
  },
});

export const {
  resetCartSave,
  resetSavedCart,
  resetRemoveState,
} = cartSaveSlice.actions;

export default cartSaveSlice.reducer;