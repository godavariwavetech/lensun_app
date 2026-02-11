import {createSlice, createAsyncThunk} from '@reduxjs/toolkit';
import api from '../utils/api';

/* 🔹 FETCH ORDER LIST */
export const fetchOrderList = createAsyncThunk(
  'orderList/fetchOrderList',
  async ({customer_id, order_id = 0}, {rejectWithValue}) => {
    console.log({customer_id, order_id },'+++++++++++++++++++++++++++++++++++++++++++')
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
    loading: false,
    error: null,
  },
  reducers: {
    clearOrderList: state => {
      state.orders = [];
      state.error = null;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchOrderList.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchOrderList.fulfilled, (state, action) => {
        state.loading = false;
        state.orders = action.payload;
        console.log(action.payload,'------------------------------')
      })
      .addCase(fetchOrderList.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const {clearOrderList} = orderListSlice.actions;
export default orderListSlice.reducer;
