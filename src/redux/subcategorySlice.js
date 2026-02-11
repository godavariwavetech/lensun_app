import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../utils/api';

/* 🔹 FETCH SUB CATEGORIES */
export const fetchSubCategories = createAsyncThunk(
  'subCategory/fetchSubCategories',
  async (categoryId, { rejectWithValue }) => {
    try {
      const response = await api.post(
        '/public_app/getsubcategorieslist',
        { category_id: categoryId }
      );

      return response.data; // { status: 200, data: [...] }
    } catch (error) {
      return rejectWithValue(
        error.response?.data || 'Failed to fetch subcategories'
      );
    }
  }
);

const subCategorySlice = createSlice({
  name: 'subCategory',
  initialState: {
    loading: false,
    subCategories: [],
    error: null,
    
  },
  reducers: {
    clearSubCategories: (state) => {
      state.subCategories = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSubCategories.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSubCategories.fulfilled, (state, action) => {
        state.loading = false;
        state.subCategories = action.payload.data;
        // console.log(state.subCategories,">>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>")
      })
      .addCase(fetchSubCategories.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearSubCategories } = subCategorySlice.actions;
export default subCategorySlice.reducer;
