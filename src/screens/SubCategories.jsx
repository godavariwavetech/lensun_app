import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';
import FloatingCart from '../components/FloatingCart';

const SUBCATEGORIES = [
  {id: 1, name: 'Basmati Rice', image: require('../assets/rice.png')},
  {id: 2, name: 'Atta & Flour', image: require('../assets/atta.png')},
  {id: 3, name: 'Pulses', image: require('../assets/pulses.png')},
  {id: 4, name: 'Masalas', image: require('../assets/spices.png')},
  {id: 5, name: 'Dry Fruits', image: require('../assets/dryfruits.png')},
  {id: 6, name: 'Cooking Oils', image: require('../assets/oil.png')},
];

const SubCategories = () => {
    const navigation = useNavigation();
  const insets = useSafeAreaInsets();

  const renderItem = ({item}) => (
    <TouchableOpacity
    onPress={()=>{
        navigation.navigate('products');

      }} 
    style={styles.card} activeOpacity={0.8}>
      <View style={styles.imageShadow}>
        <Image source={item.image} style={styles.image} />
      </View>
      <Text style={styles.title}>{item.name}</Text>
    </TouchableOpacity>
  );

  return (
    
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      <Text style={[styles.header, {paddingTop: insets.top}]}>Rice, Atta & Grains</Text>
      <FlatList
        data={SUBCATEGORIES}
        keyExtractor={item => item.id.toString()}
        numColumns={3}
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{paddingBottom: 20}}
      />
      {/* FLOATING CART */}
      <FloatingCart />
    </View>
  );
};

export default SubCategories;
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingHorizontal: 12,
    paddingTop: 16,
  },

  header: {
    fontSize: 22,
    fontWeight: '700',
    color: '#000',
    marginVertical: 16,
    marginLeft: 4,
  },

  card: {
    flex: 1,
    margin: 8,
    backgroundColor: '#fff',
    borderRadius: 18,
    alignItems: 'center',
    paddingVertical: 14,

    // Card shadow
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 8},
    shadowOpacity: 0.18,
    shadowRadius: 12,
    elevation: 8,
  },

  imageShadow: {
    backgroundColor: '#fff',
    borderRadius: 50,

    // Image shadow
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 6},
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 10,
  },

  image: {
    width: 70,
    height: 70,
    resizeMode: 'contain',
  },

  title: {
    fontSize: 13,
    fontWeight: '600',
    color: '#000',
    marginTop: 10,
    textAlign: 'center',
  },
});