import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../utils/api';
import { filterActiveProducts, isProductDisabled, logProductStatus } from '../utils/utils';

/* ===================== API CALL ===================== */
// ~380KB of JSON (34 tag groups, 260+ items x 51 fields). HomeScreen prefetches
// it and Home re-requests on mount, so a freshness window stops the same
// payload being downloaded and parsed twice within seconds.
const FRESH_FOR_MS = 5 * 60 * 1000;

export const fetchSpecialTagItems = createAsyncThunk(
  'specialTags/fetchSpecialTagItems',
  // Accepts either a bare category id (Home's per-category refetch) or an
  // options object like `{force: true}` (pull-to-refresh) — never both at
  // once, so normalize here rather than overloading a single positional arg.
  async (arg, { rejectWithValue, fulfillWithValue }) => {
    const category_id = arg && typeof arg === 'object' ? arg.categoryId : arg;
    // console.log("object>>>>>>>>>>>>>>>>>>>>>>>>>")
    try {
      const response = await api.post('/public_app/appspecialofferproducts', {
        category_id: category_id || '',
      });
      // console.log(response,"''''''''''''''''''''''''''''''''''''''''''''''''''''''''''''''''''''''''''''''''")
      // Unlike getitemslist, this endpoint returns products that have been
      // turned off in the dashboard (active_status: 1), so drop them here —
      // every consumer of specialTagsData then gets the filtered catalogue.
      const groups = response.data.data || {}; // { "Best Sellers": [], ... }
      logProductStatus('specialofferproducts (Home)', Object.values(groups).flat());

      // The filtered rows are gone from the store, but this is the only feed
      // that reports a turned-off product at all (getitemdetails, search and
      // the reorder payloads carry no active_status), so remember their ids to
      // refuse them at add-to-cart, on the details page and at checkout.
      const disabledIds = [
        ...new Set(
          Object.values(groups)
            .flat()
            .filter(isProductDisabled)
            .map(product => String(product.id)),
        ),
      ];

      // Search rows carry only unique_code (no id), so keep the codes too.
      // unique_code is shared between variants of one product, so a code is
      // only listed when no ACTIVE row uses it - otherwise hiding it would
      // also hide the variant that is still on sale.
      const allProducts = Object.values(groups).flat();
      const activeCodes = new Set(
        allProducts
          .filter(product => !isProductDisabled(product))
          .map(product => String(product.unique_code)),
      );
      const disabledCodes = [
        ...new Set(
          allProducts
            .filter(isProductDisabled)
            .map(product => String(product.unique_code))
            .filter(code => !activeCodes.has(code)),
        ),
      ];

      return fulfillWithValue(
        Object.fromEntries(
          Object.entries(groups).map(([tag, products]) => [
            tag,
            filterActiveProducts(products),
          ]),
        ),
        { disabledIds, disabledCodes },
      );
    } catch (error) {
        // console.log(error,"llllll")
      return rejectWithValue(
        error.response?.data || error.message
      );
    }
  },
  {
    // Pass `{force: true}` (pull-to-refresh) to bypass the freshness window.
    condition: (arg, { getState }) => {
      const force = arg && typeof arg === 'object' ? arg.force : false;
      if (force) {
        return true;
      }
      const { specialTagsData, lastFetchedAt } = getState()?.specialTags || {};
      if (!lastFetchedAt || !Object.keys(specialTagsData || {}).length) {
        return true;
      }
      return Date.now() - lastFetchedAt > FRESH_FOR_MS;
    },
  }
);

/* ===================== SLICE ===================== */
const specialTagsSlice = createSlice({
  name: 'specialTags',
  initialState: {
    trendingOffers: [],
    bestSellers: [],
          specialTagsData:{},

    loading: false,
    error: null,
    lastFetchedAt: null,
    // ids of products turned off in the dashboard (active_status: 1)
    disabledProductIds: [],
    disabledProductCodes: [],
  },
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(fetchSpecialTagItems.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSpecialTagItems.fulfilled, (state, action) => {
        state.loading = false;
        // console.log(action.payload,"paaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaayyyyyyyyyyyyyyyyyloadddddddddddddddddd")

        // ✅ CORRECT KEYS FROM API

          state.specialTagsData=action.payload

        state.bestSellers =
          action.payload?.['Best Sellers'] || [];
          // console.log(state.bestSellers,"//////////////////////////////////////")

        state.trendingOffers =
          action.payload?.['Trending Offers'] || [];

        state.disabledProductIds = action.meta?.disabledIds || [];
        state.disabledProductCodes = action.meta?.disabledCodes || [];
        state.lastFetchedAt = Date.now();
      })
      .addCase(fetchSpecialTagItems.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

// Stable empty array so selectors don't return a new [] on every call.
const NO_IDS = [];
export const selectDisabledProductIds = state =>
  state?.specialTags?.disabledProductIds || NO_IDS;

export const selectDisabledProductCodes = state =>
  state?.specialTags?.disabledProductCodes || NO_IDS;

export default specialTagsSlice.reducer;
