import notifee, { AndroidImportance, AndroidStyle } from '@notifee/react-native';
import messaging from '@react-native-firebase/messaging';
import { getApp } from '@react-native-firebase/app';

const app = getApp();

export const setupNotificationHandlers = (navigation) => {

  // Foreground notifications
  messaging(app).onMessage(async remoteMessage => {
    console.log("Foreground Message:", remoteMessage);
    displayNotification(remoteMessage.notification);
  });

  // Background / quit notifications
  messaging(app).setBackgroundMessageHandler(async remoteMessage => {
    console.log("Background Message:", remoteMessage);
    displayNotification(remoteMessage.notification);
  });

  // Notification clicked when app is in background
  messaging(app).onNotificationOpenedApp(remoteMessage => {
    handleNotificationNavigation(remoteMessage.data, navigation);
  });

  // Notification clicked when app is killed
  messaging(app).getInitialNotification().then(remoteMessage => {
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

export const fetchFCMToken = async () => {
  try {
    const token = await messaging(app).getToken();
    return token;
  } catch (error) {
    console.error('Error getting FCM token:', error);
    return null;
  }
};

export const getFCMToken = async () => {

  const token = await messaging(app).getToken();
  console.log("FCM TOKEN:", token);

  messaging(app).onMessage(async (remoteMessage) => {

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