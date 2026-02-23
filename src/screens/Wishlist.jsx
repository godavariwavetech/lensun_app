import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useDispatch, useSelector } from 'react-redux';
import { deleteWishlistItem, fetchWishlist } from '../redux/wishlistSlice';
import { useNavigation } from '@react-navigation/native';

const GREEN = '#138A36';


const products = [
  {
    id: '1',
    name: 'Chicken Curry Cut Pieces',
    weight: '25 kg',
    price: 90,
    mrp: 499,
    rating: 4,
    reviews: '5,357',
    image: 'https://picsum.photos/400/400?1',
  },
  {
    id: '2',
    name: 'Chicken Curry Cut Pieces',
    weight: '25 kg',
    price: 90,
    mrp: 499,
    rating: 4,
    reviews: '5,357',
    image: 'https://picsum.photos/400/400?2',
  },
  {
    id: '3',
    name: 'Chicken Curry Cut Pieces',
    weight: '40 kg',
    price: 90,
    mrp: 499,
    rating: 4,
    reviews: '5,357',
    image: 'https://picsum.photos/400/400?3',
  },
  {
    id: '4',
    name: 'Chicken Curry Cut Pieces',
    weight: '50 kg',
    price: 90,
    mrp: 499,
    rating: 4,
    reviews: '5,357',
    image: 'https://picsum.photos/400/400?4',
  },
];

const Wishlist = () => {
  const navigation = useNavigation();
     const customer = useSelector(state => state.Auth?.customer);
      const customerId = customer?.id || customer?.customer_id;
  
  const dispatch=useDispatch()
  const wishlistItems=useSelector(state=>state?.wishlist?.wishlistItems)
  console.log(wishlistItems,">>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>")

  useEffect(()=>{
    dispatch(fetchWishlist({customer_id:customerId}))
  },[customerId])

  const renderItem = ({item}) => (
    <TouchableOpacity 
     onPress={() =>
          navigation.navigate('productDetails', {
            UniqueCode: item.unique_code,
            categoryId: item.category_id,
            subCategoryId: item.sub_category_id,
          })
        }
    style={styles.card}>
      
      {/* Image Section */}
      <View style={styles.imageWrapper}>
        <Image source={{uri: item.item_image}} style={styles.image} />

        <TouchableOpacity 
        onPress={() => {
                   const WishPayload = {
                     item_id: item?.id,
                     customer_id: customerId,
                   };
                   console.log(WishPayload,">>>>>>>>>>PPPPPPPPPPaaaaaaaaaaaaYYYYYYYYYYLLLLLLLLLLLLoooooooooaaaaaaaaaaddddddddd")
                   dispatch(deleteWishlistItem(WishPayload))
                   dispatch(fetchWishlist({customer_id:customerId}))
                 }}
        style={styles.heartBtn}>
          <Icon name="heart" size={18} color="#fa0c0c" />
        </TouchableOpacity>

      {/* Weight Row */}
      <View style={styles.weightRow}>
        <View style={styles.vegDot} />
        <View style={styles.weightBadge}>
          <Text style={styles.weightText}>{item.quantity}</Text>
        </View>
      </View>

      {/* Title */}
      <Text style={styles.title} numberOfLines={2}>
        {item.item_name}
      </Text>

      {/* Rating */}
      <View style={styles.ratingRow}>
        {[1, 2, 3, 4, 5].map(star => (
          <Icon
            key={star}
            name="star"
            size={14}
            color="#FFB400"
          />
        ))}
        <Text style={styles.reviewText}>
          ({item.product_rating})
        </Text>
      </View>

      {/* Price */}
      <View style={styles.priceRow}>
        <Text style={styles.price}>₹{item.selling_price}</Text>
        <Text style={styles.mrp}>MRP ₹{item.actual_price}</Text>
      </View>
    </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity >
          <Icon name="arrow-back" size={22} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Wishlist</Text>
        <View style={{width: 22}} />
      </View>

      <FlatList
        data={wishlistItems}
        renderItem={renderItem}
        keyExtractor={item => item.id}
        numColumns={2}
        columnWrapperStyle={{
          justifyContent: 'space-between',
          paddingHorizontal: 16,
        }}
        contentContainerStyle={{paddingTop: 10}}
        showsVerticalScrollIndicator={false}
        
      />
    </View>
  );
};

export default Wishlist;
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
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
  },

  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
  },

  card: {
    width: '48%',
    marginBottom: 20,
  },

  imageWrapper: {
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: '#fff',
  },

  image: {
    width: '100%',
    height: 180,
    borderRadius: 18,
  },

  heartBtn: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: '#fff',
    width: 34,
    height: 34,
    borderRadius: 17,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
  },

  weightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },

  vegDot: {
    width: 16,
    height: 16,
    borderWidth: 2,
    borderColor: GREEN,
    borderRadius: 4,
    marginRight: 6,
  },

  weightBadge: {
    backgroundColor: '#E5E5E5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },

  weightText: {
    fontSize: 12,
    fontWeight: '600',
  },

  title: {
    marginTop: 6,
    fontSize: 15,
    fontWeight: '600',
    color: '#222',
  },

  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },

  reviewText: {
    marginLeft: 6,
    fontSize: 12,
    color: '#555',
  },

  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
  },

  price: {
    fontSize: 18,
    fontWeight: '700',
    marginRight: 8,
  },

  mrp: {
    fontSize: 13,
    color: '#777',
    textDecorationLine: 'line-through',
  },
});
