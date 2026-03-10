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
      return response.data;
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
      await api.post('/public_app/delete_customer_address', {
        id,
        customer_id: customerId,
      });

      return { id };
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

    // ✅ MANUAL SELECT
    selectAddress: (state, action) => {
      state.selectedAddress = action.payload;
    },
  },

  extraReducers: (builder) => {
    builder

      /* ================= POST ADDRESS ================= */
      .addCase(postCustomerAddress.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(postCustomerAddress.fulfilled, (state, action) => {
        state.loading = false;

        const savedAddress =
          action.payload?.data || action.payload;

        if (savedAddress) {
          state.address = savedAddress;

          // Add to list if not already exists
          const exists = state.addressList.find(
            (addr) => String(addr.id) === String(savedAddress.id)
          );

          if (!exists) {
            state.addressList.push(savedAddress);
          }

          // 🔥 Auto select newly added address
          state.selectedAddress = savedAddress;
        }
      })
      .addCase(postCustomerAddress.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      /* ================= GET ADDRESSES ================= */
      .addCase(getCustomerAddresses.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getCustomerAddresses.fulfilled, (state, action) => {
        state.loading = false;

        state.addressList = action.payload?.data || [];

        // 🔥 VERY IMPORTANT FIX
        // Do NOT override selected address if already selected

        if (!state.selectedAddress && state.addressList.length > 0) {
          const defaultAddress = state.addressList.find(
            (addr) => addr.is_default
          );

          state.selectedAddress =
            defaultAddress || state.addressList[0];
        }
      })
      .addCase(getCustomerAddresses.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      /* ================= DELETE ADDRESS ================= */
      .addCase(deleteCustomerAddress.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteCustomerAddress.fulfilled, (state, action) => {
        state.loading = false;

        // Remove from list
        state.addressList = state.addressList.filter(
          (addr) => String(addr.id) !== String(action.payload.id)
        );

        // If deleted was selected → auto select another
        if (
          String(state.selectedAddress?.id) ===
          String(action.payload.id)
        ) {
          if (state.addressList.length > 0) {
            const defaultAddress = state.addressList.find(
              (addr) => addr.is_default
            );

            state.selectedAddress =
              defaultAddress || state.addressList[0];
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

export const { selectAddress, clearAddressState } =
  addressSlice.actions;

export default addressSlice.reducer;