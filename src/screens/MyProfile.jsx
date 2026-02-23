import React, {useEffect, useState, useCallback, useRef} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  TextInput,
  SafeAreaView,
  ScrollView,
  ActivityIndicator,
  Alert,
  Platform,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {useDispatch, useSelector} from 'react-redux';
import {useNavigation} from '@react-navigation/native';
import {launchImageLibrary} from 'react-native-image-picker';
import {
  updateProfile,
  clearProfileStatus,
  setUserProfile,
} from '../redux/profileSlice';
import {updateCustomer, customerLogin} from '../redux/reducers/auth';
import {Calendar} from 'react-native-calendars';
import Modal from 'react-native-modal';
import {Picker} from '@react-native-picker/picker';
import { get } from 'react-native/Libraries/TurboModule/TurboModuleRegistry';

const GREEN = '#58A773';

// Memoized InputField component to prevent unnecessary re-renders
const InputField = React.memo(({label, icon, inputStyle, ...props}) => (
  <View style={styles.fieldContainer}>
    <Text style={styles.label}>{label}</Text>
    <View style={styles.inputBox}>
      <Ionicons name={icon} size={20} color="#999" />
      <TextInput
        style={[styles.input, inputStyle]}
        placeholderTextColor="#999"
        {...props}
      />
    </View>
  </View>
));

const ProfileScreen = () => {
  const getProfile=useSelector(state=>state.profile?.user)
  console.log(getProfile,">>>>>>>>>>>>>>>>>>>>>>>>>>pppppppprrrrrrrrr")
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const [showCalendar, setShowCalendar] = useState(false);
  const [showMonthPicker, setShowMonthPicker] = useState(false);
  const [showYearPicker, setShowYearPicker] = useState(false);

  const today = new Date();
  const [selectedMonth, setSelectedMonth] = useState(today.getMonth());
  const [selectedYear, setSelectedYear] = useState(today.getFullYear());
  const months = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ];

  const currentYear = today.getFullYear();
  const years = Array.from({length: 80}, (_, i) => currentYear - i);

  /* ================= REDUX STATE ================= */
  const {user, loading, success, error} = useSelector(state => state.profile);
  const customer = useSelector(state => state.Auth?.customer);
  const customerId = customer?.id || customer?.customer_id;
  console.log(customerId,'>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>ci')
  const {mobile: authMobile} = useSelector(state => state.Auth);
  const locationId = useSelector(
    state =>
      state?.warehouse?.warehouses?.[0]?.location_id ||
      state?.warehouse?.warehouses?.[0]?.id,
  );

  /* ================= LOCAL STATE ================= */
  const [name, setName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [email, setEmail] = useState('');
  const [dob, setDob] = useState('');
  const [imageUri, setImageUri] = useState(''); // For local image preview (URI)
  const [imageBase64, setImageBase64] = useState(''); // Base64 string for API
  const [previousImageUrl, setPreviousImageUrl] = useState(''); // Previous image URL from server
  const [imageChanged, setImageChanged] = useState(false); // Track if image was changed
  const isInitialized = useRef(false); // Prevent re-initialization on every render
  const successHandled = useRef(false); // Prevent multiple success alerts
  const processedUserRef = useRef(null); // Track which user data we've already processed

  /* ================= INITIALIZE FROM CUSTOMER DATA ================= */
  useEffect(() => {
    // Only initialize once on mount
    if (!isInitialized.current) {
      const sourceData = user || customer;
      if (sourceData) {
        setName(sourceData.customer_name || sourceData.name || '');
        setMobileNumber(
          sourceData.customer_mobile_number ||
            sourceData.mobile ||
            authMobile ||
            '',
        );
        setEmail(sourceData.customer_email || sourceData.email || '');
        setDob(sourceData.customer_dob || '');
        const profileImg = sourceData.profile_image || '';
        setImageUri(profileImg);
        setPreviousImageUrl(profileImg);
        isInitialized.current = true;
      } else if (authMobile) {
        // If no user/customer data but we have mobile, initialize mobile
        setMobileNumber(authMobile);
        isInitialized.current = true;
      }
    }
  }, []); // Only run once on mount

  /* ================= SUCCESS HANDLER ================= */
  useEffect(() => {
    // Reset flag when success becomes false
    if (!success) {
      successHandled.current = false;
      processedUserRef.current = null;
      return;
    }

    // Only handle success once per success event and only if user data changed
    if (success && user && processedUserRef.current !== user) {
      successHandled.current = true;
      processedUserRef.current = user; // Mark this user data as processed

      // Capture current values to avoid stale closures
      const currentCustomer = customer;
      const currentCustomerId = customerId;
      const currentAuthMobile = authMobile;
      const currentLocationId = locationId;
      const currentImageChanged = imageChanged;

      // Use functional updates to avoid dependency on state values
      setName(prev =>
        user.customer_name && user.customer_name !== prev
          ? user.customer_name
          : prev,
      );
      setMobileNumber(prev =>
        user.customer_mobile_number && user.customer_mobile_number !== prev
          ? user.customer_mobile_number
          : prev,
      );
      setEmail(prev =>
        user.customer_email !== prev ? user.customer_email || '' : prev,
      );
      setDob(prev =>
        user.customer_dob !== prev ? user.customer_dob || '' : prev,
      );

      // Update image handling - check current imageChanged state
      if (currentImageChanged && user.profile_image) {
        setImageUri(user.profile_image);
        setPreviousImageUrl(user.profile_image);
        setImageChanged(false);
        setImageBase64('');
      } else if (user.profile_image) {
        // Check if image URL changed from server response (not from our change)
        setPreviousImageUrl(prev => {
          if (user.profile_image !== prev) {
            setImageUri(user.profile_image);
            return user.profile_image;
          }
          return prev;
        });
      }

      // Sync with Auth customer state for Profile.jsx display
      const updatedCustomerData = currentCustomer
        ? {
            ...currentCustomer,
            customer_name: user.customer_name,
            customer_mobile_number: user.customer_mobile_number,
            customer_email: user.customer_email,
            customer_dob: user.customer_dob,
            profile_image: user.profile_image,
          }
        : {
            id: currentCustomerId,
            customer_name: user.customer_name,
            customer_mobile_number: user.customer_mobile_number,
            customer_email: user.customer_email,
            customer_dob: user.customer_dob,
            profile_image: user.profile_image,
          };

      dispatch(updateCustomer(updatedCustomerData));

      Alert.alert('Success', 'Profile updated successfully', [
        {
          text: 'OK',
          onPress: () => {
            dispatch(clearProfileStatus());
            // Refetch customer data from server after delay to sync
            setTimeout(() => {
              if (currentAuthMobile && currentLocationId) {
                dispatch(
                  customerLogin({
                    mobile: currentAuthMobile,
                    locationId: currentLocationId,
                  }),
                );
              }
            }, 500);
          },
        },
      ]);
    }
  }, [success, user]);

  /* ================= ERROR HANDLER ================= */
  useEffect(() => {
    if (error) {
      Alert.alert(
        'Error',
        error || 'Failed to update profile. Please try again.',
      );
      dispatch(clearProfileStatus());
    }
  }, [error, dispatch]);

  /* ================= IMAGE PICKER ================= */
  const handleImagePicker = useCallback(() => {
    const options = {
      mediaType: 'photo',
      quality: 0.8,
      maxWidth: 800,
      maxHeight: 800,
      includeBase64: true, // Include base64 for API
    };

    launchImageLibrary(options, response => {
      if (response.didCancel) {
        console.log('User cancelled image picker');
      } else if (response.errorCode) {
        Alert.alert('Error', 'Failed to pick image');
      } else if (response.assets && response.assets[0]) {
        const asset = response.assets[0];
        // Set local URI for preview
        setImageUri(asset.uri);
        // Store base64 string for API
        if (asset.base64) {
          setImageBase64(asset.base64);
          setImageChanged(true);
        }
      }
    });
  }, []);

  /* ================= VALIDATION ================= */
  const validateForm = useCallback(() => {
    if (!name.trim()) {
      Alert.alert('Validation Error', 'Please enter your name');
      return false;
    }
    if (!mobileNumber.trim()) {
      Alert.alert('Validation Error', 'Please enter your mobile number');
      return false;
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      Alert.alert('Validation Error', 'Please enter a valid email address');
      return false;
    }
    if (dob && !/^\d{4}-\d{2}-\d{2}$/.test(dob)) {
      Alert.alert(
        'Validation Error',
        'Please enter date of birth in YYYY-MM-DD format',
      );
      return false;
    }
    return true;
  }, [name, mobileNumber, email, dob]);

  /* ================= UPDATE PROFILE ================= */
  const handleUpdate = useCallback(() => {
    if (!validateForm()) {
      return;
    }

    if (!customerId) {
      Alert.alert('Error', 'Customer ID not found. Please login again.');
      return;
    }

    // Build payload according to API spec
    const profileData = {
      id: customerId,
      customer_id: customerId,
      customer_name: name.trim(),
      customer_mobile_number: mobileNumber.trim(),
      customer_email: email.trim() || '',
      customer_dob: dob.trim() || '',
      profile_image: previousImageUrl || '', // Previous image URL
      pervious_image: previousImageUrl || '', // Backend spelling
      imageevent: imageChanged ? 1 : 0, // 1 if new image, 0 if not changed
      image: imageChanged && imageBase64 ? imageBase64 : '', // Base64 string or empty
    };
    console.log(profileData,">>>>>>>>>>>>>>>>>>>>>>>>>>>>")

    dispatch(updateProfile(profileData));
  }, [
    validateForm,
    customerId,
    name,
    mobileNumber,
    email,
    dob,
    imageChanged,
    imageBase64,
    previousImageUrl,
    dispatch,
  ]);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="none">
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Your Profile</Text>
        </View>

        {/* Profile Image */}
        <View style={styles.imageContainer}>
          <Image
            source={
              getProfile ? {uri: getProfile?.profile_image} : require('../assets/avatar.png')
              // {uri: getProfile?.profile_image} || require('../assets/avatar.png')
            }
            style={styles.profileImage}
            defaultSource={require('../assets/avatar.png')}
          />

          <TouchableOpacity
            style={styles.cameraIcon}
            onPress={handleImagePicker}
            activeOpacity={0.8}>
            <Ionicons name="camera" size={20} color="#fff" />
          </TouchableOpacity>

          <TouchableOpacity onPress={handleImagePicker}>
            <Text style={styles.changePhoto}>Tap to change photo</Text>
          </TouchableOpacity>
        </View>

        {/* Fields */}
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
          keyboardType="phone-pad"
          onChangeText={setMobileNumber}
          maxLength={10}
          
        />

        <InputField
          label="EMAIL ADDRESS"
          icon="mail-outline"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <InputField
          label="DATE OF BIRTH"
          icon="calendar-outline"
          value={dob}
          placeholder="Select Date of Birth"
          onPress={() => setShowCalendar(true)}
        />
        <Modal
          isVisible={showCalendar}
          onBackdropPress={() => setShowCalendar(false)}
          animationIn="zoomIn"
          animationOut="zoomOut"
          backdropOpacity={0.4}
          style={{justifyContent: 'center', alignItems: 'center'}}>
          <View style={styles.calendarCard}>
            {/* Custom Header */}
            <View style={styles.customHeader}>
              <TouchableOpacity onPress={() => setShowMonthPicker(true)}>
                <Text style={styles.headerText}>{months[selectedMonth]}</Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={() => setShowYearPicker(true)}>
                <Text style={styles.headerText}>{selectedYear}</Text>
              </TouchableOpacity>
            </View>

            <Calendar
              current={`${selectedYear}-${String(selectedMonth + 1).padStart(
                2,
                '0',
              )}-01`}
              hideArrows
              maxDate={new Date().toISOString().split('T')[0]}
              onDayPress={day => {
                setDob(day.dateString);
                setShowCalendar(false);
              }}
              markedDates={{
                [dob]: {
                  selected: true,
                  selectedColor: '#58A773',
                },
              }}
              theme={{
                todayTextColor: '#58A773',
                selectedDayBackgroundColor: '#58A773',
              }}
            />
          </View>
        </Modal>

        <Modal
          isVisible={showMonthPicker}
          onBackdropPress={() => setShowMonthPicker(false)}
          style={{justifyContent: 'center', alignItems: 'center'}}>
          <View style={styles.pickerPopup}>
            <View style={styles.grid}>
              {months.map((month, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.gridItem,
                    selectedMonth === index && styles.activeItem,
                  ]}
                  onPress={() => {
                    setSelectedMonth(index);
                    setShowMonthPicker(false);
                  }}>
                  <Text
                    style={[
                      styles.gridText,
                      selectedMonth === index && {color: '#fff'},
                    ]}>
                    {month}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </Modal>

        <Modal
          isVisible={showYearPicker}
          onBackdropPress={() => setShowYearPicker(false)}
          style={{justifyContent: 'center', alignItems: 'center'}}>
          <View style={styles.pickerPopup}>
            <ScrollView style={{maxHeight: 300}}>
              {years.map(year => (
                <TouchableOpacity
                  key={year}
                  style={[
                    styles.yearItem,
                    selectedYear === year && styles.activeItem,
                  ]}
                  onPress={() => {
                    setSelectedYear(year);
                    setShowYearPicker(false);
                  }}>
                  <Text
                    style={[
                      styles.yearText,
                      selectedYear === year && {color: '#fff'},
                    ]}>
                    {year}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </Modal>
      </ScrollView>

      {/* Update Button */}
      <TouchableOpacity
        style={[styles.updateButton, loading && styles.updateButtonDisabled]}
        onPress={handleUpdate}
        disabled={loading || !customerId}>
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <>
            <Ionicons name="checkmark-circle-outline" size={20} color="#fff" />
            <Text style={styles.updateText}>Update Profile</Text>
          </>
        )}
      </TouchableOpacity>
    </SafeAreaView>
  );
};

export default ProfileScreen;
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F6F6F6',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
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
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: '#E0E0E0',
    resizeMode: 'cover',
  },
  cameraIcon: {
    position: 'absolute',
    bottom: 35,
    right: 130,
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
  width: '92%',
  backgroundColor: '#fff',
  borderRadius: 18,
  padding: 15,
},

customHeader: {
  flexDirection: 'row',
  justifyContent: 'center',
  marginBottom: 10,
},

headerText: {
  fontSize: 18,
  fontWeight: '600',
  marginHorizontal: 15,
  color: '#58A773',
},

pickerPopup: {
  width: '85%',
  backgroundColor: '#fff',
  borderRadius: 16,
  padding: 15,
},

grid: {
  flexDirection: 'row',
  flexWrap: 'wrap',
  justifyContent: 'space-between',
},

gridItem: {
  width: '30%',
  paddingVertical: 10,
  borderRadius: 10,
  alignItems: 'center',
  marginBottom: 10,
  backgroundColor: '#f2f2f2',
},

gridText: {
  fontSize: 14,
  fontWeight: '500',
},

yearItem: {
  paddingVertical: 10,
  alignItems: 'center',
  borderRadius: 10,
  marginBottom: 8,
  backgroundColor: '#f2f2f2',
},

yearText: {
  fontSize: 16,
  fontWeight: '500',
},

activeItem: {
  backgroundColor: '#58A773',
},


  calendarHeaderText: {
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 10,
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
  updateButtonDisabled: {
    opacity: 0.6,
  },
  updateText: {
    color: '#fff',
    fontWeight: '600',
    marginLeft: 8,
    fontSize: 16,
  },
});
