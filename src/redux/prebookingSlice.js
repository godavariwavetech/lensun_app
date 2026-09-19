import {createSlice, createAsyncThunk} from '@reduxjs/toolkit';
import api from '../utils/api';
import {removeCartItemsByUniqueCode} from './CartSlice';
import {AppAlert} from '../components/AppAlert';
import {isSoldOutProduct} from '../utils/utils';

// sold_out: 0 = sold out in this API (matches the web store), so sold-out
// items are the ones with sold_out === 0.
export const isPrebookingSoldOut = isSoldOutProduct;

/* ===================== API CALL ===================== */
// This response is ~270KB of JSON (190+ items x 51 fields). Home, Cart and the
// Pre-Booking screen all ask for it, so without a guard the same payload was
// downloaded and parsed several times per session.
const FRESH_FOR_MS = 5 * 60 * 1000;

export const fetchPrebookingItems = createAsyncThunk(
  'prebooking/fetchPrebookingItems',
  async (_, {rejectWithValue, dispatch, getState}) => {
    try {
      const response = await api.post('/public_app/getprebookingitems', {});
      const items = response?.data?.data || [];
      // Sold-out items can't be ordered: drop them from the cart if present
      const soldOutCodes = new Set(
        items.filter(isPrebookingSoldOut).map(item => item.unique_code),
      );
      const removed = (getState()?.cart?.items || []).filter(cartItem =>
        soldOutCodes.has(cartItem.unique_code),
      );
      if (removed.length) {
        dispatch(removeCartItemsByUniqueCode([...soldOutCodes]));
        const names = [...new Set(removed.map(i => i.name || i.item_name))];
        AppAlert.alert(
          'Some Items Are Sold Out',
          `${names.join(', ')} ${
            names.length === 1 ? 'is' : 'are'
          } no longer available and ${
            names.length === 1 ? 'has' : 'have'
          } been removed from your cart.`,
          undefined,
          {type: 'warning'},
        );
      }

      return items;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  },
  {
    // Pass `{force: true}` (pull-to-refresh) to bypass the freshness window.
    condition: (arg, {getState}) => {
      if (arg?.force) {
        return true;
      }
      const {items, lastFetchedAt} = getState()?.prebooking || {};
      if (!items?.length || !lastFetchedAt) {
        return true;
      }
      return Date.now() - lastFetchedAt > FRESH_FOR_MS;
    },
  }
);

/* ===================== SLICE ===================== */
const prebookingSlice = createSlice({
  name: 'prebooking',
  initialState: {
    items: [],
    loading: false,
    error: null,
    lastFetchedAt: null,
  },
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(fetchPrebookingItems.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPrebookingItems.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
        state.lastFetchedAt = Date.now();
      })
      .addCase(fetchPrebookingItems.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default prebookingSlice.reducer;
