/**
 * Cleans text coming from the CMS/API before it's rendered.
 *
 * Copy pasted into the admin panel often carries characters the app's font has
 * no glyph for - unpaired surrogates left over from an emoji, zero-width
 * joiners, line/paragraph separators, the replacement char. React Native draws
 * each of those as an empty box ("tofu"), e.g. "Fresh Cuts.[]Fair Prices.".
 *
 * They're replaced with a space rather than removed, because they usually sit
 * where a space belongs; runs of whitespace are then collapsed.
 */
export const cleanApiText = value => {
  if (typeof value !== 'string') {
    return value == null ? '' : value;
  }

  return (
    value
      // C0/C1 control characters (keep real newlines and tabs)
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/g, ' ')
      // Zero-width space/joiner/non-joiner, word joiner, BOM
      .replace(/[\u200B-\u200D\u2060\uFEFF]/g, ' ')
      // Line and paragraph separators
      .replace(/[\u2028\u2029]/g, ' ')
      // Emoji variation selectors left behind when the emoji itself is gone
      .replace(/[\uFE00-\uFE0F]/g, '')
      // The replacement character itself
      .replace(/\uFFFD/g, ' ')
      // Unpaired surrogates - half of an emoji that survived a bad encode
      .replace(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])/g, ' ')
      .replace(/(^|[^\uD800-\uDBFF])[\uDC00-\uDFFF]/g, '$1 ')
      // Non-breaking spaces behave oddly in layout; make them normal spaces
      .replace(/[\u00A0\u202F]/g, ' ')
      // Collapse the gaps we just created
      .replace(/[ \t]{2,}/g, ' ')
      .replace(/[ \t]+([.,!?;:])/g, '$1')
      .trim()
  );
};

/**
 * Capitalizes the first letter of a string.
 * Converts 'avocado' to 'Avocado', 'banana' to 'Banana', etc.
 */
export const capitalizeFirstLetter = value => {
  if (typeof value !== 'string' || value.length === 0) {
    return value || '';
  }
  return value.charAt(0).toUpperCase() + value.slice(1);
};

export default cleanApiText;
