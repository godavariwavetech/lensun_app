import {useNavigation} from '@react-navigation/native';
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  StatusBar,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';

const Profile = () => {
  const navigation = useNavigation();

  /* ===================== HANDLER ===================== */
  const handleNavigate = screen => {
    navigation.navigate(screen);
  };

  /* ===================== RENDER ITEM ===================== */
  const renderItem = (icon, title, onPress) => (
    <TouchableOpacity style={styles.item} onPress={onPress}>
      <View style={styles.itemLeft}>
        <View style={styles.iconWrap}>
          <Icon name={icon} size={18} color="#C96A1B" />
        </View>
        <Text style={styles.itemText}>{title}</Text>
      </View>
      <Icon name="chevron-forward" size={18} color="#C96A1B" />
    </TouchableOpacity>
  );

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <StatusBar barStyle="light-content" backgroundColor="#C96A1B" />

      {/* ===================== HEADER ===================== */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={22} color="#fff" />
        </TouchableOpacity>

        <View style={styles.headerContent}>
          <View style={{flex: 1}}>
            <Text style={styles.name}>Sarath</Text>
            <Text style={styles.subText}>
              +91 9505376423 | sarath@gmail.com
            </Text>

            <TouchableOpacity
              style={styles.editRow}
              onPress={() => navigation.navigate('EditProfile')}>
              <Text style={styles.editText}>Edit Profile</Text>
              <Icon name="chevron-forward" size={14} color="#fff" />
            </TouchableOpacity>
          </View>

          <Image
            source={require('../assets/sarath.jpeg')}
            style={styles.avatar}
          />
        </View>
      </View>

      {/* ===================== GENERAL ===================== */}
      <Text style={styles.sectionTitle}>General</Text>
      <View style={styles.card}>
        {renderItem('person-outline', 'My Account', () =>
          handleNavigate('Page'),
        )}
        {renderItem('bookmark-outline', 'Saved Lists', () =>
          handleNavigate('Myorders'),
        )}
        {renderItem('location-outline', 'Address', () =>
          handleNavigate('AddressList'),
        )}
        {renderItem('cube-outline', 'My Orders', () =>
          handleNavigate('Myorders'),
        )}
      </View>

      {/* ===================== EARNINGS ===================== */}
      {/* <Text style={styles.sectionTitle}>Earnings</Text>
      <View style={styles.card}>
        {renderItem('gift-outline', 'Refer & Earn', () =>
          handleNavigate('Myorders'),
        )}
      </View> */}

      {/* ===================== HELP & SUPPORT ===================== */}
      <Text style={styles.sectionTitle}>Help & Support</Text>
      <View style={styles.card}>
        {renderItem('headset-outline', 'Help & Support', () =>
          handleNavigate('Myorders'),
        )}
        {renderItem('information-circle-outline', 'About Us', () =>
          handleNavigate('Myorders'),
        )}
        {renderItem('document-text-outline', 'Terms & Conditions', () =>
          handleNavigate('Myorders'),
        )}
        {renderItem('shield-checkmark-outline', 'Privacy Policy', () =>
          handleNavigate('Myorders'),
        )}
        {renderItem('refresh-outline', 'Refund Policy', () =>
          handleNavigate('Myorders'),
        )}
      </View>

      <View style={{height: 30}} />
    </ScrollView>
  );
};

export default Profile;

/* ===================== STYLES ===================== */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F6F6F6',
  },

  header: {
    backgroundColor: '#C96A1B',
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 25,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },

  backBtn: {
    marginBottom: 10,
  },

  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  name: {
    color: '#fff',
    fontSize: 22,
    fontWeight: '700',
  },

  subText: {
    color: '#F2E3D8',
    fontSize: 13,
    marginVertical: 4,
  },

  editRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },

  editText: {
    color: '#fff',
    fontSize: 13,
    marginRight: 4,
  },

  avatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    marginLeft: 12,
  },

  sectionTitle: {
    marginTop: 20,
    marginBottom: 8,
    marginHorizontal: 16,
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },

  card: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#F0C29B',
    overflow: 'hidden',
  },

  item: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F2E0CF',
  },

  itemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  iconWrap: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FFF3E8',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },

  itemText: {
    fontSize: 15,
    color: '#333',
    fontWeight: '500',
  },
});
