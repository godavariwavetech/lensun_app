import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../utils/api';

/* =========================
   🔹 ADD TO WISHLIST
========================= */
export const addToWishlist = createAsyncThunk(
  'wishlist/addToWishlist',
  async ({ customer_id, item_id }, { rejectWithValue }) => {
    try {
      const response = await api.post('/public_app/product_wishlist', {
        customer_id,
        item_id,
      });

      if (response.data?.status === 200) {
        return { item_id };
      } else {
        return rejectWithValue(
          response.data?.message || 'Failed to add to wishlist'
        );
      }
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Network error'
      );
    }
  }
);

/* =========================
   🔹 FETCH WISHLIST
========================= */
export const fetchWishlist = createAsyncThunk(
  'wishlist/fetchWishlist',
  async ({ customer_id }, { rejectWithValue }) => {
    try {
      const response = await api.post('/public_app/getwishlist', {
        customer_id,
      });

      if (response.data?.status === 200) {
        return response.data?.data || [];
      } else {
        return rejectWithValue(
          response.data?.message || 'Failed to fetch wishlist'
        );
      }
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Network error'
      );
    }
  }
);

/* =========================
   🔹 DELETE WISHLIST
========================= */
export const deleteWishlistItem = createAsyncThunk(
  'wishlist/deleteWishlistItem',
  async ({ customer_id, item_id }, { rejectWithValue }) => {
    try {
      const response = await api.post('/public_app/deletewishlist', {
        customer_id,
        item_id,
      });

      if (response.data?.status === 200) {
        return item_id;
      } else {
        return rejectWithValue(
          response.data?.message || 'Failed to remove wishlist'
        );
      }
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Network error'
      );
    }
  }
);

/* =========================
   🔹 SLICE
========================= */
const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState: {
    wishlistItems: [],
    fetchLoading: false,
    actionLoading: false,
    error: null,
  },
  reducers: {
    clearWishlist: (state) => {
      state.wishlistItems = [];
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder

      /* 🔹 FETCH */
      .addCase(fetchWishlist.pending, (state) => {
        state.fetchLoading = true;
        state.error = null;
        // console.log(">>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>")
      })
      .addCase(fetchWishlist.fulfilled, (state, action) => {
        state.fetchLoading = false;
        state.wishlistItems = action.payload;
        console.log(action.payload,"payloadwish...............")
      })
      .addCase(fetchWishlist.rejected, (state, action) => {
        state.fetchLoading = false;
        state.error = action.payload;
      })

      /* 🔹 ADD */
      .addCase(addToWishlist.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
      })
      .addCase(addToWishlist.fulfilled, (state) => {
        state.actionLoading = false;
      })
      .addCase(addToWishlist.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload;
      })

      /* 🔹 DELETE */
      .addCase(deleteWishlistItem.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
      })
      .addCase(deleteWishlistItem.fulfilled, (state, action) => {
        state.actionLoading = false;
        // state.wishlistItems = state.wishlistItems.filter(
        //   (item) => item.id !== action.payload
        // );
      })
      .addCase(deleteWishlistItem.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload;
      });
  },
});

export const { clearWishlist } = wishlistSlice.actions;
export default wishlistSlice.reducer;
