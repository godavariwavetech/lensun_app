import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../utils/api'; // <-- your axios instance

/* ===========================
   THUNK: FETCH COUPONS
=========================== */
export const fetchCoupons = createAsyncThunk(
  'coupon/fetchCoupons',
  async ({ location_id,customer_id }, { rejectWithValue }) => {
    try {
      const response = await api.post(
        '/public_app/getcouponlist',
        { location_id,customer_id }
      );

      console.log('Coupons API Response:', response?.data,location_id,customer_id);

      if (response.data?.status === 200) {
        console.log('Coupons API Response:', response?.data);
        return response.data.data;
      } else {
        return rejectWithValue('Failed to fetch coupons');
      }
    } catch (error) {
      return rejectWithValue(
        error?.response?.data?.message || 'Coupon API error'
      );
    }
  }
);

/* ===========================
   SLICE
=========================== */
const couponSlice = createSlice({
  name: 'coupon',
  initialState: {
    coupons: [],
    selectedCoupon: null,
    loading: false,
    error: null,
  },

  reducers: {
    applyCoupon: (state, action) => {
      state.selectedCoupon = action.payload;
    },

    removeCoupon: (state) => {
      state.selectedCoupon = null;
    },
  },

  extraReducers: builder => {
    builder
      .addCase(fetchCoupons.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCoupons.fulfilled, (state, action) => {
        state.loading = false;
        state.coupons = action.payload;
      })
      .addCase(fetchCoupons.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { applyCoupon, removeCoupon } = couponSlice.actions;

export default couponSlice.reducer;
