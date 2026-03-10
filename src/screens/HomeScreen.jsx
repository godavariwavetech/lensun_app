import React, {useEffect, useCallback} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  FlatList,
  Image,
  TouchableOpacity,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {useDispatch, useSelector} from 'react-redux';
import {fetchCategories, UpdatingCategoryId} from '../redux/categorySlice';
import {useNavigation} from '@react-navigation/native';
import {getCustomerAddresses} from '../redux/addressSlice';
import SkeletonLoader from '../components/SkeletonLoader';
import {fetchSubCategories} from '../redux/subcategorySlice';
import { ImageBackground } from 'react-native';

const HomeScreen = () => {
  const navigation = useNavigation();
  const dispatch = useDispatch();

  /* ---------------- REDUX SELECTORS ---------------- */

  const {selectedAddress: reduxSelectedAddress} = useSelector(
    state => state.address || {},
  );

  const customer = useSelector(state => state?.Auth?.customer);
  const customerId = customer?.id || customer?.customer_id;

  const MainCategories = useSelector(
    state => state?.category?.categories || [],
  );
  console.log(MainCategories, '>>>>>>>>>>>>>>>.');
  const categoriesLoading = useSelector(state => state?.category?.loading);

  /* ---------------- EFFECT ---------------- */

  useEffect(() => {
    dispatch(fetchCategories());

    if (customerId) {
      dispatch(getCustomerAddresses(customerId));
    }
  }, [dispatch, customerId]);

  /* ---------------- RENDER ITEM ---------------- */

  const renderItem = useCallback(
    ({item}) => {
      if (!item) return null;

      return (
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => {
            dispatch(UpdatingCategoryId(item?.id));
            // dispatch(fetchSubCategories(item?.id))
            navigation.navigate('BottomTabs');
          }}
          style={styles.card}>
          <View style={styles.cardContent}>
            <Text style={styles.cardTitle}>
              {item?.category_name || 'Category'}
            </Text>

            <Text style={styles.cardSubtitle}>
              {item?.category_tag_name || ''}
            </Text>

            {item?.category_offer ? (
              <View style={styles.offerBadge}>
                <Text style={styles.offerText}>{item?.category_offer}</Text>
              </View>
            ) : null}

            <Image
              source={{uri: item?.category_image}}
              style={styles.cardImage}
            />
          </View>
        </TouchableOpacity>
      );
    },
    [dispatch, navigation],
  );

  /* ---------------- UI ---------------- */

  if (categoriesLoading && (!MainCategories || MainCategories.length === 0)) {
    return (
      <View style={styles.container}>
        <View style={styles.header} />
        <View style={styles.searchBox} />
        <SkeletonLoader type="categoryGrid" count={6} />
      </View>
    );
  }

  return (
    
    <View style={styles.container}>
      {/* Header */}
      {/* <ImageBackground
  source={require('../assets/Logo.png')}
  style={styles.bg}
  resizeMode="cover"
>   */}


  <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.navigate('AddressList')}>
          <Text style={styles.deliverText}>
            Deliver to{' '}
            <Text numberOfLines={1} style={{fontWeight: '700'}}>
              {reduxSelectedAddress?.address_type}
            </Text>{' '}
            ▼
          </Text>
          <Text numberOfLines={1} style={styles.address}>
            {reduxSelectedAddress?.full_address}
          </Text>
        </TouchableOpacity>

        {/* <Text style={styles.address}>
          {reduxSelectedAddress?.full_address || 'Select Address'}
        </Text> */}
      </View>
      {/* </ImageBackground>   */}

      {/* Search */}
      <TouchableOpacity 
      onPress={() => navigation.navigate('Search')}
      >
      <View style={styles.searchBox}>
        <Ionicons name="search" size={20} color="#E53935" />
        <Text
          style={styles.searchInput}
        >  search for items        </Text>
         
        
        
      </View>
      </TouchableOpacity>

      {/* Grid */}
      <FlatList
        data={MainCategories}
        extraData={MainCategories}
        keyExtractor={(item, index) => item?.id?.toString() || index.toString()}
        renderItem={renderItem}
        numColumns={2}
        columnWrapperStyle={{justifyContent: 'space-between'}}
        contentContainerStyle={{paddingBottom: 20}}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

export default HomeScreen;

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF5F5',
    paddingHorizontal: 16,
    paddingTop: 25,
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
    marginTop: 30,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: {width: 0, height: 6},
    elevation: 4,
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
