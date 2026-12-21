import { Platform, PermissionsAndroid, Linking } from 'react-native';
import Geolocation from 'react-native-geolocation-service';
import {AppAlert} from '../components/AppAlert';

/**
 * Configuration for location requests
 */
const HIGH_ACCURACY_OPTIONS = {
  enableHighAccuracy: true,
  timeout: 15000, // Wait 15s for high accuracy
  maximumAge: 10000,
};

const LOW_ACCURACY_OPTIONS = {
  enableHighAccuracy: false,
  timeout: 10000, // Wait 10s for coarse location
  maximumAge: 10000,
};

class LocationService {
  /**
   * Request Location Permissions
   * handles both iOS and Android logic
   */
  async requestPermission() {
    if (Platform.OS === 'ios') {
      // Callers overlap on first launch (Home's locateMe + the "Deliver to"
      // label). The native module keeps a single pending resolver, so a second
      // concurrent requestAuthorization replaces the first and that promise
      // never settles - leaving the label on "Locating..." for guests. Share
      // one in-flight request instead.
      if (!this.iosPermissionRequest) {
        this.iosPermissionRequest = Geolocation.requestAuthorization('whenInUse')
          .then(auth => auth === 'granted')
          .finally(() => {
            this.iosPermissionRequest = null;
          });
      }
      return this.iosPermissionRequest;
    }

    if (Platform.OS === 'android') {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        {
          title: 'Location Permission',
          message: 'We need access to your location to show local news.',
          buttonNeutral: 'Ask Me Later',
          buttonNegative: 'Cancel',
          buttonPositive: 'OK',
        }
      );
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    }

    return false;
  }

  /**
   * Get Current Location
   * Strategy: Try High Accuracy first -> Fail -> Try Low Accuracy
   */
  getLocation() {
    return new Promise(async (resolve, reject) => {
      // 1. Check/Request Permissions first
      const hasPermission = await this.requestPermission();
      
      if (!hasPermission) {
        AppAlert.alert(
          'Location Access Needed',
          'Please allow location access in Settings so we can show stores near you and deliver to the right address.',
          [
            { text: 'Not Now', style: 'cancel' },
            { text: 'Open Settings', onPress: () => Linking.openSettings() },
          ],
          { type: 'warning' }
        );
        return reject(new Error('PERMISSION_DENIED'));
      }

      // 2. Attempt 1: High Accuracy
      Geolocation.getCurrentPosition(
        (position) => {
          resolve(position);
        },
        (error) => {
          console.warn(`High accuracy failed (${error.code}): ${error.message}`);
          
          // 3. Attempt 2: Low Accuracy (Fallback)
          this.getLowAccuracyLocation(resolve, reject);
        },
        HIGH_ACCURACY_OPTIONS
      );
    });
  }

  /**
   * Same as getLocation(), but never prompts with an alert when permission is
   * missing - it just rejects. For background/best-effort callers (e.g. the
   * "Deliver to" label) that shouldn't nag the user with a popup.
   */
  getLocationSilently() {
    return new Promise(async (resolve, reject) => {
      const hasPermission = await this.requestPermission();

      if (!hasPermission) {
        return reject(new Error('PERMISSION_DENIED'));
      }

      Geolocation.getCurrentPosition(
        position => resolve(position),
        () => this.getLowAccuracyLocation(resolve, reject),
        HIGH_ACCURACY_OPTIONS
      );
    });
  }

  /**
   * Helper for Low Accuracy Fallback
   */
  getLowAccuracyLocation(resolve, reject) {
    Geolocation.getCurrentPosition(
      (position) => {
        resolve(position);
      },
      (error) => {
        console.error(`Low accuracy failed (${error.code}): ${error.message}`);
        reject(error);
      },
      LOW_ACCURACY_OPTIONS
    );
  }
}

export default new LocationService();