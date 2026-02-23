import {useNavigation, useFocusEffect} from '@react-navigation/native';
import React, {useCallback, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Alert,
  StatusBar,
  Modal,
  TextInput,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import {useDispatch, useSelector} from 'react-redux';
import {
  getCustomerAddresses,
  deleteCustomerAddress,
  selectAddress,
  postCustomerAddress,
} from '../redux/addressSlice';
import SkeletonLoader from '../components/SkeletonLoader';

const GREEN = '#138A36';

const AddressListScreen = () => {

const handleSaveAddress = () => {
          if (!receiverName || !houseDetails || !fullAddress) {
            Alert.alert('Missing Info', 'Please fill all address fields');
            return;
          }
      
          const customerId = customer?.id || customer?.customer_id || 2;
          const locationId = warehouse?.id || warehouse?.location_id || 7;
          const customer_mobile_number =mobile || customer?.customer_mobile_number || mobileNumber || '';
      
          if (!customer_mobile_number) {
            Alert.alert('Error', 'Mobile number is required');
            return;
          }
      
          const payload = {
            customer_name: receiverName,
            customer_mobile_number: mobile,
            address_type: addressType,
            full_address: fullAddress,
            short_address: houseDetails,
            customer_latitude: markerPosition.latitude.toString(),
            customer_longitude: markerPosition.longitude.toString(),
            location_id: locationId,
            customer_id: customerId,
            city_name: warehouse?.city_name || 'City',
            location_name: warehouse?.location_name || 'Location',
          };
      
          dispatch(postCustomerAddress(payload));
        };



  const [modalVisible, setModalVisible] = useState(false);
  const navigation = useNavigation();
  const dispatch = useDispatch();

  const {addressList, loading, error, selectedAddress} = useSelector(
    state => state.address,
  );

  const customer = useSelector(state => state.Auth?.customer);
  const customerId = customer?.id || customer?.customer_id;

  /* ================= FETCH ADDRESSES ================= */
  useFocusEffect(
    useCallback(() => {
      if (customerId) {
        dispatch(getCustomerAddresses(customerId));
      }
    }, [customerId, dispatch]),
  );

  /* ================= DELETE ADDRESS ================= */
  const handleDeleteAddress = (addressId, addressType) => {
    Alert.alert(
      'Delete Address',
      `Are you sure you want to delete this ${addressType} address?`,
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            dispatch(deleteCustomerAddress({id: addressId, customerId}));
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      {/* ================= HEADER ================= */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={22} color="#000" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Address</Text>

        <View style={{width: 22}} />
      </View>

      {/* ================= ADD NEW ADDRESS ================= */}
      <TouchableOpacity
        style={styles.addNewBtn}
        onPress={() => setModalVisible(true)}>
        <Icon name="add" size={22} color={GREEN} />
        <Text style={styles.addNewText}>Add New Address</Text>
      </TouchableOpacity>

      

      {/* ================= CONTENT ================= */}
      {loading ? (
        <SkeletonLoader type="addressList" count={3} />
      ) : error ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.errorText}>
            {error?.message || 'Failed to load addresses'}
          </Text>
        </View>
      ) : addressList && addressList.length > 0 ? (
        <ScrollView
          contentContainerStyle={{paddingBottom: 40}}
          showsVerticalScrollIndicator={false}>
          {addressList.map((item, index) => {
            const isSelected = selectedAddress?.id === item.id;

            return (
              <View
                key={item.id || index}
                style={[styles.card, isSelected && styles.selectedCard]}>
                {/* TOP ROW */}
                <View style={styles.cardHeader}>
                  <Text style={styles.typeTitle}>
                    {item.address_type || 'Home'}
                  </Text>

                  <View style={styles.actionRow}>
                    {/* DELETE */}
                    <TouchableOpacity
                      style={styles.deleteBtn}
                      onPress={() =>
                        handleDeleteAddress(item.id, item.address_type)
                      }>
                      <Icon name="trash-outline" size={18} color="#E53935" />
                    </TouchableOpacity>

                    {/* SELECT */}
                    <TouchableOpacity
                      style={styles.arrowBtn}
                      onPress={() => {
                        dispatch(selectAddress(item));
                        navigation.goBack();
                      }}>
                      <Icon name="arrow-forward" size={18} color={GREEN} />
                    </TouchableOpacity>
                  </View>
                </View>

                <View style={styles.divider} />

                {/* DETAILS */}
                <Text style={styles.nameText}>
                  {item.customer_name}, {item.customer_mobile_number}
                </Text>

                <Text style={styles.addressText}>{item.full_address}</Text>
              </View>
            );
          })}
        </ScrollView>
      ) : (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No addresses saved yet</Text>
        </View>
      )}

      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            {/* Drag Indicator */}
            <View style={styles.dragHandle} />

            {/* Form */}
            <Text style={styles.modalLabel}>Name</Text>
            <TextInput style={styles.modalInput} placeholder=""  placeholderTextColor={'black'}/>

            <Text style={styles.modalLabel}>Mobile Number</Text>
            <TextInput style={styles.modalInput} keyboardType="phone-pad" />

            <Text style={styles.modalLabel}>Full Address</Text>
            <TextInput
              style={[styles.modalInput, {height: 90}]}
              multiline
              placeholder="House / Flat / Land Mark / Direction Instructions"
            />

            <TouchableOpacity
              style={styles.addAddressBtn}
              onPress={handleSaveAddress}>
              <Text style={styles.addAddressText}>Add Address</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

export default AddressListScreen;
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F4F4',
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderColor: '#eee',
    marginTop:12,
  },

  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#000',
  },

  addNewBtn: {
    margin: 16,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: GREEN,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    backgroundColor: '#E8F5E9',
  },

  addNewText: {
    fontSize: 20,
    fontWeight: '600',
    color: GREEN,
    marginLeft: 8,
  },

  card: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 18,
    padding: 18,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowOffset: {width: 0, height: 4},
    shadowRadius: 8,
    elevation: 3,
  },

  selectedCard: {
    borderWidth: 2,
    borderColor: GREEN,
  },

  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  typeTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#000',
  },

  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  deleteBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#FDECEA',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },

  arrowBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#E8F5E9',
    justifyContent: 'center',
    alignItems: 'center',
  },

  divider: {
    height: 1,
    backgroundColor: '#eee',
    marginVertical: 14,
  },

  nameText: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 6,
    color: '#000',
  },

  addressText: {
    fontSize: 16,
    color: '#555',
    lineHeight: 22,
  },

  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  emptyText: {
    fontSize: 16,
    color: '#666',
  },

  errorText: {
    fontSize: 16,
    color: '#E53935',
    textAlign: 'center',
  },
  modalOverlay: {
  flex: 1,
  backgroundColor: 'rgba(0,0,0,0.3)',
  justifyContent: 'flex-end',
},

modalContainer: {
  backgroundColor: '#fff',
  borderTopLeftRadius: 24,
  borderTopRightRadius: 24,
  padding: 20,
  paddingBottom: 30,
},

dragHandle: {
  width: 50,
  height: 4,
  backgroundColor: '#ccc',
  borderRadius: 4,
  alignSelf: 'center',
  marginBottom: 20,
},

modalLabel: {
  fontSize: 20,
  fontWeight: '600',
  marginBottom: 8,
  marginTop: 10,
  color: '#000',
},

modalInput: {
  borderWidth: 1,
  borderColor: '#ddd',
  borderRadius: 14,
  padding: 14,
  fontSize: 16,
  marginBottom: 16,
  color: '#000',

},

addAddressBtn: {
  backgroundColor: '#0E8F2D',
  paddingVertical: 18,
  borderRadius: 14,
  alignItems: 'center',
  marginTop: 10,
},

addAddressText: {
  color: '#fff',
  fontSize: 20,
  fontWeight: '600',
},

});
