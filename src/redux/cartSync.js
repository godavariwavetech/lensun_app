import {createAsyncThunk} from '@reduxjs/toolkit';
import api from '../utils/api';
import {setCartItems} from './CartSlice';
import {AppAlert} from '../components/AppAlert';
import {isProductDisabled, isSoldOutProduct} from '../utils/utils';

/**
 * Cart lines are a snapshot taken at "Add to cart" time, and the cart is
 * persisted to storage, so a line could sit there for days while the product
 * behind it changed price, went out of stock or was withdrawn. Nothing ever
 * refreshed it, so the cart (and the order placed from it) could be priced
 * from stale data.
 *
 * This re-reads the catalogue and reconciles every line against it:
 *   - price / MRP / discount are copied from the live row;
 *   - a line whose product is sold out, turned off or gone from the catalogue
 *     is dropped, and the user is told which ones and why.
 *
 * Matching is by `id`, which is the row the cart line actually refers to:
 * variants are separate rows in the same table sharing one unique_code
 * (VEG-002 -> id 39 "Potato 1 kg", id 40 "Potato 2 kg"), so matching on
 * unique_code would price a line from the wrong variant. unique_code is only
 * a fallback for older cart lines saved without a usable id.
 */

/** Price fields worth refreshing; everything else on the line is left alone. */
const refreshPrice = (item, fresh) => {
  const sellingPrice = Number(fresh.selling_price);
  // Some catalogue rows carry selling_price "0"; useAddToCart refuses to add
  // those at all, so treat a non-positive price as missing data and keep what
  // the line already had rather than zeroing out the cart total.
  const price = sellingPrice > 0 ? sellingPrice : Number(item.price) || 0;
  const actualPrice = Number(fresh.actual_price);

  return {
    ...item,
    price,
    selling_price: sellingPrice > 0 ? fresh.selling_price : item.selling_price,
    actual_price: actualPrice > 0 ? fresh.actual_price : item.actual_price,
    discount_amount: fresh.discount_amount ?? item.discount_amount,
    discount_percentage: fresh.discount_percentage ?? item.discount_percentage,
    gst_amount: fresh.gst_amount ?? item.gst_amount,
    cgst: fresh.cgst ?? item.cgst,
    sgst: fresh.sgst ?? item.sgst,
    igst: fresh.igst ?? item.igst,
    sold_out: fresh.sold_out,
    active_status: fresh.active_status,
    totalPrice: price * (Number(item.quantity) || 1),
  };
};

export const syncCartWithCatalogue = createAsyncThunk(
  'cart/syncWithCatalogue',
  async (_, {getState, dispatch}) => {
    const items = getState()?.cart?.items || [];
    const disabledIds = new Set(getState()?.specialTags?.disabledProductIds || []);
    if (!items.length) {
      return {removed: [], repriced: 0};
    }

    // getitemslist already drops sold-out and turned-off rows server-side, so
    // absence from it is itself the signal. getprebookingitems keeps sold-out
    // rows, which lets a pre-booking line be removed for the right reason.
    const [listResult, prebookingResult] = await Promise.allSettled([
      api.post('/public_app/getitemslist', {
        category_id: '',
        sub_category_id: '',
        item_ids: '',
      }),
      api.post('/public_app/getprebookingitems', {}),
    ]);

    const rows = [
      ...(listResult.status === 'fulfilled'
        ? listResult.value?.data?.data || []
        : []),
      ...(prebookingResult.status === 'fulfilled'
        ? prebookingResult.value?.data?.data || []
        : []),
    ];

    // Both requests failed: say nothing and change nothing. Emptying a cart
    // because the network was down would be far worse than stale prices.
    if (!rows.length) {
      return {removed: [], repriced: 0};
    }

    const byId = new Map();
    // A unique_code can cover several rows (the variants of one product), so
    // this map is only safe to read when the code resolves to exactly one row.
    const byCode = new Map();
    rows.forEach(row => {
      const id = String(row?.id ?? '');
      const code = String(row?.unique_code ?? '');
      // getitemslist rows win over pre-booking ones for the same key.
      if (id && !byId.has(id)) {
        byId.set(id, row);
      }
      if (code) {
        const seen = byCode.get(code);
        if (!seen) {
          byCode.set(code, row);
        } else if (String(seen.id) !== id) {
          byCode.set(code, 'ambiguous');
        }
      }
    });

    // A line that carries an id must match that exact row. Falling back to
    // unique_code here would reprice it from a sibling variant: a cart line
    // for the withdrawn "Potato 1 kg" (id 39) would silently pick up the
    // price of "Potato 2 kg" (id 40) instead of being removed.
    const findFresh = item => {
      const id = String(item?.id ?? '');
      if (id) {
        return byId.get(id) || null;
      }
      const match = byCode.get(String(item?.unique_code ?? ''));
      return match && match !== 'ambiguous' ? match : null;
    };

    const kept = [];
    const removed = [];
    let repriced = 0;

    items.forEach(item => {
      const fresh = findFresh(item);

      if (!fresh) {
        removed.push({item, reason: 'unavailable'});
        return;
      }
      if (isProductDisabled(fresh) || disabledIds.has(String(item?.id))) {
        removed.push({item, reason: 'unavailable'});
        return;
      }
      if (isSoldOutProduct(fresh)) {
        removed.push({item, reason: 'soldOut'});
        return;
      }

      const updated = refreshPrice(item, fresh);
      if (updated.price !== item.price) {
        repriced += 1;
      }
      kept.push(updated);
    });

    if (removed.length || repriced) {
      dispatch(setCartItems(kept));
    }

    if (removed.length) {
      const names = [
        ...new Set(removed.map(r => r.item?.name || r.item?.item_name)),
      ].filter(Boolean);
      const allSoldOut = removed.every(r => r.reason === 'soldOut');
      AppAlert.alert(
        allSoldOut ? 'Some Items Are Sold Out' : 'Some Items Are Unavailable',
        `${names.join(', ')} ${names.length === 1 ? 'is' : 'are'} no longer ${
          allSoldOut ? 'in stock' : 'available'
        } and ${
          names.length === 1 ? 'has' : 'have'
        } been removed from your cart. Please review your order and place it again.`,
        undefined,
        {type: 'warning'},
      );
    } else if (repriced) {
      AppAlert.alert(
        'Prices Updated',
        `${repriced === 1 ? 'An item' : `${repriced} items`} in your cart ${
          repriced === 1 ? 'has' : 'have'
        } changed price. Your total has been updated - please review it and place your order again.`,
        undefined,
        {type: 'warning'},
      );
    }

    return {removed: removed.map(r => r.reason), repriced};
  },
);

export default syncCartWithCatalogue;
