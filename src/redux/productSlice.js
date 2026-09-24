import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../utils/api';
import { filterActiveProducts, logProductStatus } from '../utils/utils';

/* 🔹 FETCH PRODUCTS */
export const fetchProducts = createAsyncThunk(
  'products/fetchProducts',
  async ({ categoryId, subCategoryId, itemids="" }, { rejectWithValue }) => {
    try {
      // If itemids is 'NaN', null, undefined, or empty, send empty string
      // String 'NaN' should become empty string
      let validItemIds = "";
      if (itemids && itemids !== 'NaN' && itemids !== null && itemids !== undefined) {
        // Check if it's a valid number string
        if (!isNaN(Number(itemids)) && String(itemids).trim() !== '') {
          validItemIds = itemids;
        }
      }
      
      const payload = {
        category_id: categoryId,
        sub_category_id: subCategoryId,
        item_ids: validItemIds
      };
      
      console.log('[fetchProducts] Received itemids:', itemids);
      console.log('[fetchProducts] Sending valid itemids:', validItemIds);
      console.log('[fetchProducts] API call - Payload being sent:', JSON.stringify(payload, null, 2));
      
      const response = await api.post('/public_app/getitemslist', payload);

      console.log('[fetchProducts] API response - Products count:', response.data?.data?.length);
      
      logProductStatus('getitemslist (Products screen)', response.data?.data);
      // The server already drops turned-off products here, but filter anyway
      // so every product feed in the app obeys the same rule.
      return {
        ...response.data,
        data: filterActiveProducts(response.data?.data),
      }; // { status: 200, data: [...] }
    } catch (error) {
      console.log('[fetchProducts] API error:', error.response?.data || error.message);
      return rejectWithValue(
        error.response?.data || 'Failed to fetch products'
      );
    }
  }
);

const productSlice = createSlice({
  name: 'products',
  initialState: {
    loading: false,
    products: [],
    error: null,
  },
  reducers: {
    clearProducts: (state) => {
      state.products = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.products = action.payload.data;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearProducts } = productSlice.actions;
export default productSlice.reducer;
