import {useEffect, useState} from 'react';
import {useSelector} from 'react-redux';
import LocationService from '../utils/LocationService';
import {getMapKey} from '../services/MapKeyService';

// Cached for the session: the label shouldn't re-geocode on every screen that
// shows it, and the device isn't going to move far between Home and Cart.
let cachedCurrentLocation = null;
let inFlightRequest = null;

const reverseGeocode = async (latitude, longitude) => {
  const mapKey = await getMapKey();
  if (!mapKey) {
    return null;
  }

  const response = await fetch(
    `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${mapKey}`,
  );
  const data = await response.json();

  const result = data?.results?.[0];
  if (!result) {
    return null;
  }

  // Prefer a short, recognisable name (locality/suburb) for the bold line,
  // and keep the full formatted address for the line underneath.
  const components = result.address_components || [];
  const pick = type =>
    components.find(component => component.types?.includes(type))?.long_name;

  const area =
    pick('sublocality_level_1') ||
    pick('sublocality') ||
    pick('locality') ||
    pick('administrative_area_level_2');

  return {
    area: area || 'Current location',
    fullAddress: result.formatted_address,
  };
};

const fetchCurrentLocationLabel = () => {
  if (cachedCurrentLocation) {
    return Promise.resolve(cachedCurrentLocation);
  }
  if (inFlightRequest) {
    return inFlightRequest;
  }

  inFlightRequest = LocationService.getLocationSilently()
    .then(position =>
      reverseGeocode(
        position?.coords?.latitude,
        position?.coords?.longitude,
      ),
    )
    .then(result => {
      cachedCurrentLocation = result;
      return result;
    })
    .catch(() => null)
    .finally(() => {
      inFlightRequest = null;
    });

  return inFlightRequest;
};

/**
 * Supplies the two lines of the "Deliver to" header.
 *
 * With a saved address selected it just echoes that. With none - a brand new
 * user, or one who hasn't added an address yet - it falls back to the device's
 * current location so the header says something real instead of "Deliver to"
 * followed by a blank line. If location is unavailable or denied, it prompts
 * the user to add an address rather than showing nothing.
 *
 * @returns {{title: string, subtitle: string, isCurrentLocation: boolean, loading: boolean}}
 */
export const useDeliveryLabel = () => {
  const selectedAddress = useSelector(state => state?.address?.selectedAddress);
  const [currentLocation, setCurrentLocation] = useState(cachedCurrentLocation);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (selectedAddress?.full_address || cachedCurrentLocation) {
      return;
    }

    let active = true;
    setLoading(true);

    fetchCurrentLocationLabel().then(result => {
      if (active) {
        setCurrentLocation(result);
        setLoading(false);
      }
    });

    return () => {
      active = false;
    };
  }, [selectedAddress?.full_address]);

  if (selectedAddress?.full_address) {
    return {
      title: selectedAddress.address_type || 'Delivery address',
      subtitle: selectedAddress.full_address,
      isCurrentLocation: false,
      loading: false,
    };
  }

  if (currentLocation) {
    return {
      title: currentLocation.area,
      subtitle: currentLocation.fullAddress,
      isCurrentLocation: true,
      loading: false,
    };
  }

  if (loading) {
    return {
      title: 'Locating...',
      subtitle: 'Finding your current location',
      isCurrentLocation: false,
      loading: true,
    };
  }

  return {
    title: 'Set your address',
    subtitle: 'Tap to add a delivery address',
    isCurrentLocation: false,
    loading: false,
  };
};

export default useDeliveryLabel;
