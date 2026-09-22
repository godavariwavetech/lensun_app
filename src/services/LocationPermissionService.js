import {Platform, Linking} from 'react-native';
import {check, request, RESULTS, PERMISSIONS} from 'react-native-permissions';

/**
 * Location permission, with the same shape as NotificationsService so the
 * settings UI can treat the two identically.
 *
 * We ask for the "when in use" / fine location permission only - the app needs
 * the user's position to find the nearest warehouse and prefill an address, not
 * to track them in the background.
 */
const LOCATION_PERMISSION = Platform.select({
  ios: PERMISSIONS.IOS.LOCATION_WHEN_IN_USE,
  android: PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION,
});

const isEnabledStatus = status =>
  status === RESULTS.GRANTED || status === RESULTS.LIMITED;

// Whether location is currently allowed, without prompting the user.
export const checkLocationPermission = async () => {
  try {
    const status = await check(LOCATION_PERMISSION);
    return {enabled: isEnabledStatus(status), status};
  } catch (error) {
    console.error('Error checking location permission:', error);
    return {enabled: false, status: null};
  }
};

// Requests permission. The OS decides whether a prompt actually shows: if it
// has been permanently blocked this returns `blocked: true` with no UI, so the
// caller can send the user to the app's settings instead.
export const requestLocationPermission = async () => {
  try {
    const status = await request(LOCATION_PERMISSION);
    return {
      enabled: isEnabledStatus(status),
      blocked: status === RESULTS.BLOCKED,
      status,
    };
  } catch (error) {
    console.error('Error requesting location permission:', error);
    return {enabled: false, blocked: false, status: null};
  }
};

// Opens this app's settings page so the user can flip location back on.
export const openAppLocationSettings = async () => {
  try {
    await Linking.openSettings();
  } catch (error) {
    console.error('Error opening location settings:', error);
  }
};
