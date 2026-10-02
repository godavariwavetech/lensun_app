import {useNavigation, useFocusEffect} from '@react-navigation/native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import React, {useCallback} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  StatusBar,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import {useDispatch, useSelector} from 'react-redux';

import {
  getCustomerAddresses,
  deleteCustomerAddress,
  selectAddress,
} from '../redux/addressSlice';

import SkeletonLoader from '../components/SkeletonLoader';
import {AppAlert} from '../components/AppAlert';

const GREEN = '#138A36';

const AddressListScreen = () => {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const dispatch = useDispatch();

  const {addressList, loading, error, selectedAddress} = useSelector(
    state => state.address,
  );

  const customer = useSelector(state => state.Auth?.customer);
  const customerId = customer?.id || customer?.customer_id;

  /* ADDRESS ICON + COLOR */

  const getAddressConfig = type => {
    switch (type?.toLowerCase()) {
      case 'home':
        return {icon: 'home', color: '#4CAF50'};
      case 'work':
        return {icon: 'briefcase', color: '#2196F3'};
      case 'friends & family':
        return {icon: 'people', color: '#FF9800'};
      default:
        return {icon: 'location', color: '#9E9E9E'};
    }
  };

  /* FETCH ADDRESSES */

  useFocusEffect(
    useCallback(() => {
      if (customerId) {
        dispatch(getCustomerAddresses(customerId));
      }
    }, [customerId]),
  );

  /* DELETE ADDRESS */

  const handleDeleteAddress = (addressId, addressType) => {
    AppAlert.alert(
      'Delete Address?',
      `This ${addressType} address will be removed from your saved addresses.`,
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
    // No 'top' edge: the navigator already applies the status-bar inset
    <SafeAreaView style={styles.container} edges={[]}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      {/* HEADER */}

      <View style={[styles.header, {paddingTop: insets.top}]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={22} color="#000" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Your Addresses</Text>

        <View style={{width: 22}} />
      </View>

      {/* ADD NEW ADDRESS */}

      <TouchableOpacity
        style={styles.addNewBtn}
        onPress={() => navigation.push('Address', {address: null})}>
        <Icon name="add" size={20} color="#fff" />
        <Text style={styles.addNewText}>Add New Address</Text>
      </TouchableOpacity>

      {/* CONTENT */}

      {loading ? (
        <SkeletonLoader type="addressList" count={3} />
      ) : error ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.errorText}>
            {error?.message || 'Failed to load addresses'}
          </Text>
        </View>
      ) : addressList && addressList.length > 0 ? (
        <ScrollView showsVerticalScrollIndicator={false}>
          {addressList.map(item => {
            const config = getAddressConfig(item.address_type);
            const isSelected = selectedAddress?.id === item.id;

            return (
              <TouchableOpacity
                key={item.id}
                activeOpacity={0.9}
                onPress={() => {
                  dispatch(selectAddress(item));
                  navigation.goBack();
                }}
                style={[styles.card, isSelected && styles.selectedCard]}>

                {/* ICON */}

                <View
                  style={[
                    styles.iconBox,
                    {backgroundColor: config.color},
                  ]}>
                  <Icon name={config.icon} size={18} color="#fff" />
                </View>

                {/* ADDRESS INFO */}

                <View style={styles.addressInfo}>
                  <Text style={styles.typeTitle}>
                    {item.address_type}
                  </Text>

                  <Text style={styles.nameText}>
                    {item.customer_name} • {item.customer_mobile_number}
                  </Text>

                  <Text style={styles.addressText} numberOfLines={2}>
                    {item.full_address}
                  </Text>
                </View>

                {/* ACTIONS */}

                <View style={styles.actionRow}>
                  <TouchableOpacity
                    style={styles.editBtn}
                    onPress={event => {
                      event.stopPropagation();
                      navigation.navigate('Address', {address: item});
                    }}>
                    <Icon name="create-outline" size={18} color={GREEN} />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.deleteBtn}
                    onPress={event => {
                      event.stopPropagation();
                      handleDeleteAddress(item.id, item.address_type);
                    }}>
                    <Icon name="trash-outline" size={18} color="#E53935" />
                  </TouchableOpacity>

                  <Icon name="chevron-forward" size={22} color="#999" />
                </View>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      ) : (
        <View style={styles.emptyContainer}>
          <Icon name="location-outline" size={60} color="#bbb" />
          <Text style={styles.emptyText}>No saved addresses</Text>
        </View>
      )}
    </SafeAreaView>
  );
};

export default AddressListScreen;

/* ================= STYLES ================= */

const styles = StyleSheet.create({

  container:{
    flex:1,
    backgroundColor:'#F5F6F7',
  },

  header:{
    flexDirection:'row',
    alignItems:'center',
    justifyContent:'space-between',
    paddingHorizontal:16,
    paddingVertical:14,
    backgroundColor:'#fff',
    borderBottomWidth:1,
    borderColor:'#eee',
  },

  headerTitle:{
    fontSize:18,
    fontWeight:'700',
  },

  addNewBtn:{
    flexDirection:'row',
    alignItems:'center',
    justifyContent:'center',
    backgroundColor:GREEN,
    margin:16,
    paddingVertical:14,
    borderRadius:12,
  },

  addNewText:{
    color:'#fff',
    fontSize:16,
    marginLeft:6,
    fontWeight:'600',
  },

  card:{
    flexDirection:'row',
    backgroundColor:'#fff',
    marginHorizontal:16,
    marginBottom:14,
    borderRadius:16,
    padding:16,
    alignItems:'center',
    elevation:2,
  },

  selectedCard:{
    borderWidth:2,
    borderColor:GREEN,
  },

  iconBox:{
    width:40,
    height:40,
    borderRadius:12,
    alignItems:'center',
    justifyContent:'center',
    marginRight:12,
  },

  addressInfo:{
    flex:1,
  },

  typeTitle:{
    fontSize:16,
    fontWeight:'700',
    marginBottom:2,
  },

  nameText:{
    fontSize:13,
    color:'#444',
    marginBottom:4,
  },

  addressText:{
    fontSize:13,
    color:'#666',
  },

  actionRow:{
    flexDirection:'row',
    alignItems:'center',
    justifyContent:'center',
  },

  editBtn:{
    padding:6,
    marginRight:2,
  },

  deleteBtn:{
    padding:6,
    marginRight:2,
  },

  emptyContainer:{
    flex:1,
    alignItems:'center',
    justifyContent:'center',
  },

  emptyText:{
    marginTop:10,
    fontSize:16,
    color:'#777',
  },

  errorText:{
    color:'red',
    fontSize:16,
  },

});
