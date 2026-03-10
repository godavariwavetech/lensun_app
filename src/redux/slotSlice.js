import {createSlice, createAsyncThunk} from '@reduxjs/toolkit';
import api from '../utils/api';

/* 🔹 FETCH SLOT TIMINGS */
export const fetchSlotTimings = createAsyncThunk(
  'slots/fetchSlotTimings',
  async ({location_id}, {rejectWithValue}) => {
    try {
      const response = await api.post('/public_app/getslottimings', {
        location_id,
      });

      return response.data.data; // slot array
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch slot timings',
      );
    }
  },
);

const slotSlice = createSlice({
  name: 'slots',
  initialState: {
    slots: [],
    loading: false,
    error: null,
    selectedSlot: null,
  },
  reducers: {
    clearSlots: state => {
      state.slots = [];
      state.error = null;
    },
    selectSlot: (state, action) => {
      state.selectedSlot = action.payload;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchSlotTimings.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSlotTimings.fulfilled, (state, action) => {
        state.loading = false;
        state.slots = action.payload;
      })
      .addCase(fetchSlotTimings.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const {clearSlots, selectSlot} = slotSlice.actions;
export default slotSlice.reducer;
