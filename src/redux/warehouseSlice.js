import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../utils/api';

/* 🔹 THUNK */
export const fetchWarehouseDetails = createAsyncThunk(
  'warehouse/fetchWarehouseDetails',
  async ({ latitude, longitude }, { rejectWithValue }) => {
    try {
      const response = await api.post('/public_app/getwarehousedetails', {
        location_latitude: latitude,
        location_longitude: longitude,
      });

      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Unable to fetch warehouse details'
      );
    }
  }
);

/* 🔹 SLICE */
const warehouseSlice = createSlice({
  name: 'warehouse',
  initialState: {
    warehouses: [],   // ✅ object-friendly
    loading: false,
    error: null,
  },

  reducers: {
    clearWarehouses: state => {
      state.warehouses = null;
      state.error = null;
    },
  },

  extraReducers: builder => {
    builder
      .addCase(fetchWarehouseDetails.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchWarehouseDetails.fulfilled, (state, action) => {
        state.loading = false;
        console.log(action.payload,">>>>>>>>>>>>>>>>action.payload")
        state.warehouses = action.payload;

        
        console.log('Warehouse data+++++++++++++++++++++', action.payload);
      })
      .addCase(fetchWarehouseDetails.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearWarehouses } = warehouseSlice.actions;
export default warehouseSlice.reducer;
