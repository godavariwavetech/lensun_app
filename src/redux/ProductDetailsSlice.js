// redux/ProductDetailsSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../utils/api'

// ===================== API CALL =====================
export const fetchProductDetails = createAsyncThunk(
  'productDetails/fetchProductDetails',
  async ( unique_code , { rejectWithValue }) => {
    try {
      const response = await api.post(
        '/public_app/getitemdetails',
        { unique_code }
      )
      // console.log(response,"??????/?///.")
      return response.data.data
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch product details'
      )
    }
  }
)

const ProductDetailsSlice = createSlice({
  name: 'productDetails',
  initialState: {
    loading: false,
    product: null,
    error: null,
  },
  reducers: {
    clearProductDetails: state => {
      state.product = null
      state.error = null
    },
  },
  extraReducers: builder => {
    builder
      // ===== PENDING =====
      .addCase(fetchProductDetails.pending, state => {
        state.loading = true
        state.error = null
      })

      // ===== SUCCESS =====
      .addCase(fetchProductDetails.fulfilled, (state, action) => {
        state.loading = false
        state.product = action.payload
        console.log(action.payload,"999999999999999999999999999")
      })

      // ===== FAILED =====
      .addCase(fetchProductDetails.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
  },
})

export const { clearProductDetails } = ProductDetailsSlice.actions
export default ProductDetailsSlice.reducer
