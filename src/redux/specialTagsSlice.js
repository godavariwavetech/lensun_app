import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../utils/api';

/* ===================== API CALL ===================== */
// ~380KB of JSON (34 tag groups, 260+ items x 51 fields). HomeScreen prefetches
// it and Home re-requests on mount, so a freshness window stops the same
// payload being downloaded and parsed twice within seconds.
const FRESH_FOR_MS = 5 * 60 * 1000;

export const fetchSpecialTagItems = createAsyncThunk(
  'specialTags/fetchSpecialTagItems',
  async (_, { rejectWithValue }) => {
    // console.log("object>>>>>>>>>>>>>>>>>>>>>>>>>")
    try {
      const response = await api.get('/public_app/specialofferproducts');
      // console.log(response,"''''''''''''''''''''''''''''''''''''''''''''''''''''''''''''''''''''''''''''''''")
      return response.data.data; // { "Best Sellers": [], "Trending Offers": [] }
    } catch (error) {
        // console.log(error,"llllll")
      return rejectWithValue(
        error.response?.data || error.message
      );
    }
  },
  {
    // Pass `{force: true}` (pull-to-refresh) to bypass the freshness window.
    condition: (arg, { getState }) => {
      if (arg?.force) {
        return true;
      }
      const { specialTagsData, lastFetchedAt } = getState()?.specialTags || {};
      if (!lastFetchedAt || !Object.keys(specialTagsData || {}).length) {
        return true;
      }
      return Date.now() - lastFetchedAt > FRESH_FOR_MS;
    },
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
    lastFetchedAt: null,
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

        state.lastFetchedAt = Date.now();
      })
      .addCase(fetchSpecialTagItems.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default specialTagsSlice.reducer;
