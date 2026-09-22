import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../utils/api';
import { filterActiveProducts } from '../utils/utils';

export const getBulkOrders = createAsyncThunk(
  'bulk/getBulkOrders',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.post('/public_app/getitemslist', {
        category_id: 0,
        sub_category_id: 0,
        item_ids: [],
        bulk_order: 1,
      });

      return filterActiveProducts(response.data?.data);
    } catch (error) {
      return rejectWithValue(error.response?.data || 'Something went wrong');
    }
  }
);

const bulkSlice = createSlice({
  name: 'bulk',
  initialState: {
    loading: false,
    bulkItems: [],
    error: null,
  },
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(getBulkOrders.pending, state => {
        state.loading = true;
      })
      .addCase(getBulkOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.bulkItems = action.payload;
      })
      .addCase(getBulkOrders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default bulkSlice.reducer;