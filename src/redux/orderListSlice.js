import {createSlice, createAsyncThunk, createSelector} from '@reduxjs/toolkit';
import api from '../utils/api';

/* 🔹 FETCH ORDER LIST */
export const fetchOrderList = createAsyncThunk(
  'orderList/fetchOrderList',
  async ({customer_id, order_id =0}, {rejectWithValue}) => {
    try {
      const response = await api.post('/public_app/getorderlist', {
        customer_id,
        order_id,
      });

      return response.data.data; // array of orders
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch order list',
      );
    }
  },
);

/* 🔹 SLICE */
const orderListSlice = createSlice({
  name: 'orderList',
  initialState: {
    orders: [],
    customerId: null,
    loading: false,
    error: null,
  },
  reducers: {
    clearOrderList: state => {
      state.orders = [];
      state.customerId = null;
      state.error = null;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchOrderList.pending, (state, action) => {
        if (state.customerId !== action.meta.arg.customer_id) {
          state.orders = [];
        }
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchOrderList.fulfilled, (state, action) => {
        state.loading = false;
        state.customerId = action.meta.arg.customer_id;
        state.orders = Array.isArray(action.payload) ? action.payload : [];
      })
      .addCase(fetchOrderList.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const {clearOrderList} = orderListSlice.actions;
export const selectOngoingOrderCount = createSelector(
  [state => state.orderList.orders],
  orders =>
    orders.filter(
      order =>
        Number(order?.order_status) === 8 ||
        String(order?.order_status_name || '').trim().toLowerCase() ===
          'ongoing',
    ).length,
);
export default orderListSlice.reducer;
