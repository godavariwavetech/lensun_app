import api from '../utils/api';

/**
 * Supplies the Google Maps API key used by the geocoding / Places requests.
 *
 * The key comes from the backend (`/public_app/getmapkeys`) rather than being
 * compiled into the bundle, so it can be rotated server-side without shipping
 * an app update - and so it isn't sitting in plain text in the source.
 *
 * Cached for the life of the process, with concurrent callers sharing one
 * request: the address screen fires geocode + autocomplete + place-details
 * calls in quick succession and they shouldn't each fetch the key.
 */
let cachedKey = null;
let inFlightRequest = null;

export const getMapKey = async () => {
  if (cachedKey) {
    return cachedKey;
  }
  if (inFlightRequest) {
    return inFlightRequest;
  }

  inFlightRequest = api
    .get('/public_app/getmapkeys')
    .then(response => {
      const key = response?.data?.data?.[0]?.map_key || null;
      cachedKey = key;
      return key;
    })
    .catch(error => {
      console.error('Error fetching map key:', error?.message || error);
      return null;
    })
    .finally(() => {
      inFlightRequest = null;
    });

  return inFlightRequest;
};

/**
 * Fire-and-forget warm-up, so the first map/geocode call doesn't wait on this
 * round trip. Safe to call more than once.
 */
export const primeMapKey = () => {
  getMapKey();
};

export default getMapKey;
