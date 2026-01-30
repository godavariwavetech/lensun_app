import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../utils/api';

/* 🔹 SEARCH ALL ITEMS */
export const searchAllItems = createAsyncThunk(
  'search/searchAllItems',
  async ({ locationId, searchTerm }, { rejectWithValue }) => {
    try {
      const response = await api.post('/public_app/search_allitems', {
        location_id: locationId,
        searchterm: searchTerm,
      });

      return response.data; // { status, data }
    } catch (error) {
      return rejectWithValue(
        error.response?.data || 'Search failed'
      );
    }
  }
);

const searchSlice = createSlice({
  name: 'search',
  initialState: {
    loading: false,
    results: [],
    error: null,
  },
  reducers: {
    clearSearchResults: (state) => {
      state.results = [];
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(searchAllItems.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(searchAllItems.fulfilled, (state, action) => {
        state.loading = false;
        state.results = action.payload?.data || [];
        console.log(state.results,"00000000000000000000000000000000000")
      })
      .addCase(searchAllItems.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearSearchResults } = searchSlice.actions;
export default searchSlice.reducer;
