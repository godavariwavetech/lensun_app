import {createSlice, createAsyncThunk} from '@reduxjs/toolkit';
import api from '../utils/api';

/* 🔹 THUNK: Fetch onboarding screens */
export const fetchOnboardingScreens = createAsyncThunk(
  'onboarding/fetchOnboardingScreens',
  async (_, {rejectWithValue}) => {
    console.log("object")
    try {
      const response = await api.get('/public_app/getonboardingscreen');

      return response.data.data; // assuming data array
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to load onboarding screens',
      );
    }
  },
);

/* 🔹 SLICE */
const onboardingSlice = createSlice({
  name: 'onboarding',
  initialState: {
    screens: [],
    loading: false,
    error: null,
  },
  reducers: {
    clearOnboarding: state => {
      state.screens = [];
      state.error = null;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchOnboardingScreens.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchOnboardingScreens.fulfilled, (state, action) => {
        state.loading = false;
        state.screens = action.payload;

      })
      .addCase(fetchOnboardingScreens.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const {clearOnboarding} = onboardingSlice.actions;
export default onboardingSlice.reducer;
