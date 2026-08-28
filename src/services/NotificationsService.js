import notifee, { AndroidImportance, AndroidStyle } from '@notifee/react-native';
import messaging from '@react-native-firebase/messaging';
import { Platform } from 'react-native';

/**
 * Request notification permission (required on iOS, harmless on Android).
 * Returns true if permission is granted.
 */
export const requestNotificationPermission = async () => {
  try {
    if (Platform.OS === 'ios') {
      const authStatus = await messaging().requestPermission();
      const enabled =
        authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
        authStatus === messaging.AuthorizationStatus.PROVISIONAL;
      return enabled;
    }
    return true;
  } catch (error) {
    console.warn('requestNotificationPermission error:', error?.message);
    return false;
  }
};

export const setupNotificationHandlers = (navigation) => {

  // Foreground notifications
  messaging().onMessage(async remoteMessage => {
    console.log("Foreground Message:", remoteMessage);
    displayNotification(remoteMessage.notification);
  });

  // Background / quit notifications
  messaging().setBackgroundMessageHandler(async remoteMessage => {
    console.log("Background Message:", remoteMessage);
    displayNotification(remoteMessage.notification);
  });

  // Notification clicked when app is in background
  messaging().onNotificationOpenedApp(remoteMessage => {
    handleNotificationNavigation(remoteMessage.data, navigation);
  });

  // Notification clicked when app is killed
  messaging().getInitialNotification().then(remoteMessage => {
    if (remoteMessage) {
      handleNotificationNavigation(remoteMessage.data, navigation);
    }
  });
};

const displayNotification = async (notification) => {
  try {

    await notifee.createChannel({
      id: 'default4',
      name: 'Default Channel',
      importance: AndroidImportance.HIGH,
    });

    await notifee.displayNotification({
      title: notification?.title,
      body: notification?.body,
      android: {
        channelId: 'default4',
        importance: AndroidImportance.HIGH,
        color: '#065E2C',
        colorized: true,
        style: {
          type: AndroidStyle.BIGTEXT,
          text: notification?.body,
        },
        pressAction: {
          id: 'default',
        },
      },
      ios: {
        foregroundPresentationOptions: {
          badge: true,
          sound: true,
          banner: true,
          list: true,
        },
      },
    });

  } catch (error) {
    console.error('Error displaying notification:', error);
  }
};

const handleNotificationNavigation = (data, navigation) => {
  if (data?.type === 'order_update') {
    navigation.navigate('OrderDetails', { orderId: data.orderId });
  }
};

const DUMMY_FCM_TOKEN = 'dummy-fcm-token-placeholder';

export const fetchFCMToken = async (retries = 3, delayMs = 1000) => {

  return "Testtoken"
  // Ensure notification permission is granted (required on iOS)
  await requestNotificationPermission();

  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const token = await messaging().getToken();
      return token;
    } catch (error) {
      console.warn(`FCM token attempt ${attempt}/${retries} failed:`, error?.message);
      if (attempt < retries) {
        await new Promise(resolve => setTimeout(resolve, delayMs));
      }
    }
  }
  console.warn('Firebase unavailable — using dummy FCM token');
  return DUMMY_FCM_TOKEN;
};

export const getFCMToken = async () => {
  let token;
  try {
    token = await messaging().getToken();
    console.log("FCM TOKEN:", token);
  } catch (error) {
    console.warn('getFCMToken failed — using dummy token:', error?.message);
    token = DUMMY_FCM_TOKEN;
  }

  messaging().onMessage(async (remoteMessage) => {

    await notifee.createChannel({
      id: 'default1',
      name: 'Default Channel',
      importance: AndroidImportance.HIGH,
      sound: 'default',
      vibration: true,
    });

    console.log("Foreground Notification:", remoteMessage);

    await notifee.displayNotification({
      title: remoteMessage?.notification?.title,
      body: remoteMessage?.notification?.body,
      android: {
        channelId: "default1",
        importance: AndroidImportance.HIGH,
      },
    });

  });

  return token;
};