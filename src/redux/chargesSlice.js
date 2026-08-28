import {createSlice, createAsyncThunk} from '@reduxjs/toolkit';
import api from '../utils/api';

/* ================= GET CHARGES INFO ================= */

export const getChargesInfo = createAsyncThunk(
  'charges/getChargesInfo',
  async (_, {rejectWithValue}) => {
    try {
      const response = await api.get('/public_app/getchargesinfo');
      return response.data;
    } catch (error) {
      console.log(">>>>>>>>>>>> CHARGES ERROR", error);

      return rejectWithValue(
        error.response?.data || {message: 'Failed to fetch charges info'},
      );
    }
  },
);

/* ================= GET CHARGES DATA ================= */

export const getChargesData = createAsyncThunk(
  'charges/getChargesData',
  async (_, {rejectWithValue}) => {
    try {
      const response = await api.get('/public_app/getchargesdata');
      console.log(">>>>>>>>>>>> CHARGES DATA", response.data);
      return response.data;
    } catch (error) {
      console.log(">>>>>>>>>>>> CHARGES DATA ERROR", error);

      return rejectWithValue(
        error.response?.data || {message: 'Failed to fetch charges data'},
      );
    }
  },
);

/* ================= SLICE ================= */

const chargesSlice = createSlice({
  name: 'charges',
  initialState: {
    loading: false,
    chargesInfo: null,
    chargesData: null,
    error: null,
  },

  reducers: {
    resetChargesState: state => {
      state.loading = false;
      state.chargesInfo = null;
      state.chargesData = null;
      state.error = null;
    },
  },

  extraReducers: builder => {
    builder
      .addCase(getChargesInfo.pending, state => {
        state.loading = true;
        state.error = null;
      })

      .addCase(getChargesInfo.fulfilled, (state, action) => {
        state.loading = false;
        state.chargesInfo = action.payload;
      })

      .addCase(getChargesInfo.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      .addCase(getChargesData.pending, state => {
        state.loading = true;
        state.error = null;
      })

      .addCase(getChargesData.fulfilled, (state, action) => {
        state.loading = false;
        state.chargesData = action.payload;
      })

      .addCase(getChargesData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const {resetChargesState} = chargesSlice.actions;

export default chargesSlice.reducer;