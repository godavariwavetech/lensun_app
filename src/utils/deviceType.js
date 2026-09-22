import {Platform} from 'react-native';

/**
 * device_type as the backend expects it.
 *
 * 0 = android, 1 = ios, 2 = website
 *
 * Kept as a named map rather than a bare number at the call site, so it's
 * obvious what's being sent and there's one place to change if the API adds a
 * platform.
 */
export const DEVICE_TYPE = {
  ANDROID: 0,
  IOS: 1,
  WEBSITE: 2,
};

/** The numeric device_type for the platform this app is running on. */
export const getDeviceType = () =>
  Platform.OS === 'ios' ? DEVICE_TYPE.IOS : DEVICE_TYPE.ANDROID;

export default getDeviceType;
