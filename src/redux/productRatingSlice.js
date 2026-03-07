import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../utils/api';


/* 🔹 SUBMIT PRODUCT RATING */
export const submitProductRating = createAsyncThunk(
  'productRating/submitProductRating',
  async ({ id, product_rating, item_id }, { rejectWithValue }) => {
    try {
      const response = await api.post('/public_app/productrating', {
        id,
        product_rating,
        item_id,
      });
console.log(response.data,">>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>res")
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to submit product rating'
      );
    }
  }
);

const productRatingSlice = createSlice({
  name: 'productRating',
  initialState: {
    loading: false,
    success: false,
    error: null,
    response: null,
  },
  reducers: {
    resetProductRating: (state) => {
      state.loading = false;
      state.success = false;
      state.error = null;
      state.response = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(submitProductRating.pending, (state) => {
        state.loading = true;
        state.success = false;
        state.error = null;
      })
      .addCase(submitProductRating.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.response = action.payload;
      })
      .addCase(submitProductRating.rejected, (state, action) => {
        state.loading = false;
        state.success = false;
        state.error = action.payload;
      });
  },
});

export const { resetProductRating } = productRatingSlice.actions;
export default productRatingSlice.reducer;
