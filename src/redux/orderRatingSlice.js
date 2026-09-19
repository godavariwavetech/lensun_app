import {createSlice, createAsyncThunk} from '@reduxjs/toolkit';
import api from '../utils/api';


/* 🔹 SUBMIT ORDER RATING */
export const submitOrderRating = createAsyncThunk(
  'orderRating/submitOrderRating',
  async ({id, order_rating, order_comments}, {rejectWithValue}) => {
    try {
      const response = await api.post('/public_app/orderrating', {
        id,
        order_rating,
        order_comments,
      });

      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to submit rating',
      );
    }
  },
);

const orderRatingSlice = createSlice({
  name: 'orderRating',
  initialState: {
    loading: false,
    success: false,
    error: null,
    response: null,
  },
  reducers: {
    resetOrderRating: state => {
      state.loading = false;
      state.success = false;
      state.error = null;
      state.response = null;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(submitOrderRating.pending, state => {
        state.loading = true;
        state.success = false;
        state.error = null;
      })
      .addCase(submitOrderRating.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.response = action.payload;
      })
      .addCase(submitOrderRating.rejected, (state, action) => {
        state.loading = false;
        state.success = false;
        state.error = action.payload;
      });
  },
});

export const {resetOrderRating} = orderRatingSlice.actions;
export default orderRatingSlice.reducer;
