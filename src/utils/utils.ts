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
/**
 * Whether a product has been turned off in the admin dashboard.
 *
 * `active_status` is inverted like `sold_out` and `prebookingstatus`:
 * 0 = on/visible, 1 = turned off. `getitemslist` already drops these rows
 * server-side, but `specialofferproducts` returns them, so the Home tag rows
 * kept showing products that were switched off — with no SOLD OUT badge,
 * because a disabled product still carries `sold_out: 1`.
 *
 * A missing/blank value is treated as active: `getitemdetails` omits the
 * field entirely, and feeds without it must not blank the whole catalogue.
 */
export const isProductDisabled = item => {
  const value = item?.active_status;
  return value != null && String(value).trim() !== '' && Number(value) === 1;
};

/** Products fit to display: turned-off ones are hidden outright. */
export const filterActiveProducts = items =>
  (items || []).filter(item => !isProductDisabled(item));


/**
 * TEMPORARY debug helper: prints the status flags of every product whose name
 * matches `term`, so a dashboard toggle can be checked against what each feed
 * actually returned. Dev builds only; remove once the check is done.
 */
export const logProductStatus = (source: string, rows: any[], term = 'crab') => {
  if (!__DEV__) {
    return;
  }
  const matches = (rows || [])
    .filter(row => String(row?.item_name || '').toLowerCase().includes(term))
    .map(row => ({
      id: row.id,
      name: row.item_name,
      unique_code: row.unique_code,
      active_status: row.active_status,
      sold_out: row.sold_out,
    }));
  console.log(
    `[status:${term}] ${source}: ${matches.length} of ${(rows || []).length} rows`,
    matches,
  );
};


/**
 * Whether the green offer tag (top-left corner of a product card) is shown.
 *
 * `offer_tags_indication` is 0 = show the tag, anything else = hide it. Feeds
 * that don't carry the field at all (getitemslist, wishlist) keep the tag, so
 * only an explicit non-zero value hides it.
 */
export const showOfferTag = (item: any) => {
  const value = item?.offer_tags_indication;
  return value == null || String(value).trim() === '' || Number(value) === 0;
};
