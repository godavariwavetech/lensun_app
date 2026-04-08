import {createSlice, createAsyncThunk} from '@reduxjs/toolkit';
import api from '../utils/api';

/* ================= ORDER TRACKING ================= */

export const fetchOrderTracking = createAsyncThunk(
  'orderTracking/fetchOrderTracking',
  async (orderId, {rejectWithValue}) => {
    try {
      console.log("Tracking Order ID:", orderId);

      const response = await api.post('/public_app/order_tracking', {
        id: orderId,
      });

      return response.data;

    } catch (error) {
      console.log("Order Tracking Error:", error);

      return rejectWithValue(
        error.response?.data || {message: 'Order tracking failed'}
      );
    }
  },
);

const orderTrackingSlice = createSlice({
  name: 'orderTracking',

  initialState: {
    loading: false,
    trackingData: null,
    error: null,
  },

  reducers: {
    resetTrackingState: state => {
      state.loading = false;
      state.trackingData = null;
      state.error = null;
    },
  },

  extraReducers: builder => {
    builder

      /* FETCH ORDER TRACKING */

      .addCase(fetchOrderTracking.pending, state => {
        state.loading = true;
        state.error = null;
      })

      .addCase(fetchOrderTracking.fulfilled, (state, action) => {
        state.loading = false;
        state.trackingData = action.payload;
      })

      .addCase(fetchOrderTracking.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const {resetTrackingState} = orderTrackingSlice.actions;

export default orderTrackingSlice.reducer;