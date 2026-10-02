import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Platform,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { fetchProductDetails } from '../../redux/ProductDetailsSlice';
import SkeletonLoader from '../../components/SkeletonLoader';

const ProductDetails = ({route}) => {
  const Details=useSelector(state=>state.productDetails.product);
  const productDetailsLoading = useSelector(state => state.productDetails.loading);
  const dispatch=useDispatch();
  const navigation = useNavigation();

  useEffect(()=>{
    dispatch(fetchProductDetails(route?.params?.UniqueCode));
  },[route?.params]);

  if (productDetailsLoading && !Details) {
    return (
      <View style={styles.container}>
        <SkeletonLoader type="productDetail" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle={Platform.OS === 'android' ? 'dark-content' : 'light-content'}
        backgroundColor={Platform.OS === 'android' ? '#fff' : '#000'}
      />

      {/* IMAGE SECTION */}\
      
      <View style={styles.imageContainer}>
        <Image
          // source={{uri:Details}}
          style={styles.image}
        />

        {/* HEADER ICONS */}
        <View style={styles.topIcons}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Icon name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>

          {/* <View style={styles.rightIcons}>
            <Icon name="search-outline" size={22} color="#fff" />
            <Icon name="heart-outline" size={22} color="#fff" />
          </View> */}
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
          <Text style={styles.title}>{Details.item_name}</Text>
          <Text style={styles.subTitle}>{Details.item_description}</Text>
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

        

        {/* HIGHLIGHTS */}
        <View style={styles.highlightBox}>
          <Text style={styles.highlightTitle}>
            {Details.item_name}
          </Text>

          {Details.key_highlights.map((item, index) => (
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

