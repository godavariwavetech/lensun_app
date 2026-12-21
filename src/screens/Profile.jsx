import {useNavigation, CommonActions, useFocusEffect} from '@react-navigation/native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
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
  TouchableWithoutFeedback,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import {useSelector, useDispatch} from 'react-redux';
import LinearGradient from 'react-native-linear-gradient';
import {actionLogout} from '../redux/reducers/auth';
import {getProfile, clearProfile} from '../redux/profileSlice';
import {clearCart} from '../redux/CartSlice';
import {resetSavedCart} from '../redux/cartSaveSlice';
import {clearAddressState, clearSelectedAddress} from '../redux/addressSlice';
import ImagePreviewModal from '../components/ImagePreviewModal';
import { deleteAccount } from '../redux/deleteAccountSlice';
import {
  checkNotificationPermission,
  requestNotificationPermission,
  openAppNotificationSettings,
} from '../services/NotificationsService';
import {
  checkLocationPermission,
  requestLocationPermission,
  openAppLocationSettings,
} from '../services/LocationPermissionService';
import {AppAlert} from '../components/AppAlert';

const GREEN = '#138A36';

const Profile = () => {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const dispatch = useDispatch();
  const [settingsVisible, setSettingsVisible] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [locationEnabled, setLocationEnabled] = useState(false);

  /* ===================== REDUX STATE ===================== */
  const profileUser = useSelector(state => state.profile?.user);
  const authCustomer = useSelector(state => state.Auth?.customer);
  const {mobile} = useSelector(state => state.Auth);
  const customer = useSelector(state => state.Auth?.customer);
  
  const [imageModalVisible, setImageModalVisible] = useState(false);
  
  const customerId = customer?.id || customer?.customer_id;

  const customerData = profileUser || authCustomer;

  const customerName = customerData?.customer_name || 'Name';

  const customerEmail =
    customerData?.customer_email || customerData?.email || '';

  const customerMobile =
    customerData?.customer_mobile_number || mobile || '9965841257';

  const profileImage = customerData?.profile_image || null;

  const displayText = `+91 ${customerMobile} \n ${customerEmail}`;

  // Team members get a badge plus the teams they belong to
  // (team_names comes as a comma-separated string, e.g. "Sales,Warehouse")
  const isTeamMember = customerData?.customer_type === 'team_member';
  const teamNames = (customerData?.team_names || '')
    .split(',')
    .map(name => name.trim())
    .filter(Boolean);

  //  const getProfile=useSelector(state=>state?.profile)
  //   console.log(getProfile,">>>>>>>>>>>>>>>>>>>>>>>>>>pppppppprrrrrrrrr")

  /* ===================== LOGOUT ===================== */
  const handleLogout = () => {
    setSettingsVisible(false);
    dispatch(clearCart());
    dispatch(resetSavedCart());
    dispatch(clearProfile());
    dispatch(clearAddressState());
    dispatch(actionLogout());
    dispatch(clearSelectedAddress());

    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{name: 'Login'}],
      }),
    );
  };

  useEffect(() => {
    if (customerId) {
      dispatch(getProfile({customer_id: customerId}));
    }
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
      checkLocationPermission().then(({enabled}) => {
        if (isActive) setLocationEnabled(enabled);
      });
      return () => {
        isActive = false;
      };
    }, []),
  );

  const handleNotificationsPress = async () => {
    if (notificationsEnabled) {
      AppAlert.alert(
        'Notifications Are On',
        "You'll get order updates and offers. You can change this anytime in Settings.",
        [
          {text: 'Close', style: 'cancel'},
          {text: 'Open Settings', onPress: () => openAppNotificationSettings()},
        ],
        {type: 'info'},
      );
      return;
    }

    const result = await requestNotificationPermission();
    setNotificationsEnabled(result.enabled);

    if (!result.enabled) {
      AppAlert.alert(
        'Notifications Are Off',
        'Turn on notifications in Settings to get order updates and offers.',
        [
          {text: 'Not Now', style: 'cancel'},
          {text: 'Open Settings', onPress: () => openAppNotificationSettings()},
        ],
        {type: 'warning'},
      );
    }
  };

  const handleLocationPress = async () => {
    if (locationEnabled) {
      AppAlert.alert(
        'Location Is On',
        'We use your location to show nearby stores and prefill your delivery address. You can change this anytime in Settings.',
        [
          {text: 'Close', style: 'cancel'},
          {text: 'Open Settings', onPress: () => openAppLocationSettings()},
        ],
        {type: 'info'},
      );
      return;
    }

    const result = await requestLocationPermission();
    setLocationEnabled(result.enabled);

    if (!result.enabled) {
      AppAlert.alert(
        'Location Is Off',
        'Turn on location to see stores near you and fill your delivery address automatically.',
        [
          {text: 'Not Now', style: 'cancel'},
          {text: 'Open Settings', onPress: () => openAppLocationSettings()},
        ],
        {type: 'warning'},
      );
    }
  };

  /* ===================== DELETE ACCOUNT ===================== */
  const handleDeleteAccount = () => {
    // setSettingsVisible(false);

    AppAlert.alert(
      'Delete Your Account?',
      "Your account will be permanently deleted. This can't be undone.",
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
           if (res){
            navigation.dispatch(CommonActions.reset({index: 0, routes: [{name: 'HomeScreen'}]}));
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

  /* ===================== PERMISSION ROW ===================== */
  const renderPermission = (icon, title, description, enabled, onPress) => (
    <TouchableOpacity
      style={styles.permissionRow}
      activeOpacity={0.8}
      onPress={onPress}>
      <View
        style={[
          styles.permissionIcon,
          {backgroundColor: enabled ? '#E8F7EE' : '#F3F4F6'},
        ]}>
        <Icon name={icon} size={20} color={enabled ? GREEN : '#9CA3AF'} />
      </View>

      <View style={styles.permissionTextBox}>
        <Text style={styles.permissionTitle}>{title}</Text>
        <Text style={styles.permissionDescription}>{description}</Text>
      </View>

      <View
        style={[
          styles.permissionPill,
          enabled ? styles.permissionPillOn : styles.permissionPillOff,
        ]}>
        <Text
          style={[
            styles.permissionPillText,
            {color: enabled ? GREEN : '#6B7280'},
          ]}>
          {enabled ? 'On' : 'Off'}
        </Text>
      </View>
    </TouchableOpacity>
  );

  if (!authCustomer) {
    return (
      <View style={[styles.container, {alignItems: 'center', justifyContent: 'center'}]}>
        <Icon name="person-circle-outline" size={80} color={GREEN} />
        <Text style={{fontSize: 20, fontWeight: '700', color: '#000', marginTop: 16}}>
          You're not logged in
        </Text>
        <Text style={{fontSize: 14, color: '#666', marginTop: 8, textAlign: 'center', paddingHorizontal: 32}}>
          Login to access your orders, addresses, and more.
        </Text>
        <TouchableOpacity
          onPress={() => navigation.navigate('Login')}
          style={{
            backgroundColor: GREEN,
            paddingHorizontal: 40,
            paddingVertical: 14,
            borderRadius: 14,
            marginTop: 24,
          }}>
          <Text style={{color: '#fff', fontSize: 16, fontWeight: '700'}}>Login / Sign Up</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <>
      <ScrollView style={styles.container} showsVerticalScrobbuillIndicator={false}>
        <StatusBar barStyle="light-content" backgroundColor="#F4F4F4" />

        {/* ===================== HEADER ===================== */}
        <LinearGradient
          colors={['#A7DFB0', '#61C570', '#00A218']}
          start={{x: 0, y: 0}}
          end={{x: 0, y: 1}}
          style={styles.headerGradient}>
          {/* Padding lives on this inner View: on iOS (New Architecture) the
              gradient layer is drawn inside its own padding, which left a
              grey band around the header and clipped the avatar. */}
          <View style={[styles.header, {paddingTop: insets.top}]}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => navigation.goBack()}>
            <Icon name="arrow-back" size={22} color="#fff" />
          </TouchableOpacity>

          <View style={styles.headerContent}>
            <View style={{flex: 1}}>
              <View style={styles.nameRow}>
                <Text style={styles.name} numberOfLines={1}>
                  {customerName}
                </Text>
                {isTeamMember && (
                  <Icon
                    name="checkmark-circle"
                    size={20}
                    color="#FFC107"
                    style={styles.verifiedIcon}
                  />
                )}
              </View>
              <Text style={styles.subText}>{displayText}</Text>

              {isTeamMember && (
                <View style={styles.teamRow}>
                  <View style={styles.teamBadge}>
                    <Icon name="star" size={10} color="#5D4000" />
                    <Text style={styles.teamBadgeText}>TEAM MEMBER</Text>
                  </View>

                  {teamNames.map((teamName, index) => (
                    <View key={`${teamName}-${index}`} style={styles.teamChip}>
                      <Text style={styles.teamChipText}>{teamName}</Text>
                    </View>
                  ))}
                </View>
              )}
            </View>

            <TouchableOpacity
              style={styles.avatarWrapper}
              activeOpacity={0.8}
              onPress={() => setImageModalVisible(true)}>
              <Image
                source={
                  profileImage
                    ? {uri: profileImage}
                    : require('../assets/avatar.png')
                }
                style={styles.avatar}
              />
            </TouchableOpacity>
          </View>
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

                <Text style={styles.sheetTitle}>Settings</Text>

                {/* ============ PERMISSIONS ============ */}
                <Text style={styles.sheetSectionTitle}>Permissions</Text>

                {renderPermission(
                  'notifications-outline',
                  'Notifications',
                  'Order updates and offers',
                  notificationsEnabled,
                  handleNotificationsPress,
                )}

                {renderPermission(
                  'location-outline',
                  'Location',
                  'Nearby stores and address autofill',
                  locationEnabled,
                  handleLocationPress,
                )}

                <View style={styles.sheetDivider} />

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

  headerGradient: {
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },

  header: {
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 30,
  },

  backBtn: {
    marginBottom: 10,
  },

  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  name: {
    flexShrink: 1, // leave room for the verified tick on long names
    color: '#fff',
    fontSize: 22,
    fontWeight: '700',
  },

  subText: {
    color: '#E8F5E9',
    fontSize: 13,
    marginVertical: 4,
  },

  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  verifiedIcon: {
    marginLeft: 6,
  },

  // Team badge + team names on one wrapping row under the contact line
  teamRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
  },

  teamBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FFC107',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },

  teamBadgeText: {
    color: '#5D4000',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.6,
  },

  teamChip: {
    backgroundColor: '#fff',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 6,
  },

  teamChipText: {
    color: GREEN,
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'capitalize',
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
    marginBottom: 16,
  },

  sheetTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 14,
  },

  sheetSectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#9CA3AF',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    marginBottom: 8,
  },

  sheetDivider: {
    height: 1,
    backgroundColor: '#EEF0F2',
    marginTop: 14,
    marginBottom: 18,
  },

  permissionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },

  permissionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },

  permissionTextBox: {
    flex: 1,
  },

  permissionTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111827',
  },

  permissionDescription: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },

  permissionPill: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 12,
  },

  permissionPillOn: {
    backgroundColor: '#E8F7EE',
  },

  permissionPillOff: {
    backgroundColor: '#F3F4F6',
  },

  permissionPillText: {
    fontSize: 12,
    fontWeight: '700',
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
