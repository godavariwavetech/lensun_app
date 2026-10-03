import {createSlice, createAsyncThunk} from '@reduxjs/toolkit';
import api from '../utils/api';

/* 🔹 FETCH ORDER DETAILS */
export const fetchOrderDetails = createAsyncThunk(
  'orderDetails/fetchOrderDetails',
  async ({order_id}, {rejectWithValue}) => {
    try {
      const response = await api.post('/public_app/getorderdetails', {
        order_id,
      });

      if (__DEV__) {
        console.log('[OrderDetails] API response:', response.data);
      }

      return response.data.data; // array of ordered items
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch order details',
      );
    }
  },
);

/* 🔹 SLICE */
const orderDetailsSlice = createSlice({
  name: 'orderDetails',
  initialState: {
    items: [],
    loading: false,
    error: null,
  },
  reducers: {
    clearOrderDetails: state => {
      state.items = [];
      state.error = null;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchOrderDetails.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchOrderDetails.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchOrderDetails.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const {clearOrderDetails} = orderDetailsSlice.actions;
export default orderDetailsSlice.reducer;
