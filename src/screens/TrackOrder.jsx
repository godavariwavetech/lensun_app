import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  TouchableOpacity,
  ScrollView,
  Image,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';

const TrackOrder = () => {
  const navigation = useNavigation();
  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0A8F2F" />

      {/* ================= HEADER ================= */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={22} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Track Order</Text>
        <View style={{width: 22}} />
      </View>

      {/* ================= MAP PLACEHOLDER ================= */}
      <View style={styles.mapContainer}>
        {/* Replace this with react-native-maps later */}
        <Image
          source={require('../assets/mapplaceholder.png')} // dummy image
          style={styles.map}
        />

        {/* ================= ORDER STATUS CARD ================= */}
        <View style={styles.statusCard}>
          <View style={styles.statusHeader}>
            <Text style={styles.orderReceived}>Order Received!</Text>

            <View style={styles.timeBox}>
              <Text style={styles.arrivingText}>Arriving In</Text>
              <Text style={styles.timeText}>20</Text>
              <Text style={styles.minsText}>Mins</Text>
            </View>
          </View>

          <Text style={styles.addressText}>
            To | Home{'\n'}
            Dno 72-32-8 Near Sai Baba Temple, Near Cyclone Colony Food
            Gowdence...
          </Text>

          <View style={styles.progressBar}>
            <View style={styles.progressFill} />
          </View>

          <View style={styles.bottomRow}>
            <TouchableOpacity style={styles.cancelBtn}>
              <Text style={styles.cancelText}>✕ Cancel</Text>
            </TouchableOpacity>

            <Text style={styles.timerText}>
              Confirming Order in 00:57
            </Text>
          </View>
        </View>
      </View>

      {/* ================= CONTENT ================= */}
      <ScrollView showsVerticalScrollIndicator={false}>
        ================= WHILE YOU WAIT =================
        <Text style={styles.sectionTitle}>WHILE YOU WAIT</Text>
        <Image
          source={require('../assets/fruitbanner.png')}
          style={styles.banner}
        />

        {/* ================= MORE OFFERS ================= */}
        <Text style={styles.sectionTitle}>MORE OFFERS</Text>
        <Image
          source={require('../assets/grocerybanner.png')} 
          style={styles.banner}
        />

        {/* ================= ORDER DETAILS ================= */}
        <Text style={styles.sectionTitle}>ORDER DETAILS</Text>

        <View style={styles.detailsCard}>
          <View style={styles.storeRow}>
            <Text style={styles.storeName}>Oven Cakes & Desserts</Text>
            <Icon name="call-outline" size={18} color="#0A8F2F" />
          </View>

          <Text style={styles.storeAddress}>
            Opp: Union Bank, Anala Venkatappa Rao Rd, Syamala Nagar,
            Rajamahendravaram, Andhra Pradesh 533103
          </Text>
        </View>

        <View style={styles.detailsCard}>
          <View style={styles.storeRow}>
            <Text style={styles.storeName}>Home</Text>
            <Icon name="create-outline" size={18} color="#0A8F2F" />
          </View>

          <Text style={styles.storeAddress}>
            Dno 72-32-8 Near Sai Baba Temple, Near Cyclone Colony Food
            Gowdence...
          </Text>
        </View>

        <View style={{height: 20}} />
      </ScrollView>
    </View>
  );
};

export default TrackOrder;
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },

  header: {
    height: 76,
    backgroundColor: '#0A8F2F',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    justifyContent: 'space-between',
  },

  headerTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
    paddingTop:10,
  },

  mapContainer: {
    height: 360,
    backgroundColor: '#ddd',
  },

  map: {
    width: '100%',
    height: '100%',
  },

  statusCard: {
    position: 'absolute',
    bottom: -40,
    left: 16,
    right: 16,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    elevation: 5,
  },

  statusHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  orderReceived: {
    fontSize: 16,
    fontWeight: '700',
    color: '#000',
  },

  timeBox: {
    backgroundColor: '#0A8F2F',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    alignItems: 'center',
  },

  arrivingText: {
    fontSize: 10,
    color: '#fff',
  },

  timeText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
  },

  minsText: {
    fontSize: 10,
    color: '#fff',
  },

  addressText: {
    fontSize: 13,
    color: '#555',
    marginVertical: 8,
  },

  progressBar: {
    height: 4,
    backgroundColor: '#E0E0E0',
    borderRadius: 2,
    marginVertical: 8,
  },

  progressFill: {
    width: '40%',
    height: '100%',
    backgroundColor: '#E53935',
    borderRadius: 2,
  },

  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  cancelBtn: {
    borderWidth: 1,
    borderColor: '#E53935',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },

  cancelText: {
    color: '#E53935',
    fontSize: 12,
  },

  timerText: {
    fontSize: 12,
    color: '#777',
  },

  sectionTitle: {
    marginTop: 60,
    marginBottom: 10,
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '600',
    color: '#777',
  },

  banner: {
    height: 120,
    // marginHorizontal: 16,
    padding:50,
    borderRadius: 20,
    resizeMode: 'cover',
    marginBottom: 16,
    width:"100%"
  },

  detailsCard: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
  },

  storeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  storeName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#000',
  },

  storeAddress: {
    fontSize: 13,
    color: '#555',
    marginTop: 6,
    lineHeight: 18,
  },
});
