/**
 * Whether a product is sold out.
 *
 * Like `prebookingstatus` and `active_status`, this API's `sold_out` flag is
 * inverted: 0 = sold out, 1 = available. Verified against the web store
 * (`Number(sold_out) === 0`) and the getprebookingitems data. A missing/blank
 * value is treated as available.
 */
export const isSoldOutProduct = item => {
  const value = item?.sold_out;
  return (
    value != null && String(value).trim() !== '' && Number(value) === 0
  );
};