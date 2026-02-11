import { useNavigation, useFocusEffect } from '@react-navigation/native';
import React, { useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useDispatch, useSelector } from 'react-redux';
import {
  getCustomerAddresses,
  deleteCustomerAddress,
  selectAddress,
} from '../redux/addressSlice';

const AddressListScreen = () => {
  const navigation = useNavigation();
  const dispatch = useDispatch();

  const { addressList, loading, error, selectedAddress } = useSelector(state => state.address);

  const customer = useSelector(state => state.Auth?.customer);
  const customerId = customer?.id || customer?.customer_id;

  /* ================= FETCH ADDRESSES ================= */
  useFocusEffect(
    useCallback(() => {
      if (customerId) {
        dispatch(getCustomerAddresses(customerId));
      }
    }, [customerId, dispatch])
  );

  /* ================= DELETE ADDRESS ================= */
  const handleDeleteAddress = (addressId, addressType) => {
    Alert.alert(
      'Delete Address',
      `Are you sure you want to delete this ${addressType} address?`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            if (customerId) {
              dispatch(deleteCustomerAddress({ id: addressId, customerId }));
            }
          },
        },
      ]
    );
  };

  /* ================= RENDER ADDRESS ITEM ================= */
  const renderAddressItem = (address, index) => {
    const isLast = index === addressList.length - 1;
    const isSelected = selectedAddress?.id === address.id;

    return (
      <TouchableOpacity
        key={address.id || index}
        onPress={() => {
          dispatch(selectAddress(address));
          navigation.goBack();
        }}
        style={[
          styles.addressCard, 
          !isLast && styles.addressCardBorder,
          isSelected && styles.selectedCard
        ]}>
        <View style={styles.addressHeader}>
          <View style={styles.addressTypeRow}>
            <View style={styles.typeBadge}>
              <Icon
                name={
                  address.address_type === 'Home'
                    ? 'home'
                    : address.address_type === 'Work'
                    ? 'briefcase'
                    : 'people'
                }
                size={14}
                color="#C96A1B"
              />
              <Text style={styles.typeText}>{address.address_type || 'Home'}</Text>
            </View>
            {address.is_default && (
              <View style={styles.defaultBadge}>
                <Text style={styles.defaultText}>Default</Text>
              </View>
            )}
          </View>
          <View style={styles.addressActions}>
            <TouchableOpacity
              style={styles.actionBtn}
              onPress={() => handleDeleteAddress(address.id, address.address_type)}>
              <Icon name="trash-outline" size={18} color="#C96A1B" />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.addressContent}>
          <Text style={styles.customerName}>
            {address.customer_name || 'N/A'}
          </Text>
          <Text style={styles.shortAddress}>
            {address.short_address || address.house_number || ''}
          </Text>
          <Text style={styles.fullAddress}>
            {address.full_address || address.address || 'No address provided'}
          </Text>
          {address.customer_mobile_number && (
            <Text style={styles.mobileNumber}>
              {address.customer_mobile_number}
            </Text>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* ================= HEADER ================= */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={22} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Addresses</Text>
        <View style={{ width: 22 }} />
      </View>

      {/* ================= CONTENT ================= */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#C96A1B" />
          <Text style={styles.loadingText}>Loading addresses...</Text>
        </View>
      ) : error ? (
        <View style={styles.errorContainer}>
          <Icon name="alert-circle-outline" size={48} color="#ff6b6b" />
          <Text style={styles.errorText}>
            {error?.message || 'Failed to load addresses'}
          </Text>
          <TouchableOpacity
            style={styles.retryBtn}
            onPress={() => customerId && dispatch(getCustomerAddresses(customerId))}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : addressList && addressList.length > 0 ? (
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}>
          {addressList.map((address, index) => renderAddressItem(address, index))}
        </ScrollView>
      ) : (
        <View style={styles.emptyContainer}>
          <Icon name="location-outline" size={64} color="#ccc" />
          <Text style={styles.emptyText}>No addresses saved yet</Text>
          <Text style={styles.emptySubText}>
            Add your first address to get started
          </Text>
        </View>
      )}

      {/* ================= ADD BUTTON ================= */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => navigation.navigate('Address')}>
          <MaterialIcons name="add" size={24} color="#fff" />
          <Text style={styles.addBtnText}>Add New Address</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F6F6F6',
  },
  header: {
    backgroundColor: '#C96A1B',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backBtn: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 100,
  },
  addressCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#F0C29B',
  },
  selectedCard: {
    borderColor: '#1fa24a',
    borderWidth: 2,
    backgroundColor: '#f0faf3',
  },
  addressCardBorder: {
    marginBottom: 12,
  },
  addressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  addressTypeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  typeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF3E8',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  typeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#C96A1B',
  },
  defaultBadge: {
    backgroundColor: '#1fa24a',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  defaultText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#fff',
  },
  addressActions: {
    flexDirection: 'row',
    gap: 12,
  },
  actionBtn: {
    padding: 4,
  },
  addressContent: {
    gap: 4,
  },
  customerName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  shortAddress: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
    marginBottom: 2,
  },
  fullAddress: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 4,
  },
  mobileNumber: {
    fontSize: 13,
    color: '#999',
    marginTop: 4,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 20,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  addBtn: {
    backgroundColor: '#C96A1B',
    borderRadius: 8,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  addBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  loadingText: {
    fontSize: 14,
    color: '#666',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
    gap: 16,
  },
  errorText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  retryBtn: {
    marginTop: 8,
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: '#C96A1B',
    borderRadius: 8,
  },
  retryText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
    gap: 12,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginTop: 16,
  },
  emptySubText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
});

export default AddressListScreen;
