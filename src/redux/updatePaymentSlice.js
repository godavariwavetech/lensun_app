import {createSlice, createAsyncThunk} from '@reduxjs/toolkit';
import api from '../utils/api';

export const updatePaymentDetails = createAsyncThunk(
  'payment/updatePaymentDetails',
  async (payload, {rejectWithValue}) => {
    try {
      const response = await api.post('/public_app/updatepaymetdetails', payload);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  },
);

const updatePaymentSlice = createSlice({
  name: 'updatePayment',
  initialState: {
    loading: false,
    paymentResponse: null,
    error: null,
  },
  reducers: {
    resetPaymentState: state => {
      state.loading = false;
      state.paymentResponse = null;
      state.error = null;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(updatePaymentDetails.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updatePaymentDetails.fulfilled, (state, action) => {
        state.loading = false;
        state.paymentResponse = action.payload;
      })
      .addCase(updatePaymentDetails.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const {resetPaymentState} = updatePaymentSlice.actions;
export default updatePaymentSlice.reducer;