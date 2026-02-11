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
      // Return full response.data structure
      // Expected: { status: 200, data: { ...address } } or { status: 200, message: '...', data: {...} }
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || { message: 'Failed to save address' }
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
        // console.log(response)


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
    addressList: [],
    selectedAddress: null,
  },
  reducers: {
    clearAddressState: (state) => {
      state.loading = false;
      state.address = null;
      state.error = null;
    },

    selectAddress: (state, action) => {
      state.selectedAddress = action.payload;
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
        // Handle different response structures
        // Backend might return: 
        // { status: 200, data: {...address} } 
        // { status: 200, message: '...', data: {...address} }
        // { address: {...} }
        // or just the address object directly
        let savedAddress = null;
        if (action.payload?.data) {
          savedAddress = action.payload.data;
          state.address = savedAddress;
        } else if (action.payload?.address) {
          savedAddress = action.payload.address;
          state.address = savedAddress;
        } else if (action.payload?.status === 200 || action.payload?.id) {
          // If status is 200 or has id, likely the address object itself
          savedAddress = action.payload;
          state.address = savedAddress;
        } else {
          savedAddress = action.payload;
          state.address = savedAddress;
        }
        // Add to address list if it's a valid address object
        if (savedAddress && savedAddress.id && !state.addressList.find(addr => addr.id === savedAddress.id)) {
          state.addressList = [...state.addressList, savedAddress];
        }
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
        
        // Always prioritize default address when addresses are fetched
        if (state.addressList.length > 0) {
          const defaultAddress = state.addressList.find(addr => addr.is_default);
          
          // If there's a default address, always select it
          if (defaultAddress) {
            state.selectedAddress = defaultAddress;
          } 
          // If no default but there's a previously selected address that still exists, keep it
          else if (state.selectedAddress && state.addressList.find(addr => addr.id === state.selectedAddress.id)) {
            // Keep the previously selected address if it still exists
          }
          // Otherwise, select the first address
          else if (!state.selectedAddress || !state.addressList.find(addr => addr.id === state.selectedAddress.id)) {
            state.selectedAddress = state.addressList[0];
          }
        }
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
        
        // Clear selected address if it was the deleted one
        if (state.selectedAddress?.id === action.payload.id) {
          // Auto-select default or first address if available
          if (state.addressList.length > 0) {
            const defaultAddress = state.addressList.find(addr => addr.is_default);
            state.selectedAddress = defaultAddress || state.addressList[0];
          } else {
            state.selectedAddress = null;
          }
        }
      })
      .addCase(deleteCustomerAddress.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });


  },


});

export const { selectAddress, clearAddressState } = addressSlice.actions;
export default addressSlice.reducer;
