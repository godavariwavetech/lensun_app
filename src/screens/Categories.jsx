import {useNavigation} from '@react-navigation/native';
import React, {useRef, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  Animated,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import {useSelector} from 'react-redux';
import FloatingCart from '../components/FloatingCart';

const {width} = Dimensions.get('window');
const CARD_WIDTH = (width - 48) / 2;

const CategoryCard = ({item, index}) => {
  const navigation = useNavigation();

  const scale = useRef(new Animated.Value(0.9)).current;
  const translateY = useRef(new Animated.Value(20)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(scale, {
        toValue: 1,
        duration: 400,
        delay: index * 80,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 400,
        delay: index * 80,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 400,
        delay: index * 80,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const onPressIn = () => {
    Animated.spring(scale, {
      toValue: 0.95,
      useNativeDriver: true,
    }).start();
  };

  const onPressOut = () => {
    Animated.spring(scale, {
      toValue: 1,
      friction: 5,
      useNativeDriver: true,
    }).start();
  };

  const onPress = () => {
    navigation.navigate('Home', {
      selectedCategoryId: item.id,
    });
  };

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={onPress}
      onPressIn={onPressIn}
      onPressOut={onPressOut}>
      <Animated.View
        style={[
          styles.card,
          {
            transform: [{scale}, {translateY}],
            opacity,
          },
        ]}>
        <View style={styles.imageWrapper}>
          <Image source={{uri: item.category_image}} style={styles.image} />
        </View>
        <Text numberOfLines={2} style={styles.title}>
          {item.category_name}
        </Text>
      </Animated.View>
    </TouchableOpacity>
  );
};

const Categories = () => {
  const categoriesData = useSelector(
    state => state.category?.categories || [],
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={categoriesData}
        numColumns={2}
        keyExtractor={item => item.id.toString()}
        renderItem={({item, index}) => (
          <CategoryCard item={item} index={index} />
        )}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      />
      {/* FLOATING CART */}
      <FloatingCart />
    </View>
  );
};

export default Categories;
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9F9F9',
  },

  list: {
    padding: 12,
  },

  card: {
    width: CARD_WIDTH,
    height: 160,
    backgroundColor: '#fff',
    margin: 8,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',

    // iOS shadow
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 6},
    shadowOpacity: 0.08,
    shadowRadius: 12,

    // Android shadow
    elevation: 6,
  },

  imageWrapper: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#F3F3F3',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },

  image: {
    width: 55,
    height: 55,
    resizeMode: 'contain',
  },

  title: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111',
    textAlign: 'center',
    paddingHorizontal: 6,
  },
});
