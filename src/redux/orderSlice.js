import {createSlice, createAsyncThunk} from '@reduxjs/toolkit';
import api from '../utils/api';

/* ================= PLACE ORDER ================= */
export const placeOrder = createAsyncThunk(
  'order/placeOrder',
  async (orderData, {rejectWithValue}) => {
    try {
      console.log(orderData, "order payload");

      const response = await api.post('/public_app/orderplaced', orderData);

      return response.data;
    } catch (error) {
      console.log(">>>>>>>>>>>>>>>>>>>ERROR", error);

      return rejectWithValue(
        error.response?.data || {message: 'Order failed'}
      );
    }
  },
);

/* ================= GENERATE ORDER ID ================= */
export const generateOrderId = createAsyncThunk(
  'order/generateOrderId',
  async (amount, {rejectWithValue}) => {
    try {
      const response = await api.post('/public_app/generateorderId', {
        order_amount: amount,
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {message: 'Failed to generate order ID'}
      );
    }
  },
);

/* ================= CANCEL ORDER ================= */
export const cancelOrder = createAsyncThunk(
  'order/cancelOrder',
  async (orderId, {rejectWithValue}) => {
    try {
      console.log("Cancel Order ID:", orderId);

      const response = await api.post('/public_app/updateorderstatus', {
        id: orderId,
      });

      return response.data;
    } catch (error) {
      console.log("Cancel Order Error:", error);

      return rejectWithValue(
        error.response?.data || {message: 'Cancel order failed'}
      );
    }
  },
);

const orderSlice = createSlice({
  name: 'order',

  initialState: {
    loading: false,
    success: false,
    cancelSuccess: false,
    orderDetails: null,
    error: null,
  },

  reducers: {
    resetOrderState: state => {
      state.loading = false;
      state.success = false;
      state.cancelSuccess = false;
      state.orderDetails = null;
      state.error = null;
    },
  },

  extraReducers: builder => {
    builder

      /* PLACE ORDER */

      .addCase(placeOrder.pending, state => {
        state.loading = true;
        state.error = null;
      })

      .addCase(placeOrder.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.orderDetails = action.payload;
      })

      .addCase(placeOrder.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      /* GENERATE ORDER ID */

      .addCase(generateOrderId.pending, state => {
        state.loading = true;
        state.error = null;
      })

      .addCase(generateOrderId.fulfilled, (state, action) => {
        state.loading = false;
      })

      .addCase(generateOrderId.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      /* CANCEL ORDER */

      .addCase(cancelOrder.pending, state => {
        state.loading = true;
        state.error = null;
        state.cancelSuccess = false;
      })

      .addCase(cancelOrder.fulfilled, (state, action) => {
        state.loading = false;
        state.cancelSuccess = true;
      })

      .addCase(cancelOrder.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const {resetOrderState} = orderSlice.actions;

export default orderSlice.reducer;