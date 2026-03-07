import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ImageBackground,
  TouchableOpacity,
  Dimensions,
  StatusBar,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useDispatch, useSelector } from 'react-redux';
import { fetchOnboardingScreens } from '../redux/onboardingSlice';
import SkeletonLoader from '../components/SkeletonLoader';

const { width, height } = Dimensions.get('window');
let timeoutId=null

const Page2 = () => {


    const LoginDetails=useSelector(state=>state?.Auth.customer);
    const { rehydrated } = useSelector(state => state.Auth._persist);
    console.log(rehydrated,"[[[[[[------------------sssssssssssss------------------------------")
  
    useEffect(() => {
      // const timer = setTimeout(() => {
      // }, 1000);
  
      // return () => clearTimeout(timer);
  
      if (rehydrated) {
        console.log(LoginDetails,">>>>>>>>>>>>>>>>>>LoginDetails")
       timeoutId= setTimeout(() => {
          if (LoginDetails) {
            navigation.replace('HomeScreen');
          }
          else{
        navigation.replace('Login'); 
  
          }
        }, 2000);
      }
  
  
      
    }, [rehydrated]);
  const screens = useSelector(state => state?.onboarding?.screens || []);
  const onboardingLoading = useSelector(state => state?.onboarding?.loading);
  const navigation = useNavigation();
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(fetchOnboardingScreens());
  }, []);

  if (!rehydrated) {
    return (
      <View style={styles.container}>
        <SkeletonLoader type="onboarding" />
      </View>
    );
  }
  if (onboardingLoading && (!screens || screens.length === 0)) {
    return (
      <View style={styles.container}>
        <SkeletonLoader type="onboarding" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar translucent backgroundColor="transparent" />

      {/* BACKGROUND IMAGE */}
      <ImageBackground
        source={{ uri: screens[0]?.onboarding_image }}
        style={styles.bgImage}
        resizeMode="contain"
      >
        {/* HEADER */}
        <View style={styles.header}>
          <TouchableOpacity
          onPress={()=>{
            if(LoginDetails){
              navigation.navigate('HomeScreen')
            }
            else{
              navigation.navigate('Login')
            }
          }}
            style={styles.skipBtn}
          >
            <Text style={styles.skipText}>Skip</Text>
            <View style={styles.skipArrow}>
              <Icon name="arrow-forward" size={18} color="#fff" />
            </View>
          </TouchableOpacity>
        </View>

        {/* CONTENT */}
        <View style={styles.content}>
          <Text style={styles.title}>
            {screens[0]?.onboarding_heading}
          </Text>
          <Text style={styles.subtitle}>
            {screens[0]?.onboarding_description}
          </Text>
        </View>
      </ImageBackground>





      {/* FOOTER */}
<View style={styles.footer}>
  {/* DOTS */}
  <View style={styles.dots}>
    {[0, 1, 2].map((_, index) => (
      <View
        key={index}
        style={[
          styles.dot,
          index === 0 && styles.activeDot, // change index dynamically later
        ]}
      />
    ))}
  </View>

  {/* NEXT BUTTON */}
  <TouchableOpacity
    style={styles.nextBtn}
    onPress={()=>{
      clearTimeout(timeoutId)
      if(LoginDetails){
        navigation.navigate('HomeScreen')
      }
      else{
        navigation.navigate('Login')
      }
    }}

  >
    <Text style={styles.nextText}>Next</Text>
  </TouchableOpacity>
</View>

    </View>



  );
};

export default Page2;
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    marginTop:-22

  },

  bgImage: {
    flex: 1,
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },

  /* HEADER */
  header: {
    paddingTop: 60,
    paddingHorizontal: 20,
    alignItems: 'flex-end',
  },

  skipBtn: {
      flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 18,
    paddingHorizontal: 12,
    paddingVertical: 6,
    elevation: 5,
    position:'absolute',
    left:110,
    top:60
  },

  skipText: {
    fontSize: 16,
    color: '#D32F2F',
    marginRight: 6,
    fontWeight: '600',
  },

  skipArrow: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#D32F2F',
    justifyContent: 'center',
    alignItems: 'center',
  },

  /* CONTENT */
  content: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingHorizontal: 20,
    paddingBottom: 80,
  },

  title: {
    fontSize: 36,
    fontWeight: '800',
    color: '#000',
    marginBottom: 12,
  },

  subtitle: {
    fontSize: 17,
    color: '#333',
    lineHeight: 24,
  },
  /* FOOTER */
footer: {
  position: 'absolute',
  bottom: 30,
  left: 20,
  right: 20,
  flexDirection: 'row',
  justifyContent: 'space-between',
  alignItems: 'center',
},

dots: {
  flexDirection: 'row',
  alignItems: 'center',
},

dot: {
  width: 8,
  height: 8,
  borderRadius: 4,
  backgroundColor: '#cfcfcf',
  marginRight: 6,
},

activeDot: {
  width: 22,
  backgroundColor: '#000',
},

nextBtn: {
  backgroundColor: '#ff9800',
  paddingHorizontal: 26,
  paddingVertical: 12,
  borderRadius: 16,
  elevation: 6,
},

nextText: {
  color: '#fff',
  fontSize: 18,
  fontWeight: '700',
},

});
