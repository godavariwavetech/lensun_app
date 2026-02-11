import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TextInput,
  FlatList,
  Image,
  TouchableOpacity,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCategories, UpdatingCategoryId } from '../redux/categorySlice';
import { useNavigation } from '@react-navigation/native';
import { getCustomerAddresses } from '../redux/addressSlice';


const HomeScreen = () => {
      const {addressList, loading: addressLoading, error: addressError, selectedAddress: reduxSelectedAddress} = useSelector(state => state.address);
  
   
    const navigation=useNavigation()
    const dispatch=useDispatch()
    const customer = useSelector(state => state.Auth?.customer);
    const customerId = customer?.id || customer?.customer_id;
      const MainCategories = useSelector(state => state?.category?.categories
        
);

      console.log(MainCategories,'****************')
      useEffect(()=>{
            dispatch(fetchCategories());
            if (customerId) {
              dispatch(getCustomerAddresses(customerId));
            }
      },[dispatch, customerId])
    
  const renderItem = ({ item }) => (
    
    <TouchableOpacity 
    onPress={()=>{
        dispatch(UpdatingCategoryId(item.id))
        navigation.navigate('BottomTabs')
        
    }}
    
    style={styles.card}>
      <View style={styles.cardContent}>
        <Text style={styles.cardTitle}>{item.category_name}</Text>
        {/* <Text style={styles.cardSubtitle}>{item.subtitle}</Text> */}

        <View style={styles.offerBadge}>
          <Text style={styles.offerText}>Up to 50% OFF</Text>
        </View>

        <Image source={{ uri: item.category_image }} style={styles.cardImage} />
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.deliverText}>
          Deliver to <Text style={styles.bold}>{reduxSelectedAddress?.address_type}</Text>{' '}
          <Ionicons name="chevron-down" size={16} />
        </Text>
        <Text style={styles.address}>{reduxSelectedAddress?.full_address}</Text>
      </View>

      {/* Search */}
      <View style={styles.searchBox}>
        <Ionicons name="search" size={20} color="#E53935" />
        <TextInput
          placeholder="Search for accessories"
          placeholderTextColor="#999"
          style={styles.searchInput}
        />
      </View>

      {/* Grid */}
      <FlatList
        data={MainCategories}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        numColumns={2}
        columnWrapperStyle={{ justifyContent: 'space-between' }}
        contentContainerStyle={{ paddingBottom: 20 }}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
};

export default HomeScreen;
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF5F5',
    paddingHorizontal: 16,
    padding:25,
   
  },

  header: {
    marginBottom: 16,
  },

  deliverText: {
    fontSize: 16,
    color: '#333',
  },

  bold: {
    fontWeight: '700',
  },

  address: {
    fontSize: 13,
    color: '#666',
    marginTop: 2,
  },

  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#E53935',
    borderRadius: 14,
    paddingHorizontal: 12,
    height: 50,
    marginBottom: 20,
    backgroundColor: '#FFF',
  },

  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 15,
  },

  card: {
    width: '48%',
    backgroundColor: '#FFF',
    borderRadius: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
    marginTop:30
  },

  cardContent: {
    padding: 14,
  },

  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#222',
  },

  cardSubtitle: {
    fontSize: 13,
    color: '#666',
    marginVertical: 4,
  },

  offerBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#FFEAEA',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    marginVertical: 8,
  },

  offerText: {
    color: '#E53935',
    fontSize: 12,
    fontWeight: '600',
  },

  cardImage: {
    width: '100%',
    height: 110,
    resizeMode: 'contain',
    marginTop: 10,
  },
});
