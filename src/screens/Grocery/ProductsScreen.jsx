import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  TextInput,
  StatusBar,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProducts } from '../../redux/productSlice';

// const PRODUCTS = [
//   {
//     id: '1',
//     name: 'Fresh Apples',
//     price: '₹120 / kg',
//     image: require('../../assets/fruits.png'),
//   },
//   {
//     id: '2',
//     name: 'Chicken Curry Cut',
//     price: '₹280 / kg',
//     image: require('../../assets/Page2.png'),
//   },
//   {
//     id: '3',
//     name: 'Tomatoes',
//     price: '₹40 / kg',
//     image: require('../../assets/fruits.png'),
//   },
//   {
//     id: '4',
//     name: 'Soft Drinks',
//     price: '₹90',
//     image: require('../../assets/softdrinks.png'),
//   },
// ];

// const SubCategories = [
//   {id: '0', name: 'All', image: require('../../assets/All.png')},
//   {id: '1', name: 'Vegetables', image: require('../../assets/vegetables.png')},
//   {id: '2', name: 'Fruits', image: require('../../assets/Fruit.png')},
//   {id: '3', name: 'Dairy', image: require('../../assets/milk.png')},
//   {id: '4', name: 'Bakery', image: require('../../assets/bread.png')},
// ];


const ProductsScreen = ({route}) => {
const dispatch=useDispatch();
const PRODUCTS = useSelector(state=>state.products.products);
const categoryId=route?.params?.category_id
const subCategoryId=route?.params?.subCategory
// console.log(subCategoryId,"44444444444444444444444444444444444444444444444444")
console.log(route?.params,"5555")
useEffect(() => {
  dispatch(fetchProducts({categoryId, subCategoryId}));
}, [dispatch]);


const SubCategories = useSelector(state=>state.subCategory.subCategories);
// console.log(SubCategories,"55555555555555555555555555555555555555555555555555555")

  const navigation = useNavigation();
  const [activeCategory, setActiveCategory] = useState('1');

  /* Product Card */
  const renderProduct = ({item}) => (
    <View style={styles.productCard}>
      <TouchableOpacity
        onPress={() => navigation.navigate('productDetails',{categoryId})}>
        <Image source={{uri:item.item_image}} style={styles.productImage} />
        <Text style={styles.productName}>{item.item_name}</Text>
        <Text style={styles.productPrice}>{item.selling_price}</Text>

        <TouchableOpacity style={styles.addBtn}>
          <Text style={styles.addText}>ADD</Text>
        </TouchableOpacity>
      </TouchableOpacity>
    </View>
  );

  /* Sidebar Category */
  const renderCategory = ({item}) => {
    const isActive = activeCategory === item.id;

    return (
      <TouchableOpacity
        onPress={() => {
          dispatch(fetchProducts({categoryId,subCategoryId:item.id}))
          setActiveCategory(item.id)
       } }
        style={[
          styles.categoryItem,
          isActive && styles.activeCategory,
        ]}>
          
        <Image source={{uri:item.sub_category_image}} style={styles.categoryIcon} />
        <Text
          style={[
            styles.categoryText,
            isActive && styles.activeCategoryText,
          ]}>
          {item.sub_category_name}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      {/* Header */}
      <Text style={styles.header}>Products</Text>

      {/* Search */}
      <View style={styles.searchBox}>
        <TextInput
          placeholder="Search groceries..."
          placeholderTextColor="#999"
          style={styles.searchInput}
        />
      </View>

      {/* MAIN CONTENT */}
      <View style={styles.content}>
        {/* LEFT SIDEBAR */}
        <View style={styles.sidebar}>
          <FlatList
            data={SubCategories}
            renderItem={renderCategory}
            keyExtractor={item => item.id}
            showsVerticalScrollIndicator={false}
          />
        </View>

        {/* RIGHT PRODUCTS */}
        <View style={styles.products}>
          <FlatList
            data={PRODUCTS}
            renderItem={renderProduct}
            keyExtractor={item => item.id}
            numColumns={2}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{paddingBottom: 20}}
          />
        </View>
      </View>
    </View>
  );
};

export default ProductsScreen;
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingTop: 20,
  },

  header: {
    fontSize: 28,
    fontWeight: '800',
    marginBottom: 14,
  },

  searchBox: {
    height: 46,
    borderRadius: 14,
    backgroundColor: '#F2F2F2',
    paddingHorizontal: 14,
    justifyContent: 'center',
    marginBottom: 16,
  },

  searchInput: {
    fontSize: 16,
  },

  content: {
    flex: 1,
    flexDirection: 'row',
  },

  /* SIDEBAR */
  sidebar: {
    width: 90,
    marginRight: 10,
  },

  categoryItem: {
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 14,
    marginBottom: 10,
    backgroundColor: '#F5F5F5',
  },

  activeCategory: {
    backgroundColor: '#E8F7EC',
  },

  categoryIcon: {
    width: 36,
    height: 36,
    resizeMode: 'contain',
    marginBottom: 6,
  },

  categoryText: {
    fontSize: 12,
    color: '#555',
    textAlign: 'center',
  },

  activeCategoryText: {
    color: '#0A9F1C',
    fontWeight: '700',
  },

  /* PRODUCTS */
  products: {
    flex: 1,
  },

  productCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 12,
    margin: 6,
    elevation: 4,
  },

  productImage: {
    width: '100%',
    height: 100,
    resizeMode: 'contain',
    marginBottom: 8,
  },

  productName: {
    fontSize: 15,
    fontWeight: '600',
  },

  productPrice: {
    fontSize: 13,
    color: '#666',
    marginVertical: 6,
  },

  addBtn: {
    height: 34,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#0A9F1C',
    justifyContent: 'center',
    alignItems: 'center',
  },

  addText: {
    color: '#0A9F1C',
    fontWeight: '700',
  },
});
