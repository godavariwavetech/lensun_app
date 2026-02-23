import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../utils/api';

/* 🔹 FETCH PRODUCTS */
export const fetchProducts = createAsyncThunk(
  'products/fetchProducts',
  async ({ categoryId, subCategoryId,itemids="" }, { rejectWithValue }) => {
    console.log(categoryId, subCategoryId,"dataaaaaaaaaaaaaaaaaaaaaaaaaaaaa")
    try {
      const response = await api.post('/public_app/getitemslist', {
        category_id: categoryId,
        sub_category_id: subCategoryId,
        item_ids:itemids
      });

      return response.data; // { status: 200, data: [...] }
    } catch (error) {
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
