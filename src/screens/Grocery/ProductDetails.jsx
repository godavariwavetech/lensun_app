// import React from 'react';
// import {
//   View,
//   Text,
//   StyleSheet,
//   Image,
//   ScrollView,
//   TouchableOpacity,
//   StatusBar,
// } from 'react-native';
// import Icon from 'react-native-vector-icons/Ionicons';

// const ProductDetails = () => {
//   const Products = [
//     {
//       id: 1,
//       name: 'Fresh Milk',
//       rating: 4.5,
//       price: 45,
//       mrp: 60,
//       discount: 25,
//       image: require('../../assets/milk.png'),
//     },
//     {
//       id: 2,
//       name: 'Brown Eggs',
//       rating: 4.2,
//       price: 120,
//       mrp: 150,
//       discount: 20,
//       image: require('../../assets/cat3.png'),
//     },
//     {
//       id: 3,
//       name: 'Whole Wheat Bread',
//       rating: 4.8,
//       price: 35,
//       mrp: 50,
//       discount: 30,
//       image: require('../../assets/bread.png'),
//     },
//   ];

//   return (
//     <View style={styles.container}>
//       <StatusBar barStyle="dark-content" backgroundColor="#fff" />
//       <ScrollView showsVerticalScrollIndicator={false}>
//         {/* HEADER */}
//         <View style={styles.header}>
//           <Icon name="chevron-down" size={26} />
//           <View style={styles.headerIcons}>
//             <Icon name="heart-outline" size={22} />
//             <Icon name="search-outline" size={22} />
//             <Icon name="share-social-outline" size={22} />
//           </View>
//         </View>

//         {/* PRODUCT IMAGE */}
//         <Image
//           source={require('../../assets/rice.png')}
//           style={styles.mainImage}
//           resizeMode="contain"
//         />

//         {/* DOTS */}
//         <View style={styles.dots}>
//           <View style={[styles.dot, styles.activeDot]} />
//           <View style={styles.dot} />
//           <View style={styles.dot} />
//           <View style={styles.dot} />
//         </View>

//         {/* PRODUCT INFO */}
//         <View style={styles.card}>
//           <Text style={styles.title}>
//             Daawat Rozana Super Basmati Rice - 1 kg (Medium Grain)
//           </Text>

//           <Text style={styles.weight}>1 kg</Text>

//           <View style={styles.priceRow}>
//             <Text style={styles.price}>₹351</Text>
//             <Text style={styles.mrp}>MRP ₹400</Text>
//           </View>

//           <Text style={styles.unitPrice}>₹70 / 100 g</Text>

//           <TouchableOpacity>
//             <Text style={styles.viewDetails}>View Product Details ⌄</Text>
//           </TouchableOpacity>
//         </View>

//         {/* BRAND */}
//         {/* <TouchableOpacity style={styles.brandRow}>
//           <Image
//             source={require('../assets/daawat.png')}
//             style={styles.brandImg}
//           />
//           <Text style={styles.brandText}>Daawat</Text>
//           <Icon name="chevron-forward" size={20} />
//         </TouchableOpacity> */}

//         {/* SIMILAR PRODUCTS */}
//         {/* <Section title="Similar Products" />
//         <HorizontalProducts /> */}

//         {/* BRANDS */}
//         {/* <Section title="Brands in this category" />
//         <BrandsRow /> */}

//         {/* PEOPLE ALSO BOUGHT */}
//         {/* <Section title="People also Bought" />
//         <HorizontalProducts /> */}
//         {/* </ScrollView> */}

//         {/* BOTTOM BAR */}
//         {/* <View style={styles.bottomBar}>
//         <View>
//           <Text style={styles.bottomPrice}>₹97</Text>
//           <Text style={styles.bottomSub}>Inclusive of all taxes</Text>
//         </View>

//         <TouchableOpacity style={styles.addBtn}>
//           <Text style={styles.addText}>Add to cart</Text>
//         </TouchableOpacity>
//       </View> */}

//         <View style={styles.sectionWrapper}>
//           <Text style={styles.sectionTitle}>Similar Products</Text>

//           <ScrollView horizontal showsHorizontalScrollIndicator={false}>
//             {Products.map((item, index) => (
//               <View key={index} style={styles.productCard}>
//                 <Text style={styles.discount}>{item.discount}% off</Text>
//                 <Image source={item.image} style={styles.productImg} />
//                 <Text style={styles.productName}>{item.name}</Text>
//                 <Text style={styles.rating}>★ {item.rating}</Text>
//                 <View style={styles.priceRow}>
//                   <Text style={styles.price}>₹{item.price}</Text>
//                   <Text style={styles.mrp}>₹{item.mrp}</Text>
//                 </View>
//               </View>
//             ))}
//           </ScrollView>
//         </View>

//         <View style={styles.sectionWrapper}>
//           <Text style={styles.sectionTitle}>Fast selling Products</Text>

//           <ScrollView horizontal showsHorizontalScrollIndicator={false}>
//             {Products.map((item, index) => (
//               <View key={index} style={styles.productCard}>
//                 <Text style={styles.discount}>{item.discount}% off</Text>
//                 <Image source={item.image} style={styles.productImg} />
//                 <Text style={styles.productName}>{item.name}</Text>
//                 <Text style={styles.rating}>★ {item.rating}</Text>
//                 <View style={styles.priceRow}>
//                   <Text style={styles.price}>₹{item.price}</Text>
//                   <Text style={styles.mrp}>₹{item.mrp}</Text>
//                 </View>
//               </View>
//             ))}
//           </ScrollView>
//         </View>
//       </ScrollView>
//     </View>
//   );
// };

// export default ProductDetails;
// const styles = StyleSheet.create({
//   container: {flex: 1, backgroundColor: '#fff'},

//   header: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     padding: 16,
//   },
//   headerIcons: {flexDirection: 'row', gap: 16},

//   mainImage: {width: '100%', height: 260},

//   dots: {
//     flexDirection: 'row',
//     justifyContent: 'center',
//     marginVertical: 8,
//   },
//   dot: {
//     width: 6,
//     height: 6,
//     borderRadius: 3,
//     backgroundColor: '#ccc',
//     marginHorizontal: 4,
//   },
//   activeDot: {backgroundColor: '#2ECC71'},

//   card: {
//     padding: 16,
//   },

//   title: {fontSize: 18, fontWeight: '700'},
//   weight: {marginVertical: 6},
//   priceRow: {flexDirection: 'row', alignItems: 'center'},
//   price: {fontSize: 22, fontWeight: '800'},
//   mrp: {
//     marginLeft: 10,
//     textDecorationLine: 'line-through',
//     color: '#888',
//   },
//   unitPrice: {color: '#777', marginTop: 4},
//   viewDetails: {color: '#2ECC71', marginTop: 8},

//   brandRow: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     padding: 16,
//     backgroundColor: '#F9F9F9',
//     marginHorizontal: 16,
//     borderRadius: 12,
//   },
//   brandImg: {width: 28, height: 28, marginRight: 10},
//   brandText: {flex: 1, fontWeight: '600'},

//   sectionTitle: {
//     fontSize: 18,
//     fontWeight: '700',
//     marginHorizontal: 16,
//     marginTop: 20,
//     marginBottom: 10,
//   },

//   productCard: {
//     width: 150,
//     backgroundColor: '#fff',
//     borderRadius: 16,
//     padding: 10,
//     marginLeft: 16,
//     elevation: 6,
//   },
//   badge: {
//     backgroundColor: '#E8F8EE',
//     color: '#2ECC71',
//     fontSize: 12,
//     paddingHorizontal: 6,
//     borderRadius: 6,
//     alignSelf: 'flex-start',
//   },
//   productImg: {width: 100, height: 100, alignSelf: 'center'},
//   productName: {fontSize: 13, fontWeight: '600'},
//   productPrice: {fontWeight: '700', marginVertical: 6},

//   addMiniBtn: {
//     borderWidth: 1,
//     borderColor: '#2ECC71',
//     borderRadius: 8,
//     paddingVertical: 4,
//   },
//   addMiniText: {color: '#2ECC71', textAlign: 'center'},

//   brandCard: {
//     padding: 14,
//     backgroundColor: '#fff',
//     marginLeft: 16,
//     borderRadius: 14,
//     elevation: 4,
//   },

//   bottomBar: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     padding: 16,
//     borderTopWidth: 1,
//     borderColor: '#eee',
//     backgroundColor: '#fff',
//   },
//   bottomPrice: {fontSize: 20, fontWeight: '800'},
//   bottomSub: {fontSize: 12, color: '#777'},

//   addBtn: {
//     backgroundColor: '#2ECC71',
//     paddingHorizontal: 26,
//     borderRadius: 14,
//     justifyContent: 'center',
//   },
//   addText: {color: '#fff', fontSize: 16, fontWeight: '700'},
// });
 import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';

const ProductDetails = () => {
  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#000" />

      {/* IMAGE SECTION */}\
      
      <View style={styles.imageContainer}>
        <Image
          source={require('../../assets/Chicken.png')}
          style={styles.image}
        />

        {/* HEADER ICONS */}
        <View style={styles.topIcons}>
          <TouchableOpacity>
            <Icon name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>

          <View style={styles.rightIcons}>
            <Icon name="search-outline" size={22} color="#fff" />
            <Icon name="heart-outline" size={22} color="#fff" />
          </View>
        </View>

        {/* DOTS */}
        <View style={styles.dots}>
          <View style={styles.dotActive} />
          <View style={styles.dot} />
          <View style={styles.dot} />
          <View style={styles.dot} />
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* TITLE */}
        <View style={styles.section}>
          <Text style={styles.title}>Chicken Curry Cut – Small Pieces</Text>
          <Text style={styles.subTitle}>Bone-in | Small Cuts | Curry Cut</Text>
        </View>

        {/* META INFO */}
        <View style={styles.metaRow}>
          <View style={styles.metaItem}>
            <Icon name="scale-outline" size={18} />
            <Text style={styles.metaText}>500 g</Text>
          </View>
          <View style={styles.metaItem}>
            <Icon name="restaurant-outline" size={18} />
            <Text style={styles.metaText}>12–18 Pieces</Text>
          </View>
          <View style={styles.metaItem}>
            <Icon name="people-outline" size={18} />
            <Text style={styles.metaText}>Serves 4</Text>
          </View>
        </View>

        {/* DESCRIPTION */}
        <View style={styles.section}>
          <Text style={styles.desc}>
            Lensun Chicken Curry Cut is a premium cut that includes the leg,
            breast & wings. This smaller, tender cut has equal-sized pieces for
            uniform cooking and the juiciest bites. Our meaty, juicy Chicken
            Curry Cut is perfect for a family of 4.
          </Text>
        </View>

        {/* NUTRITION */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Nutritional Information (Approx values per 100 g)
          </Text>

          <View style={styles.nutritionRow}>
            {[
              {label: 'Total Energy', value: '127', unit: 'Kcal'},
              {label: 'Carbohydrate', value: '0', unit: 'g'},
              {label: 'Fat', value: '4.5', unit: 'g'},
              {label: 'Protein', value: '1', unit: 'g'},
            ].map((item, index) => (
              <View key={index} style={styles.nutritionItem}>
                <Text style={styles.nutritionValue}>
                  {item.value} {item.unit}
                </Text>
                <Text style={styles.nutritionLabel}>{item.label}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* STORAGE INFO */}
        <View style={styles.section}>
          <Text style={styles.infoText}>
            LenSun meats are chilled between 0–4°C to maintain freshness.
          </Text>
        </View>

        {/* HIGHLIGHTS */}
        <View style={styles.highlightBox}>
          <Text style={styles.highlightTitle}>
            Lensun Chicken – Key Highlights
          </Text>

          {[
            'Hygienically Processed',
            'Farm Fresh',
            'Antibiotic-Free',
            'Premium Quality Cuts',
            'Temperature Controlled (0–4°C)',
            'Vacuum Packed',
            'Fast Delivery (120 mins)',
            'Never Frozen',
            'Hand-Selected',
            'Best Value Pricing',
          ].map((item, index) => (
            <View key={index} style={styles.bulletRow}>
              <View style={styles.bullet} />
              <Text style={styles.bulletText}>{item}</Text>
            </View>
          ))}
        </View>

        {/* YOU MAY ALSO LIKE */}
        <View style={styles.section}>
          <View style={styles.likeHeader}>
            <Text style={styles.sectionTitle}>You may also like</Text>
            <Icon name="arrow-forward" size={20} />
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {[1, 2, 3].map(i => (
              <View key={i} style={styles.card}>
                <Image
                  source={require('../../assets/Chicken.png')}
                  style={styles.cardImg}
                />

                <Text style={styles.cardTitle}>
                  Chicken Curry Cut Small Pieces
                </Text>

                <View style={styles.priceRow}>
                  <Text style={styles.cardPrice}>₹164</Text>
                  <Text style={styles.cardMrp}>₹190</Text>
                </View>

                <TouchableOpacity style={styles.plusBtn}>
                  <Icon name="add" size={18} color="#fff" />
                </TouchableOpacity>
              </View>
            ))}
          </ScrollView>
        </View>

        <View style={{height: 120}} />
      </ScrollView>

      {/* BOTTOM BAR */}
      <View style={styles.bottomBar}>
        <View>
          <Text style={styles.bottomPrice}>₹189</Text>
          <Text style={styles.bottomMrp}>MRP ₹201 (incl. taxes)</Text>
        </View>

        <TouchableOpacity style={styles.cartBtn}>
          <Text style={styles.cartText}>Add to cart</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default ProductDetails;

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#fff'},

  imageContainer: {height: 300, backgroundColor: '#000'},
  image: {width: '100%', height: '100%', resizeMode: 'cover'},

  topIcons: {
    position: 'absolute',
    top: 50,
    left: 16,
    right: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  rightIcons: {flexDirection: 'row', gap: 16},

  dots: {
    position: 'absolute',
    bottom: 16,
    flexDirection: 'row',
    alignSelf: 'center',
  },
  dot: {
    width: 6,
    height: 6,
    backgroundColor: '#aaa',
    borderRadius: 3,
    margin: 4,
  },
  dotActive: {
    width: 6,
    height: 6,
    backgroundColor: 'red',
    borderRadius: 3,
    margin: 4,
  },

  section: {padding: 16},

  title: {fontSize: 20, fontWeight: '800'},
  subTitle: {color: '#666', marginTop: 4},

  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#eee',
  },
  metaItem: {alignItems: 'center'},
  metaText: {marginTop: 4, fontSize: 12},

  desc: {lineHeight: 20, color: '#444'},

  sectionTitle: {fontSize: 16, fontWeight: '700', marginBottom: 10},

  nutritionRow: {flexDirection: 'row', justifyContent: 'space-between'},
  nutritionItem: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 3,
    borderColor: '#FFD166',
    alignItems: 'center',
    justifyContent: 'center',
  },
  nutritionValue: {fontWeight: '700'},
  nutritionLabel: {fontSize: 10, textAlign: 'center'},

  infoText: {color: '#444'},

  highlightBox: {
    margin: 16,
    padding: 16,
    backgroundColor: '#FFEDED',
    borderRadius: 12,
  },
  highlightTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#D32F2F',
    marginBottom: 10,
  },

  bulletRow: {flexDirection: 'row', marginBottom: 6},
  bullet: {
    width: 6,
    height: 6,
    backgroundColor: '#D32F2F',
    borderRadius: 3,
    marginTop: 6,
    marginRight: 8,
  },
  bulletText: {color: '#333'},

  likeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  card: {
    width: 160,
    marginRight: 16,
    padding: 12,
    borderRadius: 14,
    backgroundColor: '#fff',
    elevation: 4,
  },
  cardImg: {width: '100%', height: 90, borderRadius: 10},
  cardTitle: {fontSize: 13, fontWeight: '600', marginVertical: 6},

  priceRow: {flexDirection: 'row', alignItems: 'center'},
  cardPrice: {fontWeight: '700'},
  cardMrp: {
    marginLeft: 6,
    textDecorationLine: 'line-through',
    color: '#888',
  },

  plusBtn: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    backgroundColor: '#2ECC71',
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },

  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderColor: '#eee',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  bottomPrice: {fontSize: 18, fontWeight: '800'},
  bottomMrp: {fontSize: 12, color: '#777'},

  cartBtn: {
    backgroundColor: '#D32F2F',
    paddingHorizontal: 28,
    paddingVertical: 12,
    borderRadius: 10,
  },
  cartText: {color: '#fff', fontWeight: '700'},
});

