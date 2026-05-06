import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../utils/api';

/* ===================== API CALL ===================== */
export const fetchSpecialTagItems = createAsyncThunk(
  'specialTags/fetchSpecialTagItems',
  async (category_id, { rejectWithValue }) => {
    // console.log("object>>>>>>>>>>>>>>>>>>>>>>>>>")
    try {
      const response = await api.post('/public_app/appspecialofferproducts', {
        category_id: category_id || '',
      });
      // console.log(response,"''''''''''''''''''''''''''''''''''''''''''''''''''''''''''''''''''''''''''''''''")
      return response.data.data; // { "Best Sellers": [], "Trending Offers": [] }
    } catch (error) {
        // console.log(error,"llllll")
      return rejectWithValue(
        error.response?.data || error.message
      );
    }
  }
);

/* ===================== SLICE ===================== */
const specialTagsSlice = createSlice({
  name: 'specialTags',
  initialState: {
    trendingOffers: [],
    bestSellers: [],
          specialTagsData:{},

    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(fetchSpecialTagItems.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSpecialTagItems.fulfilled, (state, action) => {
        state.loading = false;
        // console.log(action.payload,"paaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaayyyyyyyyyyyyyyyyyloadddddddddddddddddd")

        // ✅ CORRECT KEYS FROM API

          state.specialTagsData=action.payload

        state.bestSellers =
          action.payload?.['Best Sellers'] || [];
          // console.log(state.bestSellers,"//////////////////////////////////////")

        state.trendingOffers =
          action.payload?.['Trending Offers'] || [];
      })
      .addCase(fetchSpecialTagItems.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default specialTagsSlice.reducer;
