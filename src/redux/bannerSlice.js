import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../utils/api';

/* 🔹 GET BANNERS */
export const getBanners = createAsyncThunk(
  'banner/getBanners',
  async (bannerType, { rejectWithValue }) => {
    try {
      const response = await api.post(
        '/public_app/getbannerslist',
        { banner_type: bannerType }
      );

      return response.data; // { status, data }
    } catch (error) {
      return rejectWithValue(
        error.response?.data || 'Failed to fetch banners'
      );
    }
  }
);

const bannerSlice = createSlice({
  name: 'banner',
  initialState: {
    loading: false,
    banners: [],
    error: null,
  },
  reducers: {
    clearBanners: (state) => {
      state.banners = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getBanners.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getBanners.fulfilled, (state, action) => {
        state.loading = false;
        state.banners = action.payload?.data || [];
        console.log(state.banners)
      })
      .addCase(getBanners.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearBanners } = bannerSlice.actions;
export default bannerSlice.reducer;
