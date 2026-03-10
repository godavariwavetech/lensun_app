import {createSlice, createAsyncThunk} from '@reduxjs/toolkit';
import api from '../utils/api';

/* ================= PLACE ORDER ================= */
export const placeOrder = createAsyncThunk(
  'order/placeOrder',
  async (orderData, {rejectWithValue}) => {
    try {
      console.log(orderData,"order payload")
      const response = await api.post('/public_app/orderplaced', orderData);
      return response.data;
    } catch (error) {
      console.log(">>>>>>>>>>>>>>>>>>>ERROR",error)
      return rejectWithValue(
        error.response?.data || {message: 'Order failed'}
      );
    }
  },
);

const orderSlice = createSlice({
  name: 'order',
  initialState: {
    loading: false,
    success: false,
    orderDetails: null,
    error: null,
  },
  reducers: {
    resetOrderState: state => {
      state.loading = false;
      state.success = false;
      state.orderDetails = null;
      state.error = null;
    },
  },
  extraReducers: builder => {
    builder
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
      });
  },
});

export const {resetOrderState} = orderSlice.actions;
export default orderSlice.reducer;
