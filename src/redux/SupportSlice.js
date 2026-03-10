import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../utils/api';

export const getSupport = createAsyncThunk(
  'support/getSupport',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/public_app/getsupport');

      if (response.data?.status === 200) {
        return response.data.data;
      } else {
        return rejectWithValue(
          response.data?.message || 'Failed to fetch support data'
        );
      }
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          'Failed to fetch support data'
      );
    }
  }
);

const supportSlice = createSlice({
  name: 'support',
  initialState: {
    supportData: null,
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getSupport.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getSupport.fulfilled, (state, action) => {
        state.loading = false;
        state.supportData = action.payload;
      })
      .addCase(getSupport.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default supportSlice.reducer;