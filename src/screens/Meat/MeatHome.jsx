import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import {useNavigation} from '@react-navigation/native';

const MeatHome = () => {
    // const navigation = useNavigation();
    const Categories = [
    {id: 1, title: 'Meat', image: require('../../assets/mutton.png')},
    {id: 2, title: 'liver', image: require('../../assets/liver.png')},
    {id: 3, title: ' Eggs', image: require('../../assets/eggs.png')},
    {id: 4, title: ' fish', image: require('../../assets/fish.png')},
    ]
    const Products=[
        {id:1, name:"Fresh Milk", rating:4.5, price:45, mrp:60, discount:25, image:require('../../assets/milk.png')},
        {id:2, name:"Brown Eggs", rating:4.2, price:120, mrp:150, discount:20, image:require('../../assets/cat3.png')},
        {id:3, name:"Whole Wheat Bread", rating:4.8, price:35, mrp:50, discount:30, image:require('../../assets/bread.png')},
    ]
  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#A8651E" />

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* 🔶 Header Banner */}
        <View style={styles.banner}>
          <View>
            <Text style={styles.deliverText}>
              Deliver to <Text style={{fontWeight: '700'}}>Home</Text> ▼
            </Text>
            <Text style={styles.address}>dr no 72-32-7, narayana...</Text>

            <Text style={styles.fresh}>Fresh & Healthy</Text>
            <Text style={styles.grocery}>Grocery</Text>
            <Text style={styles.delivery}>Free home delivery</Text>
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
        <View style={styles.tabs}>
          <View style={styles.activeTab}>
            <Icon name="basket" size={22} color="#fff" />
            <Text style={styles.activeTabText}>Grocery</Text>
          </View>
          <Text style={styles.tabText}>Fruits & Vegetables</Text>
          <Text style={styles.tabText}>Meat & Sea Food</Text>
        </View>

        {/* 🔶 Categories */}
          <TouchableOpacity 
            >
        <View style={styles.categories}>
          
            
           
          {Categories.map((item, index) => (
            <View key={index} style={styles.categoryCard}>
              <Image source={item.image} style={styles.categoryImg} />
              <Text style={styles.categoryText}>{item.title}</Text>
            </View>
          ))}
        </View>
           </TouchableOpacity>


        {/* 🔶 Section Header */}
      <View  style={styles.sectionWrapper}>
        <Text style={styles.sectionTitle}>
            Fast selling Products
        </Text>

        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {Products.map((item,index)=>(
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



      <View  style={styles.sectionWrapper}>
        <Text style={styles.sectionTitle}>
           Beat at Price to Buy
        </Text>

        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {Products.map((item,index)=>(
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

export default MeatHome;
const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#fff'},

  banner: {
    backgroundColor: '#A8651E',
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
  shadowOffset: { width: 0, height: 10 },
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
  shadowOffset: { width: 0, height: 4 },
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




});
