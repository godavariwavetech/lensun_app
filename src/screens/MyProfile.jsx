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
  Alert,
  RefreshControl,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {useDispatch, useSelector} from 'react-redux';
import {useNavigation} from '@react-navigation/native';
import {launchImageLibrary} from 'react-native-image-picker';
import {
  updateProfile,
  clearProfileStatus,
  getProfile,
} from '../redux/profileSlice';
import {updateCustomer, customerLogin} from '../redux/reducers/auth';
import {Calendar} from 'react-native-calendars';
import Modal from 'react-native-modal';
import ImagePreviewModal from '../components/ImagePreviewModal';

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
  const dispatch = useDispatch();

  const {user, loading, success, error} = useSelector(
    state => state.profile,
  );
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
  const [dob, setDob] = useState('');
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
      setMobileNumber(
        source.customer_mobile_number || authMobile || '',
      );
      setEmail(source.customer_email || '');
      setDob(source.customer_dob || '');

      if (source.profile_image) {
        setImageUri(source.profile_image);
        setImageKey(Date.now());
      }
    }
  }, []);

  /* ================= SYNC IMAGE FROM REDUX ================= */
  useEffect(() => {
    const latestImage =
      user?.profile_image ||
      customer?.profile_image ||
      '';

    if (!imageChanged && latestImage) {
      setImageUri(latestImage);
      setImageKey(Date.now());
    }
  }, [user?.profile_image, customer?.profile_image]);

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

      Alert.alert('Success', 'Profile updated successfully');
      dispatch(clearProfileStatus());

      setImageChanged(false);
      setImageBase64('');

      if (authMobile && locationId) {
        dispatch(customerLogin({mobile: authMobile, locationId}));
      }
    }
  }, [success]);

  /* ================= ERROR ================= */
  useEffect(() => {
    if (error) {
      Alert.alert('Error', error);
      dispatch(clearProfileStatus());
    }
  }, [error]);

  /* ================= PULL TO REFRESH ================= */
  const onRefresh = useCallback(() => {
    if (!authMobile || !locationId) return;

    setRefreshing(true);

    dispatch(customerLogin({mobile: authMobile, locationId}))
      .finally(() => setRefreshing(false));
  }, [authMobile, locationId]);

  /* ================= IMAGE PICKER ================= */
  const handleImagePicker = useCallback(() => {
    launchImageLibrary(
      {
        mediaType: 'photo',
        quality: 0.7,
        includeBase64: true,
        maxWidth: 600,
        maxHeight: 600,
      },
      response => {
        if (response.didCancel) return;

        if (response.errorCode) {
          Alert.alert('Error', response.errorMessage);
          return;
        }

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
      Alert.alert('Please enter your name');
      return false;
    }
    if (!mobileNumber.trim()) {
      Alert.alert('Please enter mobile number');
      return false;
    }
    return true;
  };

  /* ================= UPDATE ================= */
  const handleUpdate = async() => {
    if (!validateForm()) return;

    if (!customerId) {
      Alert.alert('Customer not found. Login again.');
      return;
    }

    await dispatch(
      updateProfile({
        id: customerId,
        customer_id: customerId,
        customer_name: name.trim(),
        customer_mobile_number: mobileNumber.trim(),
        customer_email: email.trim(),
        customer_dob: dob.trim(),
        imageevent: imageChanged ? 1 : 0,
        image: imageChanged ? imageBase64 : user?.profile_image,
        profile_image:  user?.profile_image,
        previous_image: user?.profile_image,
      }),
    );

    dispatch(getProfile({customer_id: customerId}));
  };

  return (
    <View style={styles.container}>
      <ScrollView
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[GREEN]}
          />
        }
        showsVerticalScrollIndicator={false}>
        
        {/* HEADER */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Your Profile</Text>
        </View>

        {/* IMAGE */}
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

          <TouchableOpacity onPress={handleImagePicker}>
            <Text style={styles.changePhoto}>
              Tap to change photo
            </Text>
          </TouchableOpacity>
        </TouchableOpacity>

        {/* FIELDS */}
        <InputField
          label="FULL NAME"
          icon="person-outline"
          value={name}
          onChangeText={setName}
        />

        <InputField
          label="MOBILE NUMBER"
          icon="call-outline"
          value={mobileNumber}
          onChangeText={setMobileNumber}
          keyboardType="phone-pad"
          maxLength={10}
          editable={false}
          isDisabled={true}
        />

        <InputField
          label="EMAIL ADDRESS"
          icon="mail-outline"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <TouchableOpacity onPress={() => setShowCalendar(true)}>
          <InputField
            label="DATE OF BIRTH"
            icon="calendar-outline"
            value={dob}
            editable={false}
          />
        </TouchableOpacity>

        <Modal
          isVisible={showCalendar}
          onBackdropPress={() => setShowCalendar(false)}>
          <View style={styles.calendarCard}>
            <Calendar
              maxDate={new Date().toISOString().split('T')[0]}
              onDayPress={day => {
                setDob(day.dateString);
                setShowCalendar(false);
              }}
              markedDates={{
                [dob]: {
                  selected: true,
                  selectedColor: GREEN,
                },
              }}
              theme={{
                selectedDayBackgroundColor: GREEN,
                todayTextColor: GREEN,
              }}
            />
          </View>
        </Modal>
      </ScrollView>

      {/* UPDATE BUTTON */}
      <TouchableOpacity
        style={[
          styles.updateButton,
          loading && {opacity: 0.6},
        ]}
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
            <Text style={styles.updateText}>
              Update Profile
            </Text>
          </>
        )}
      </TouchableOpacity>

      
      <ImagePreviewModal
  visible={imageModalVisible}
  imageUri={imageUri}
  onClose={() => setImageModalVisible(false)}
/>
    </View>
  );
};

export default ProfileScreen;

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#F6F6F6'},
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    paddingTop: 25,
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
});