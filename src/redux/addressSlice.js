import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../utils/api';

/* 🔹 POST CUSTOMER DELIVERY ADDRESS */
export const postCustomerAddress = createAsyncThunk(
  'address/postCustomerAddress',
  async (addressData, { rejectWithValue }) => {
    try {
      const response = await api.post(
        '/public_app/post_customer_delivery_address',
        addressData
      );

      return response.data; // { status, data }
    } catch (error) {
      return rejectWithValue(
        error.response?.data || 'Failed to save address'
      );
    }
  }
);




/* 🔹 GET CUSTOMER DELIVERY ADDRESSES */
export const getCustomerAddresses = createAsyncThunk(
  'address/getCustomerAddresses',
  async (customerId, { rejectWithValue }) => {
    try {
      const response = await api.post(
        '/public_app/getcustomer_delivery_address',
        { customer_id: customerId }
      );

      return response.data; // { status, data }
    } catch (error) {
      return rejectWithValue(
        error.response?.data || 'Failed to fetch addresses'
      );
    }
  }
);



/* 🔹 DELETE ADDRESS */
export const deleteCustomerAddress = createAsyncThunk(
  'address/deleteCustomerAddress',
  async ({ id, customerId }, { rejectWithValue }) => {
    try {
      const response = await api.post(
        '/public_app/delete_customer_address',
        {
          id,
          customer_id: customerId,
        }
      );

      return { id, response: response.data };
    } catch (error) {
      return rejectWithValue(
        error.response?.data || 'Failed to delete address'
      );
    }
  }
);

const addressSlice = createSlice({
  name: 'address',
  initialState: {
    loading: false,
    address: null,
    error: null,
  },
  reducers: {
    clearAddressState: (state) => {
      state.loading = false;
      state.address = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(postCustomerAddress.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(postCustomerAddress.fulfilled, (state, action) => {
        state.loading = false;
        state.address = action.payload.data; // may be null if backend error
      })
      .addCase(postCustomerAddress.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

// getCustomerAddresses

           .addCase(getCustomerAddresses.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getCustomerAddresses.fulfilled, (state, action) => {
        state.loading = false;

        // Handle status 200 & 300 safely
        state.addressList = action.payload?.data || [];
      })
      .addCase(getCustomerAddresses.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })



      /* DELETE */
      .addCase(deleteCustomerAddress.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteCustomerAddress.fulfilled, (state, action) => {
        state.loading = false;

        // 🔥 Remove address locally
        state.addressList = state.addressList.filter(
          (addr) => addr.id !== action.payload.id
        );
      })
      .addCase(deleteCustomerAddress.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });


  },


//   
});

export const { clearAddressState } = addressSlice.actions;
export default addressSlice.reducer;
