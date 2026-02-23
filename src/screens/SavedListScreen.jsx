import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useDispatch, useSelector } from 'react-redux';
import { getSavedCart, removeCartItem, removeTotalCartItems, saveCart } from '../redux/cartSaveSlice';


const DATA = [
  {
    id: '1',
    itemsCount: 3,
    products: [
      {
        id: 'p1',
        name:
          'Chicken Curry Cut Small - Value Pack 1000 g (24-36 pcs) - Fresh, Antibiotic Residue Free',
        price: 351.53,
        oldPrice: 1299,
        weight: '5 kg',
        image:
          'https://i.imgur.com/8Km9tLL.jpg',
      },
      {
        id: 'p2',
        name:
          'Chicken Curry Cut Small - Value Pack 1000 g (24-36 pcs) - Fresh, Antibiotic Residue Free',
        price: 351.53,
        oldPrice: 1299,
        weight: '5 kg',
        image:
          'https://i.imgur.com/8Km9tLL.jpg',
      },
      {
        id: 'p3',
        name: 'Daawat Rozana Gold Basmati Rice Tibar (Extr..)',
        price: 351.53,
        oldPrice: 1299,
        weight: '5 kg',
        image:
          'https://i.imgur.com/zYxDCQT.png',
      },
    ],
  },
  {
    id: '2',
    itemsCount: 2,
    products: [
      {
        id: 'p4',
        name:
          'Chicken Curry Cut Small - Value Pack 1000 g (24-36 pcs) - Fresh, Antibiotic Residue Free',
        price: 351.53,
        oldPrice: 1299,
        weight: '5 kg',
        image:
          'https://i.imgur.com/8Km9tLL.jpg',
      },
      {
        id: 'p5',
        name: 'Daawat Rozana Gold Basmati Rice Tibar (Extr..)',
        price: 351.53,
        oldPrice: 1299,
        weight: '5 kg',
        image:
          'https://i.imgur.com/zYxDCQT.png',
      },
    ],
  },
];

const SavedListScreen = () => {
    const dispatch =useDispatch()
const {
  savedCartData,
  fetchLoading,
  removeLoading,
} = useSelector(state => state.cartSave);



    const customer = useSelector(state => state.Auth?.customer);
          const customerId = customer?.id || customer?.customer_id;
      
    
      useEffect(()=>{
        dispatch(getSavedCart({customer_id:customerId}))
      },[customerId])
    

    const SavedCart=useSelector((state)=>state?.cartSave?.savedCartData)
    console.log('>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>saced',SavedCart)
  const renderProduct = item => (
    <View style={styles.productCard}>
      <View style={{ flex: 1 }}>
        <Text numberOfLines={2} style={styles.productTitle}>
          {item.item_name}
        </Text>

        <View style={styles.weightRow}>
          <View style={styles.vegDot} />
          <Text style={styles.weightText}>{item.weight}</Text>
        </View>

        <View style={styles.priceRow}>
          <Text style={styles.price}>₹{item.item_price}</Text>
          <Text style={styles.oldPrice}>₹{item.actualitem_price}</Text>
        </View>

        <View style={styles.ratingRow}>
          {[1, 2, 3, 4].map(i => (
            <Icon key={i} name="star" size={14} color="#f4b400" />
          ))}
          <Icon name="star" size={14} color="#ddd" />
          {/* <Text style={styles.reviewText}>(200)</Text> */}
        </View>
      </View>

      <View style={styles.imageWrapper}>
        <Image source={{ uri: item.item_image }} style={styles.productImage} />
        <TouchableOpacity
        onPress={()=>{
          const id=item.id
          console.log(id,'????????????????????????')
          dispatch(removeCartItem({id})).unwrap()
      .then(() => {
        dispatch(getSavedCart({ customer_id: customerId }));
      });
        
        }}
        
        style={styles.deleteIcon}>
          <Icon name="trash-2" size={16} color="red" />
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderList = ({ item }) => (
    <View style={styles.listCard}>
      <View style={styles.listHeader}>
        <Text style={styles.itemsText}>Items {item.itemsCount || 0}</Text>
        <TouchableOpacity
        onPress={()=>{
          const orderid=item.order_id
          console.log(orderid,'????????????????????????')
          dispatch(removeTotalCartItems({order_id:orderid})).unwrap()
      .then(() => {
        dispatch(getSavedCart({ customer_id: customerId }));
      });
          

        }}
         
        >
          <Text style={styles.removeList}>Remove List</Text>
        </TouchableOpacity>
      </View>

      {item.items.map(product => (
        <View key={product.id}>{renderProduct(product)}</View>
      ))}

      <TouchableOpacity style={styles.addButton}>
        <Text style={styles.addButtonText}>Add to cart</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.header}>
        <Icon name="arrow-left" size={22} />
        <Text style={styles.headerTitle}>Saved List</Text>
      </View>

      <FlatList
        data={SavedCart.data}
        keyExtractor={item => item.id}
        renderItem={renderList}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
};

export default SavedListScreen;
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f4f4f4',
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff',
  },

  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginLeft: 12,
  },

  listCard: {
    backgroundColor: '#fff',
    margin: 12,
    borderRadius: 14,
    padding: 14,
    elevation: 3,
  },

  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },

  itemsText: {
    fontSize: 16,
    fontWeight: '600',
  },

  removeList: {
    color: 'red',
    fontWeight: '500',
  },

  productCard: {
    flexDirection: 'row',
    backgroundColor: '#fafafa',
    borderRadius: 12,
    padding: 10,
    marginBottom: 12,
  },

  productTitle: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 6,
  },

  weightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },

  vegDot: {
    width: 14,
    height: 14,
    borderRadius: 3,
    borderWidth: 1,
    borderColor: 'green',
    marginRight: 6,
  },

  weightText: {
    fontSize: 13,
    backgroundColor: '#eee',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },

  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  price: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'green',
  },

  oldPrice: {
    marginLeft: 8,
    textDecorationLine: 'line-through',
    color: '#888',
  },

  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },

  reviewText: {
    marginLeft: 6,
    fontSize: 12,
    color: '#666',
  },

  imageWrapper: {
    width: 90,
    height: 90,
    marginLeft: 10,
  },

  productImage: {
    width: '100%',
    height: '100%',
    borderRadius: 12,
  },

  deleteIcon: {
    position: 'absolute',
    top: 6,
    right: 6,
    backgroundColor: '#fff',
    padding: 4,
    borderRadius: 20,
    elevation: 2,
  },

  addButton: {
    backgroundColor: 'green',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 10,
  },

  addButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
