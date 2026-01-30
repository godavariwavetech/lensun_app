import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  StatusBar,
  TextInput,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import {useNavigation} from '@react-navigation/native';
import { useDispatch,useSelector } from 'react-redux';
import { fetchCategories } from '../redux/categorySlice';
import { fetchSubCategories } from '../redux/subcategorySlice';
import { getFCMToken } from '../services/NotificationsService';
import { customerLogin } from '../redux/reducers/auth';


const Home = () => {
  const [colour,setcolour]=useState('red');
  const dispatch = useDispatch();
  const navigation = useNavigation();
  // const TOP_CATEGORIES = [
  //   {id: 1, label: 'Grocery', icon: 'basket'},
  //   {id: 2, label: 'Fruits & Vegetables', icon: 'leaf'},
  //   {id: 3, label: 'Meat ', icon: 'food-turkey'},
  //   {id: 4, label: 'Sea Food', icon: 'fish'},
  // ];
  const MainCategories=useSelector(state=>state.category.categories);
  const mobile=useSelector(state=>state.Auth)
  console.log(mobile,"99999999999999999999999999999999999999")
  useEffect(() => {
  dispatch(fetchCategories());
  dispatch(fetchSubCategories(1))
  // dispatch(customerLogin({ mobile, locationId}))
  getFCMToken()
}, [dispatch]);
  const [selectedCategory, setSelectedCategory] = useState(1);

  const Categories = [
    {id: 1, title: 'Rice, Atta & Grains', image: require('../assets/cat1.png')},
    {id: 2, title: 'Pulses & Masalas', image: require('../assets/cat2.png')},
    {id: 3, title: 'Dairy & Eggs', image: require('../assets/cat3.png')},
  ];



  const SubCategories=useSelector(state=>state.subCategory.subCategories);
  console.log(SubCategories,"************************************************")
  const Products = [
    {
      id: 1,
      name: 'Fresh Milk',
      rating: 4.5,
      price: 45,
      mrp: 60,
      discount: 25,
      image: require('../assets/milk.png'),
    },
    {
      id: 2,
      name: 'Brown Eggs',
      rating: 4.2,
      price: 120,
      mrp: 150,
      discount: 20,
      image: require('../assets/cat3.png'),
    },
    {
      id: 3,
      name: 'Whole Wheat Bread',
      rating: 4.8,
      price: 35,
      mrp: 50,
      discount: 30,
      image: require('../assets/bread.png'),
    },
  ];

  const banners = [
    {
      id: 1,
      image: require('../assets/fruitbanner.png'),
    },
  ];

  useEffect(()=>{
    if(MainCategories){
      setcolour(MainCategories[0]?.color_code)
    }
  },[MainCategories])
  return (
    <View 
    
    style={[styles.container,
      {backgroundColor: MainCategories?.color_code }
    ]}>
      <StatusBar barStyle="light-content" backgroundColor="#A8651E" />

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* 🔶 Header Banner */}
        <View style={[styles.banner,{backgroundColor:colour}]}>
          <View>
            <Text style={styles.deliverText}>
              Deliver to <Text style={{fontWeight: '700'}}>Home</Text> ▼
            </Text>
            <Text style={styles.address}>dr no 72-32-7, narayana...</Text>

            <Text style={styles.fresh}>Fresh & Healthy</Text>
            <Text style={styles.grocery}>Grocery</Text>
            <Text style={styles.delivery}>Free home delivery</Text>
          </View>

          <View>
            <Image
              source={require('../assets/grocery.png')}
              style={{width: 100, height: 120, resizeMode: 'contain'}}
            />
          </View>

          <View style={{alignItems: 'center'}}>
            <Text style={styles.off}>30%</Text>
            <Text style={styles.offText}>off</Text>
            <TouchableOpacity style={styles.orderBtn}>
              <Text style={styles.orderText}>Order Now</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* 🔶 Top Tabs */}
        <View style={styles.categoryBar}>
          {MainCategories.map(category => {
            const isSelected = selectedCategory === category.id;

            return (
              <TouchableOpacity
                key={category.id}
                onPress={() =>{
                  
                  setSelectedCategory(category.id)
                  setcolour(category?.color_code)
                  dispatch(fetchSubCategories(category.id))
                  
                  
                }}
                style={[
                  styles.categoryButton,
                  isSelected && {backgroundColor: category.color_code},
                ]}>
                {/* <Icon
                  name={category.category_image
}
                  size={22}
                  color={isSelected ? '#ffffff' : '#888888'}
                /> */}
                <Image source={{uri:category.category_image}} style={{width:22,height:22}}/>

                <Text
                  style={[
                    styles.categoryLabel,
                    isSelected && styles.categoryLabelSelected,
                  ]}>
                  {category.category_name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: '#F2F3F5',
            marginHorizontal: 16,
            marginBottom: 1,
            paddingHorizontal: 12,
            borderRadius: 12,
            height: 44,
          }}>

          <TouchableOpacity 
          onPress={()=>navigation.navigate('Search')}>
            <Icon name="search-outline" size={20} color="#888" />

          <TextInput
            placeholder="Search for products"
            placeholderTextColor="#999"
            style={{
              flex: 1,
              marginLeft: 8,
              fontSize: 14,
              color: '#111',
            }}
          />
          </TouchableOpacity>
        </View>

        {/* banner */}

        <View>
          
            {banners.map(banner => (
              <Image
                key={banner.id}
                source={banner.image}
                style={{width: '100%', height: 180, resizeMode: 'cover',borderRadius:12, marginTop:16}}
              />
            ))}
        </View>


        {/* 🔶 Categories */}
       <View style={styles.sectionWrapper}>
  <Text style={styles.sectionTitle}>Shop By Category</Text>

  <View style={styles.categories}>
    {SubCategories.map((item) => (
      <TouchableOpacity
        key={item.id}
        style={styles.categoryCard}
        onPress={() => {
          navigation.navigate('products', { category_id:selectedCategory,subCategory:item.id})}}
      >
        <Image style={styles.categoryImg}  source={{uri:item.sub_category_image}} />
        <Text style={styles.categoryText}>{item.sub_category_name}</Text>
      </TouchableOpacity>
    ))}
  </View>
</View>


        {/* 🔶 Section Header */}
        <View style={styles.sectionWrapper}>
          <Text style={styles.sectionTitle}>Fast selling Products</Text>

          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {Products.map((item, index) => (
              <View key={index} style={styles.productCard}>
                <Text style={styles.discount}>{item.discount}% off</Text>
                <Image source={item.image} style={styles.productImg} />
                <Text style={styles.productName}>{item.name}</Text>
                <Text style={styles.rating}>★ {item.rating}</Text>
                <View style={styles.priceRow}>
                  <Text style={styles.price}>₹{item.price}</Text>
                  <Text style={styles.mrp}>₹{item.mrp}</Text>
                </View>
              </View>
            ))}
          </ScrollView>
        </View>

        <View style={styles.sectionWrapper}>
          <Text style={styles.sectionTitle}>Beat at Price to Buy</Text>

          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {Products.map((item, index) => (
              <View key={index} style={styles.productCard}>
                <Text style={styles.discount}>{item.discount}% off</Text>
                <Image source={item.image} style={styles.productImg} />
                <Text style={styles.productName}>{item.name}</Text>
                <Text style={styles.rating}>★ {item.rating}</Text>
                <View style={styles.priceRow}>
                  <Text style={styles.price}>₹{item.price}</Text>
                  <Text style={styles.mrp}>₹{item.mrp}</Text>
                </View>
              </View>
            ))}
          </ScrollView>
        </View>
      </ScrollView>

      {/* 🔶 Floating Cart
      <View style={styles.cartBar}>
        <Text style={styles.cartText}>1 Item</Text>
        <Text style={styles.cartSub}>View Cart →</Text>
      </View> */}
    </View>
  );
};

export default Home;
const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#fff'},

  banner: {
    backgroundColor: '#e78412',
    padding: 25,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 40,
  },

  deliverText: {color: '#fff', fontSize: 16},
  address: {color: '#eee', fontSize: 12},
  fresh: {color: '#fff', marginTop: 10},
  grocery: {fontSize: 32, color: '#FFE600', fontWeight: '800'},
  delivery: {color: '#fff'},

  off: {fontSize: 40, color: '#FFE600', fontWeight: '800'},
  offText: {color: '#fff', textAlign: 'center'},
  orderBtn: {
    backgroundColor: '#FFE600',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    marginTop: 6,
  },
  orderText: {fontWeight: '700'},

  tabs: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
  },
  activeTab: {
    backgroundColor: '#A8651E',
    padding: 10,
    borderRadius: 12,
    marginRight: 10,
    alignItems: 'center',
  },
  activeTabText: {color: '#fff', fontSize: 12},
  tabText: {marginHorizontal: 10, color: '#666'},

  categories: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
    padding: 10,
  },
  categoryCard: {
    width: '30%',
    backgroundColor: '#FFF5EA',
    borderRadius: 16,
    alignItems: 'center',
    padding: 10,
    marginBottom: 12,
  },
  categoryImg: {width: 60, height: 60, resizeMode: 'contain'},
  categoryText: {fontSize: 12, textAlign: 'center', marginTop: 6},

  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
  },
  sectionTitle: {fontSize: 20, fontWeight: '700'},

  productCard: {
    width: 160,
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 12,
    marginLeft: 16,
    marginBottom: 16,

    // DARK SHADOW (iOS)
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 10},
    shadowOpacity: 0.25,
    shadowRadius: 16,

    // DARK SHADOW (Android)
    elevation: 12,
  },

  discount: {
    position: 'absolute',
    top: 10,
    left: 10,
    backgroundColor: '#1DB954',
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    zIndex: 2,

    // Badge shadow
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.35,
    shadowRadius: 6,
    elevation: 6,
  },

  productImg: {
    width: 110,
    height: 110,
    resizeMode: 'contain',
    alignSelf: 'center',
    marginTop: 14,
    marginBottom: 10,
  },

  rating: {fontSize: 12},
  productName: {fontSize: 13, fontWeight: '600'},
  priceRow: {flexDirection: 'row', alignItems: 'center'},
  price: {fontSize: 16, fontWeight: '700'},
  mrp: {
    marginLeft: 8,
    textDecorationLine: 'line-through',
    color: '#999',
  },

  cartBar: {
    position: 'absolute',
    bottom: 70,
    alignSelf: 'center',
    backgroundColor: '#000',
    padding: 14,
    borderRadius: 30,
    flexDirection: 'row',
  },
  cartText: {color: '#fff', fontWeight: '700'},
  cartSub: {color: '#fff', marginLeft: 10},

  bottomTab: {
    height: 60,
    borderTopWidth: 1,
    borderColor: '#eee',
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },

  sectionWrapper: {
    marginTop: 20,
  },

  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#000',
    marginHorizontal: 16,
    marginBottom: 12,
  },

  productCard: {
    width: 160,
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 12,
    marginLeft: 16,
    marginBottom: 10,

    // iOS shadow
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.08,
    shadowRadius: 10,

    // Android shadow
    elevation: 5,
  },

  discount: {
    position: 'absolute',
    top: 10,
    left: 10,
    backgroundColor: '#1DB954',
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    zIndex: 1,
  },

  productImg: {
    width: 110,
    height: 110,
    resizeMode: 'contain',
    alignSelf: 'center',
    marginTop: 10,
    marginBottom: 8,
  },

  productName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
    marginBottom: 4,
  },

  rating: {
    fontSize: 13,
    color: '#444',
    marginBottom: 6,
  },

  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  price: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000',
  },

  mrp: {
    fontSize: 14,
    color: '#999',
    marginLeft: 8,
    textDecorationLine: 'line-through',
  },

  categoryBar: {
    flexDirection: 'row',
    // paddingHorizontal: 12,
    // paddingVertical: 10,
    justifyContent: 'space-between',
  },

  categoryButton: {
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    // borderRadius: 12,
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
  },

  categoryButtonSelected: {
    backgroundColor: '#A8651E',
  },

  categoryLabel: {
    fontSize: 12,
    color: '#888',
    marginTop: 4,
  },

  categoryLabelSelected: {
    color: '#fff',
    fontWeight: '600',
  },
});
