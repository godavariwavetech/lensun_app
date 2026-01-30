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
      <StatusBar barStyle="light-content" backgroundColor="#B8631C" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn}>
          <Icon name="arrow-back" size={22} color="#fff" />
        </TouchableOpacity>

        <View style={styles.headerContent}>
          <View style={{flex: 1}}>
            <Text style={styles.name}>sarath</Text>
            <Text style={styles.subText}>
              +91 9505376423 | sarath@gmail.com
            </Text>

            <TouchableOpacity style={styles.editRow}>
              <Text style={styles.editText}>Edit Profile</Text>
              <Icon name="chevron-forward" size={14} color="#fff" />
            </TouchableOpacity>
          </View>

          {/* Avatar Illustration */}
          <Image
            source={require('../assets/sarath.jpeg')} // replace with your image
            style={styles.avatar}
          />
        </View>
      </View>

      {/* General */}
      <Text style={styles.sectionTitle}>General</Text>
      <View style={styles.card}>
        {renderItem('person-outline', 'My Accounts')}
        {renderItem('bookmark-outline', 'Saved Lists')}
        {renderItem('location-outline', 'Address')}
        {renderItem('cube-outline', 'My Orders')}
      </View>

      {/* Earnings */}
      <Text style={styles.sectionTitle}>Earnings</Text>
      <View style={styles.card}>
        {renderItem('gift-outline', 'Refer & Earn')}
      </View>

      {/* Help & Support */}
      <Text style={styles.sectionTitle}>Help & Support</Text>
      <View style={styles.card}>
        {renderItem('headset-outline', 'Help & Support')}
        {renderItem('information-circle-outline', 'About Us')}
        {renderItem('document-text-outline', 'Terms & Conditions')}
        {renderItem('shield-checkmark-outline', 'Privacy Policy')}
        {renderItem('refresh-outline', 'Refund Policy')}
      </View>

      <View style={{height: 30}} />
    </ScrollView>
  );
};

export default Profile;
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
    // resizeMode: 'centre',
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
