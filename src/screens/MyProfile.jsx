import React, {useEffect, useState, useCallback} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  TextInput,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
  StatusBar,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {useDispatch, useSelector} from 'react-redux';
import {useNavigation} from '@react-navigation/native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {launchImageLibrary} from 'react-native-image-picker';
import {
  updateProfile,
  clearProfileStatus,
  getProfile,
} from '../redux/profileSlice';
import {updateCustomer, customerLogin, actionLogout} from '../redux/reducers/auth';
import {clearCart} from '../redux/CartSlice';
import {resetSavedCart} from '../redux/cartSaveSlice';
import {clearProfile} from '../redux/profileSlice';
import {clearAddressState} from '../redux/addressSlice';
import {CommonActions} from '@react-navigation/native';
import {Calendar} from 'react-native-calendars';
import Modal from 'react-native-modal';
import ImagePreviewModal from '../components/ImagePreviewModal';
import {
  KeyboardAvoidingView,
  Keyboard,
  TouchableWithoutFeedback,
  Platform,
} from 'react-native';
import {AppAlert} from '../components/AppAlert';

const GREEN = '#58A773';

const InputField = ({
  label,
  icon,
  value,
  onChangeText,
  editable = true,
  isDisabled = false,
  ...props
}) => (
  <View style={styles.fieldContainer}>
    <Text style={styles.label}>{label}</Text>
    <View style={[styles.inputBox, isDisabled && {backgroundColor: '#E0E0E0'}]}>
      <Ionicons name={icon} size={20} color="#999" />
      <TextInput
        style={styles.input}
        value={value}
        editable={editable}
        onChangeText={onChangeText}
        placeholderTextColor="#999"
        {...props}
      />
    </View>
  </View>
);

const ProfileScreen = () => {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const dispatch = useDispatch();

  const {user, loading, success, error} = useSelector(state => state.profile);
  const customer = useSelector(state => state.Auth?.customer);
  const authMobile = useSelector(state => state.Auth?.mobile);

  const locationId = useSelector(
    state =>
      state?.warehouse?.warehouses?.[0]?.location_id ||
      state?.warehouse?.warehouses?.[0]?.id,
  );

  const customerId = customer?.id || customer?.customer_id;

  /* ================= STATE ================= */

  const [name, setName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [email, setEmail] = useState('');
  const [dob, setDob] = useState(null);

  const [imageUri, setImageUri] = useState('');
  const [imageBase64, setImageBase64] = useState('');
  const [imageChanged, setImageChanged] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);
  const [imageKey, setImageKey] = useState(Date.now());
  const [imageModalVisible, setImageModalVisible] = useState(false);

  /* ================= INITIAL LOAD ================= */

  useEffect(() => {
    const source = user || customer;

    if (source) {
      setName(source.customer_name || '');
      setMobileNumber(source.customer_mobile_number || authMobile || '');
      setEmail(source.customer_email || '');

      if (source.customer_dob) {
        const [year, month, day] = source.customer_dob.split('-');
        setDob(`${day}-${month}-${year}`);
      }

      if (source.profile_image) {
        setImageUri(source.profile_image);
        setImageKey(Date.now());
      }
    }
  }, []);

  /* ================= SUCCESS ================= */

  useEffect(() => {
    if (success && user) {
      dispatch(
        updateCustomer({
          ...customer,
          customer_name: user.customer_name,
          customer_mobile_number: user.customer_mobile_number,
          customer_email: user.customer_email,
          customer_dob: user.customer_dob,
          profile_image: user.profile_image,
        }),
      );

      AppAlert.alert(
        'Profile Updated',
        'Your profile details have been saved.',
        undefined,
        {type: 'success'},
      );
      dispatch(clearProfileStatus());

      if (authMobile && locationId) {
        dispatch(customerLogin({mobile: authMobile, locationId}));
      }
    }
  }, [success]);

  /* ================= ERROR ================= */

  useEffect(() => {
    if (error) {
      AppAlert.alert(
        "Couldn't Update Profile",
        typeof error === 'string' && error
          ? error
          : 'Something went wrong while saving your profile. Please try again.',
        undefined,
        {type: 'error'},
      );
      dispatch(clearProfileStatus());
    }
  }, [error]);

  /* ================= IMAGE PICKER ================= */

  const handleImagePicker = useCallback(() => {
    launchImageLibrary(
      {
        mediaType: 'photo',
        quality: 0.7,
        includeBase64: true,
      },
      response => {
        const asset = response?.assets?.[0];
        if (!asset) return;

        setImageUri(asset.uri);
        setImageKey(Date.now());
        setImageChanged(true);

        if (asset.base64) {
          setImageBase64(asset.base64);
        }
      },
    );
  }, []);

  /* ================= VALIDATION ================= */

  const validateForm = () => {
    if (!name.trim()) {
      AppAlert.alert(
        'Name Required',
        'Please enter your name.',
        undefined,
        {type: 'warning'},
      );
      return false;
    }

    if (!mobileNumber.trim()) {
      AppAlert.alert(
        'Mobile Number Required',
        'Please enter your mobile number.',
        undefined,
        {type: 'warning'},
      );
      return false;
    }

    return true;
  };

  /* ================= LOGOUT ================= */

  const handleLogout = () => {
    AppAlert.alert('Logout', 'Are you sure you want to logout?', [
      {text: 'Cancel', style: 'cancel'},
      {
        text: 'Logout',
        style: 'destructive',
        onPress: () => {
          dispatch(clearCart());
          dispatch(resetSavedCart());
          dispatch(clearProfile());
          dispatch(clearAddressState());
          dispatch(actionLogout());
          navigation.dispatch(
            CommonActions.reset({index: 0, routes: [{name: 'Login'}]}),
          );
        },
      },
    ]);
  };

  /* ================= UPDATE ================= */

  const handleUpdate = async () => {
    if (!validateForm()) return;

    await dispatch(
      updateProfile({
        id: customerId,
        customer_id: customerId,
        customer_name: name.trim(),
        customer_mobile_number: mobileNumber.trim(),
        customer_email: email.trim(),
        customer_dob: dob ? dob.split('-').reverse().join('-') : '',
        imageevent: imageChanged ? 1 : 0,
        image: imageChanged ? imageBase64 : user?.profile_image,
        previous_image: user?.profile_image,
      }),
    );

    dispatch(getProfile({customer_id: customerId}));
  };

  return (
    <KeyboardAvoidingView
      style={{flex: 1}}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={styles.container}>
          <StatusBar barStyle="dark-content" backgroundColor="#F4F4F4" />
          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{paddingBottom: 120}}>
            {/* HEADER */}

            <View style={[styles.header, {paddingTop: Math.max(insets.top, 16)}]}>
              <TouchableOpacity onPress={() => navigation.goBack()}>
                <Ionicons name="arrow-back" size={24} />
              </TouchableOpacity>

              <Text style={styles.headerTitle}>Your Profile</Text>
            </View>

            {/* PROFILE IMAGE */}

            <TouchableOpacity
              onPress={() => setImageModalVisible(true)}
              style={styles.imageContainer}>
              <Image
                source={
                  imageUri
                    ? {uri: imageUri + '?v=' + imageKey}
                    : require('../assets/avatar.png')
                }
                style={styles.profileImage}
              />

              <TouchableOpacity
                style={styles.cameraIcon}
                onPress={handleImagePicker}>
                <Ionicons name="camera" size={18} color="#fff" />
              </TouchableOpacity>

              <Text style={styles.changePhoto}>Tap to change photo</Text>
            </TouchableOpacity>

            {/* NAME */}

            <InputField
              label="FULL NAME"
              icon="person-outline"
              value={name}
              onChangeText={setName}
            />

            {/* MOBILE */}

            <InputField
              label="MOBILE NUMBER"
              icon="call-outline"
              value={mobileNumber}
              editable={false}
              isDisabled
            />

            {/* EMAIL */}

            <InputField
              label="EMAIL ADDRESS"
              icon="mail-outline"
              value={email}
              onChangeText={setEmail}
            />

            {/* DOB INPUT */}

            <View style={styles.fieldContainer}>
              <Text style={styles.label}>DATE OF BIRTH</Text>

              <View style={styles.inputBox1}>
                {/* <Ionicons name="calendar-outline" size={20} color="#999" /> */}

                <TextInput
                  style={styles.input}
                  value={dob || ''}
                  placeholder="DD-MM-YYYY"
                  keyboardType="number-pad"
                  maxLength={10}
                  onChangeText={text => {
                    const cleaned = text.replace(/[^0-9]/g, '');

                    let formatted = cleaned;

                    if (cleaned.length > 2 && cleaned.length <= 4) {
                      formatted = cleaned.slice(0, 2) + '-' + cleaned.slice(2);
                    } else if (cleaned.length > 4) {
                      formatted =
                        cleaned.slice(0, 2) +
                        '-' +
                        cleaned.slice(2, 4) +
                        '-' +
                        cleaned.slice(4, 8);
                    }

                    setDob(formatted);
                  }}
                />

                <TouchableOpacity onPress={() => setShowCalendar(true)}>
                  {/* <Ionicons name="chevron-down" size={20} color="#999" /> */}
                  <Ionicons name="calendar-outline" size={20} color="#999" />
                </TouchableOpacity>
              </View>
            </View>

            {/* CALENDAR */}

            <Modal
              isVisible={showCalendar}
              onBackdropPress={() => setShowCalendar(false)}>
              <View style={styles.calendarCard}>
                <Calendar
                  maxDate={new Date().toISOString().split('T')[0]}
                  onDayPress={day => {
                    const [year, month, date] = day.dateString.split('-');
                    setDob(`${date}-${month}-${year}`);
                    setShowCalendar(false);
                  }}
                  markedDates={
                    dob
                      ? {
                          [dob.split('-').reverse().join('-')]: {
                            selected: true,
                            selectedColor: GREEN,
                          },
                        }
                      : {}
                  }
                />
              </View>
            </Modal>
          </ScrollView>

          {/* UPDATE BUTTON */}

          <TouchableOpacity
            style={styles.updateButton}
            onPress={handleUpdate}
            disabled={loading}>
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Ionicons
                  name="checkmark-circle-outline"
                  size={20}
                  color="#fff"
                />
                <Text style={styles.updateText}>Update Profile</Text>
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.logoutButton}
            onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={20} color="#E53935" />
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>

          <ImagePreviewModal
            visible={imageModalVisible}
            imageUri={imageUri}
            onClose={() => setImageModalVisible(false)}
          />
        </View>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
};

export default ProfileScreen;

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#F6F6F6'},
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    paddingTop: 14,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginLeft: 12,
  },
  imageContainer: {
    alignItems: 'center',
    marginVertical: 20,
  },
  profileImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#E0E0E0',
  },
  cameraIcon: {
    position: 'absolute',
    bottom: 15,
    // right: 10,
    backgroundColor: GREEN,
    padding: 8,
    borderRadius: 20,
  },
  changePhoto: {
    marginTop: 10,
    color: '#888',
  },
  fieldContainer: {
    paddingHorizontal: 20,
    marginBottom: 18,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: '#777',
    marginBottom: 6,
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 52,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },

  inputBox1: {
     flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingHorizontal: 0,
    paddingRight: 14,
    height: 52,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  input: {
    marginLeft: 10,
    flex: 1,
    fontSize: 14,
    color: '#000',
  },
  calendarCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 15,
  },
  updateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: GREEN,
    margin: 20,
    paddingVertical: 16,
    borderRadius: 30,
  },
  updateText: {
    color: '#fff',
    fontWeight: '600',
    marginLeft: 8,
    fontSize: 16,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFEBEE',
    marginHorizontal: 20,
    marginBottom: 20,
    paddingVertical: 16,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: '#E53935',
  },
  logoutText: {
    color: '#E53935',
    fontWeight: '600',
    marginLeft: 8,
    fontSize: 16,
  },
});
