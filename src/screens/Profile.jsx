import {useNavigation, CommonActions, useFocusEffect} from '@react-navigation/native';
import React, {useCallback, useEffect, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  StatusBar,
  Linking,
  Modal,
  Alert,
  TouchableWithoutFeedback,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import {useSelector, useDispatch} from 'react-redux';
import LinearGradient from 'react-native-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {actionLogout} from '../redux/reducers/auth';
import {getProfile} from '../redux/profileSlice';
import ImagePreviewModal from '../components/ImagePreviewModal';
import { deleteAccount } from '../redux/deleteAccountSlice';
import {
  checkNotificationPermission,
  requestNotificationPermission,
  openAppNotificationSettings,
} from '../services/NotificationsService';

const GREEN = '#138A36';

const Profile = () => {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const [settingsVisible, setSettingsVisible] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  /* ===================== REDUX STATE ===================== */
  const profileUser = useSelector(state => state.profile?.user);
  console.log(profileUser,'>>>>>>>>>>>>>>>>>>>>>>???????')
  const authCustomer = useSelector(state => state.Auth?.customer);
  const {mobile} = useSelector(state => state.Auth);
  const customer = useSelector(state => state.Auth?.customer);
  
  const [imageModalVisible, setImageModalVisible] = useState(false);
  
  const customerId = customer?.id || customer?.customer_id;

  const customerData = profileUser || authCustomer;

  const customerName = customerData?.customer_name || 'Name';

  const customerEmail =
    customerData?.customer_email || customerData?.email || 'sachin@gmail.com';

  const customerMobile =
    customerData?.customer_mobile_number || mobile || '9965841257';

  const profileImage = customerData?.profile_image || null;

  const displayText = `+91 ${customerMobile} | ${customerEmail}`;

  //  const getProfile=useSelector(state=>state?.profile)
  //   console.log(getProfile,">>>>>>>>>>>>>>>>>>>>>>>>>>pppppppprrrrrrrrr")

  /* ===================== LOGOUT ===================== */
  const handleLogout = async () => {
    setSettingsVisible(false);
    await AsyncStorage.clear();
    dispatch(actionLogout());

    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{name: 'Login'}],
      }),
    );
  };

  useEffect(() => {
    console.log(customer,"customer>>>>>>>>>>>>>>>>>")
    dispatch(getProfile({customer_id:customerId}));
  }, [customerId, dispatch]);

  /* ===================== NOTIFICATION PERMISSION ===================== */
  // Re-check whenever the screen regains focus, e.g. after the user comes
  // back from the OS notification settings screen.
  useFocusEffect(
    useCallback(() => {
      let isActive = true;
      checkNotificationPermission().then(({enabled}) => {
        if (isActive) setNotificationsEnabled(enabled);
      });
      return () => {
        isActive = false;
      };
    }, []),
  );

  const handleNotificationsPress = async () => {
    if (notificationsEnabled) {
      Alert.alert(
        'Notifications',
        'Notifications are enabled. You can manage them from settings.',
        [
          {text: 'Open Settings', onPress: () => openAppNotificationSettings()},
          {text: 'Cancel', style: 'cancel'},
        ],
      );
      return;
    }

    const result = await requestNotificationPermission();
    setNotificationsEnabled(result.enabled);

    if (!result.enabled) {
      Alert.alert(
        'Notifications Disabled',
        'Please enable notifications in settings to get order updates and offers.',
        [
          {text: 'Open Settings', onPress: () => openAppNotificationSettings()},
          {text: 'Cancel', style: 'cancel'},
        ],
      );
    }
  };

  /* ===================== DELETE ACCOUNT ===================== */
  const handleDeleteAccount = () => {
    // setSettingsVisible(false);

    Alert.alert(
      'Delete Account',
      'Are you sure you want to delete your account?',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Delete',
          style: 'destructive',
          // onPress: async () => {
          //   await AsyncStorage.clear();
          //   dispatch(deleteAccount({customer_id:customerId}));
          //   navigation.navigate(
          //     CommonActions.reset({
          //       index: 0,
          //       routes: [{name: 'Login'}],
          //     }),
          //   );
          // },
          onPress:async()=>{
           const res= await dispatch(deleteAccount({customer_id:customerId}))
           console.log(res,">>>>>>>>>>>>>.res")
           if (res){
            navigation.navigate('Login')
           }
          }
        },
      ],
    );
  };

  /* ===================== NAVIGATION ITEM ===================== */
  const renderItem = (icon, title, onPress) => (
    <TouchableOpacity style={styles.item} onPress={onPress}>
      <View style={styles.itemLeft}>
        <Icon name={icon} size={20} color={GREEN} />
        <Text style={styles.itemText}>{title}</Text>
      </View>
      <Icon name="chevron-forward" size={18} color={GREEN} />
    </TouchableOpacity>
  );

  return (
    <>
      <ScrollView style={styles.container} showsVerticalScrobbuillIndicator={false}>
        {/* <StatusBar barStyle="light-content" backgroundColor="#0E8F2D" /> */}

        {/* ===================== HEADER ===================== */}
        <LinearGradient
          colors={['#A7DFB0', '#61C570', '#00A218']}
          start={{x: 0, y: 0}}
          end={{x: 0, y: 1}}
          style={styles.header}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => navigation.goBack()}>
            <Icon name="arrow-back" size={22} color="#fff" />
          </TouchableOpacity>

          <View style={styles.headerContent}>
            <View style={{flex: 1}}>
              <Text style={styles.name}>{customerName}</Text>
              <Text style={styles.subText}>{displayText}</Text>
            </View>

           <TouchableOpacity
  style={styles.avatarWrapper}
  activeOpacity={0.8}
  onPress={() => setImageModalVisible(true)}
>
  <Image
    source={
      profileImage
        ? { uri: profileImage }
        : require('../assets/avatar.png')
    }
    style={styles.avatar}
  />
</TouchableOpacity>
          </View>
        </LinearGradient>

        {/* ===================== GENERAL ===================== */}
        <Text style={styles.sectionTitle}>General</Text>
        <View style={styles.card}>
          {renderItem('person-outline', 'My Account', () =>
            navigation.navigate('ProfileScreen'),
          )}
          {renderItem('cube-outline', 'My Orders', () =>
            navigation.navigate('Myorders'),
          )}
          {renderItem('bookmark-outline', 'Saved Lists', () =>
            navigation.navigate('savedList'),
          )}
          {renderItem('heart-outline', 'Wishlist', () =>
            navigation.navigate('WishList'),
          )}
          {renderItem('location-outline', 'Address', () =>
            navigation.navigate('AddressList'),
          )}
          {renderItem(
            'notifications-outline',
            notificationsEnabled ? 'Notifications: On' : 'Notifications: Off',
            handleNotificationsPress,
          )}
        </View>

        {/* ===================== HELP & SUPPORT ===================== */}
        <Text style={styles.sectionTitle}>Help & Support</Text>
        <View style={styles.card}>
          {renderItem('headset-outline', 'Help & Support', () =>
            navigation.navigate('support'),
          )}
          {renderItem('information-circle-outline', 'About Us', () =>
            Linking.openURL('https://lensun.in/about-us'),
          )}
          {renderItem('document-text-outline', 'Terms & Conditions', () =>
            Linking.openURL('https://lensun.in/terms-of-use'),
          )}
          {renderItem('shield-checkmark-outline', 'Privacy Policy', () =>
            Linking.openURL('https://lensun.in/privacy-policy'),
          )}
          {renderItem('settings-outline', 'Settings', () =>
            setSettingsVisible(true),
          )}
        </View>

        <View style={{height: 40}} />
      </ScrollView>

      <ImagePreviewModal
  visible={imageModalVisible}
  imageUri={profileImage}
  onClose={() => setImageModalVisible(false)}
/>

      {/* ===================== BOTTOM SHEET MODAL ===================== */}
      <Modal
        transparent
        animationType="slide"
        visible={settingsVisible}
        onRequestClose={() => setSettingsVisible(false)}>
        <TouchableWithoutFeedback onPress={() => setSettingsVisible(false)}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback>
              <View style={styles.bottomSheet}>
                <View style={styles.dragBar} />

                <TouchableOpacity
                  style={styles.logoutBtn}
                  onPress={handleLogout}>
                  <Icon name="log-out-outline" size={20} color="#FF0000" />
                  <Text style={styles.logoutText}>Logout</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.deleteBtn}
                  onPress={handleDeleteAccount}>
                  <Icon name="trash-outline" size={20} color="#fff" />
                  <Text style={styles.deleteText}>Delete Account</Text>
                </TouchableOpacity>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </>
  );
};

export default Profile;

/* ===================== STYLES ===================== */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F4F4',
  },

  header: {
    paddingHorizontal: 16,
    paddingTop: 45,
    paddingBottom: 30,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },

  backBtn: {
    marginBottom: 10,
  },

  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  name: {
    color: '#fff',
    fontSize: 22,
    fontWeight: '700',
  },

  subText: {
    color: '#E8F5E9',
    fontSize: 13,
    marginVertical: 4,
  },

  avatarWrapper: {
    width: 95,
    height: 95,
    borderRadius: 50,
    backgroundColor: '#fff',
    padding: 4,
    marginLeft: 12,
  },

  avatar: {
    width: '100%',
    height: '100%',
    borderRadius: 50,
  },

  sectionTitle: {
    marginTop: 20,
    marginBottom: 8,
    marginHorizontal: 16,
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
  },

  card: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: GREEN,
    overflow: 'hidden',
  },

  item: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E8F5E9',
  },

  itemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },

  itemText: {
    fontSize: 15,
    color: '#222',
    fontWeight: '500',
  },

  /* ===== Bottom Sheet ===== */

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },

  bottomSheet: {
    backgroundColor: '#fff',
    padding: 20,
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
  },

  dragBar: {
    width: 50,
    height: 5,
    backgroundColor: '#ccc',
    borderRadius: 5,
    alignSelf: 'center',
    marginBottom: 20,
  },

  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F2DADA',
    paddingVertical: 15,
    borderRadius: 12,
    marginBottom: 12,
  },

  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FF2D2D',
    paddingVertical: 15,
    borderRadius: 12,
  },

  logoutText: {
    color: '#FF0000',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },

  deleteText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
});
