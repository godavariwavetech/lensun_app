import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../utils/api';

/* 🔹 THUNK: Fetch categories */
export const fetchCategories = createAsyncThunk(
  'category/fetchCategories',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/public_app/getcategorieslist');
      return response.data; // { status: 200, data: [...] }
    } catch (error) {
      return rejectWithValue(
        error.response?.data || 'Failed to fetch categories'
      );
    }
  }
);

const categorySlice = createSlice({
  name: 'category',
  initialState: {
    loading: false,
    categories: [],
    selectedCategory:null,
    error: null,
  },
  reducers: {
    UpdatingCategoryId:(state,action)=>{
      state.selectedCategory =action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCategories.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.loading = false;
        state.categories = action.payload.data; // IMPORTANT
      console.log(action.payload,"}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}")

      })
      .addCase(fetchCategories.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const {UpdatingCategoryId} = categorySlice.actions;

export default categorySlice.reducer;
