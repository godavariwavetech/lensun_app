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

/* UPDATE CUSTOMER DELIVERY ADDRESS */
export const updateCustomerAddress = createAsyncThunk(
  'address/updateCustomerAddress',
  async (addressData, { rejectWithValue }) => {
    try {
      const response = await api.post(
        '/public_app/update_customer_delivery_address',
        addressData
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || { message: 'Failed to update address' }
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

    // Wipe the persisted selection (e.g. on logout) so the next user doesn't
    // inherit the previous account's delivery address.
    clearSelectedAddress: (state) => {
      state.selectedAddress = null;
      state.addressList = [];
      state.address = null;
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

        // The API sometimes replies with just a status/id rather than the full
        // row, so merge the response over the payload we sent. That way the
        // newly added address is immediately usable as the selection.
        const responseAddress = action.payload?.data || action.payload;
        const savedAddress =
          responseAddress &&
          typeof responseAddress === 'object' &&
          !Array.isArray(responseAddress)
            ? { ...action.meta.arg, ...responseAddress }
            : { ...action.meta.arg };

        if (savedAddress) {
          state.address = savedAddress;

          // Add to list if not already exists. Some responses do not include
          // an id, so comparing undefined ids would incorrectly make every
          // newly added address look like the first one.
          const hasSavedAddressId =
            savedAddress.id !== undefined && savedAddress.id !== null;
          const exists = state.addressList.find(addr =>
            hasSavedAddressId
              ? String(addr.id) === String(savedAddress.id)
              : addr.full_address === savedAddress.full_address &&
                String(addr.customer_mobile_number) ===
                  String(savedAddress.customer_mobile_number) &&
                addr.address_type === savedAddress.address_type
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

      /* ================= UPDATE ADDRESS ================= */
      .addCase(updateCustomerAddress.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateCustomerAddress.fulfilled, (state, action) => {
        state.loading = false;

        const responseAddress = action.payload?.data || action.payload;
        const updatedAddress =
          responseAddress &&
          typeof responseAddress === 'object' &&
          !Array.isArray(responseAddress)
            ? { ...action.meta.arg, ...responseAddress }
            : { ...action.meta.arg };

        state.address = updatedAddress;
        state.addressList = state.addressList.map(address =>
          String(address.id) === String(updatedAddress.id)
            ? { ...address, ...updatedAddress }
            : address
        );
        state.selectedAddress = updatedAddress;
      })
      .addCase(updateCustomerAddress.rejected, (state, action) => {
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
        
        console.log('[addressSlice] Addresses fetched successfully');
        console.log('[addressSlice] Total addresses:', state.addressList.length);
        state.addressList.forEach((addr, index) => {
          console.log(`[addressSlice] Address ${index}:`, {
            id: addr.id,
            customer_mobile_number: addr.customer_mobile_number,
            customer_name: addr.customer_name,
          });
        });

        // Keep whatever the user picked (it survives restarts via redux-persist),
        // but refresh it from the server copy so edits show up. Only fall back to
        // the default/first address when nothing is selected, or when the
        // selected one no longer exists on the server.
        const selected = state.selectedAddress;
        const stillExists = selected
          ? state.addressList.find(
              (addr) => String(addr.id) === String(selected.id)
            ) ||
            // A just-added address may not have come back with a real id yet,
            // so fall back to matching on the address itself.
            state.addressList.find(
              (addr) =>
                !!selected.full_address &&
                addr.full_address === selected.full_address &&
                String(addr.customer_mobile_number) ===
                  String(selected.customer_mobile_number)
            )
          : null;

        if (stillExists) {
          state.selectedAddress = stillExists;
        } else if (state.addressList.length > 0) {
          const defaultAddress = state.addressList.find(
            (addr) => addr.is_default
          );

          state.selectedAddress =
            defaultAddress || state.addressList[0];
        } else {
          state.selectedAddress = null;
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

export const { selectAddress, clearAddressState, clearSelectedAddress } =
  addressSlice.actions;

export default addressSlice.reducer;
