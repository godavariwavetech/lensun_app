import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../utils/api';

/* 🔹 THUNK */
export const deleteAccount = createAsyncThunk(
  'account/deleteAccount',
  async ({ customer_id }, { rejectWithValue }) => {
    try {
      const response = await api.post('/public_app/deleteaccount', {
        customer_id: customer_id,
      });

      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Unable to delete account'
      );
    }
  }
);

/* 🔹 SLICE */
const deleteAccountSlice = createSlice({
  name: 'deleteAccount',
  initialState: {
    data: null,
    loading: false,
    error: null,
  },

  reducers: {
    clearDeleteAccount: state => {
      state.data = null;
      state.error = null;
    },
  },

  extraReducers: builder => {
    builder
      .addCase(deleteAccount.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteAccount.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;

        console.log('Account deleted successfully:', action.payload);
      })
      .addCase(deleteAccount.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearDeleteAccount } = deleteAccountSlice.actions;
export default deleteAccountSlice.reducer;