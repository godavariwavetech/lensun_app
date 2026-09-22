import notifee, { AndroidImportance, AndroidStyle } from '@notifee/react-native';
import messaging from '@react-native-firebase/messaging';
import { checkNotifications, requestNotifications, RESULTS } from 'react-native-permissions';

// react-native-permissions tracks the OS-level rationale state itself (it knows
// whether Android is still willing to show the dialog again, or has permanently
// suppressed it), unlike notifee's getNotificationSettings()/requestPermission()
// which on Android only ever reports AUTHORIZED/DENIED with no way to tell
// "can still ask" apart from "permanently blocked".
const isEnabledStatus = (status) => status === RESULTS.GRANTED || status === RESULTS.LIMITED;

// Whether notifications are currently allowed, without prompting the user.
export const checkNotificationPermission = async () => {
  try {
    const { status } = await checkNotifications();
    return { enabled: isEnabledStatus(status), status };
  } catch (error) {
    console.error('Error checking notification permission:', error);
    return { enabled: false, status: null };
  }
};

// Requests permission. The OS decides whether a prompt actually shows: not yet
// asked, or asked before but still eligible, shows the dialog; permanently
// blocked returns `blocked: true` with no UI, so callers can redirect the user
// to the app's notification settings.
export const requestNotificationPermission = async () => {
  try {
    const { status } = await requestNotifications(['alert', 'sound', 'badge']);
    return { enabled: isEnabledStatus(status), blocked: status === RESULTS.BLOCKED, status };
  } catch (error) {
    console.error('Error requesting notification permission:', error);
    return { enabled: false, blocked: false, status: null };
  }
};

// Opens the app's notification settings screen (Android) / app settings (iOS)
// so the user can enable notifications after blocking them.
export const openAppNotificationSettings = async () => {
  try {
    await notifee.openNotificationSettings();
  } catch (error) {
    console.error('Error opening notification settings:', error);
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

export const getFCMToken = async (onNotification) => {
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

    await notifee.displayNotification({
      title: remoteMessage?.notification?.title,
      body: remoteMessage?.notification?.body,
      android: {
        channelId: "default1",
        importance: AndroidImportance.HIGH,
      },
    });

    if (typeof onNotification === 'function') {
      onNotification(remoteMessage);
    }

  });

  return token;
};
