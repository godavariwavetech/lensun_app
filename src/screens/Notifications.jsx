import React, {useCallback, useEffect, useState, useMemo} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  StatusBar,
  RefreshControl,
  ActivityIndicator,
  TextInput,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import {useSelector} from 'react-redux';
import {useNavigation} from '@react-navigation/native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import OptimizedImage from '../components/OptimizedImage';
import api from '../utils/api';

const ORANGE = '#FF5900';

// "Just now", "5m ago", "3h ago", "2d ago", else a short date
const formatTime = iso => {
  if (!iso) return '';
  const date = new Date(iso);
  const diffMin = Math.floor((Date.now() - date.getTime()) / 60000);
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString('en-IN', {day: 'numeric', month: 'short'});
};

const NotificationCard = React.memo(({item}) => (
  <View style={styles.card}>
    {item?.item_image ? (
      <OptimizedImage uri={item.item_image} style={styles.thumb} />
    ) : (
      <View style={styles.iconCircle}>
        <Icon name="notifications" size={20} color={ORANGE} />
      </View>
    )}

    <View style={styles.cardBody}>
      <View style={styles.titleRow}>
        <Text style={styles.title} numberOfLines={1}>
          {item?.notification_title?.trim()}
        </Text>
        <Text style={styles.time}>{formatTime(item?.i_ts)}</Text>
      </View>

      {!!item?.notification_description?.trim() && (
        <Text style={styles.description}>
          {item.notification_description.trim()}
        </Text>
      )}

      {!!item?.item_name && (
        <Text style={styles.itemName} numberOfLines={1}>
          {item.item_name}
        </Text>
      )}
    </View>
  </View>
));

const Notifications = () => {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const customer = useSelector(state => state?.Auth?.customer);
  const customerId = customer?.id || customer?.customer_id;

  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [searchText, setSearchText] = useState('');

  const loadNotifications = useCallback(async () => {
    if (!customerId) {
      setLoading(false);
      return;
    }
    try {
      setError(null);
      const response = await api.post('/public_app/getnotificationsforapp', {
        customer_id: customerId,
      });
      setNotifications(response?.data?.data || []);
    } catch (e) {
      setError('Unable to load notifications');
    } finally {
      setLoading(false);
    }
  }, [customerId]);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadNotifications();
    setRefreshing(false);
  };

  // Filter notifications based on search text
  const filteredNotifications = useMemo(() => {
    if (!searchText.trim()) {
      return notifications;
    }
    const query = searchText.toLowerCase();
    return notifications.filter(item =>
      (item?.notification_title?.toLowerCase().includes(query) ||
      item?.notification_description?.toLowerCase().includes(query) ||
      item?.item_name?.toLowerCase().includes(query))
    );
  }, [notifications, searchText]);

  const renderItem = useCallback(
    ({item}) => <NotificationCard item={item} />,
    [],
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      {/* HEADER */}
      {/* The navigator applies the status-bar inset, so this is plain spacing */}
      <View style={[styles.header, ]}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
          <Icon name="arrow-back" size={22} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Notifications</Text>
        <View style={{width: 22}} />
      </View>

      {/* SEARCH BAR */}
      <View style={styles.searchContainer}>
        <Icon name="search-outline" size={18} color="#999" />
        <TextInput
          style={styles.searchInput}
          placeholder="Search notifications..."
          placeholderTextColor="#999"
          value={searchText}
          onChangeText={setSearchText}
        />
        {searchText.length > 0 && (
          <TouchableOpacity onPress={() => setSearchText('')}>
            <Icon name="close-circle" size={18} color="#999" />
          </TouchableOpacity>
        )}
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={ORANGE} />
        </View>
      ) : (
        <FlatList
          data={filteredNotifications}
          keyExtractor={(item, index) => `${item?.id ?? 'n'}-${index}`}
          renderItem={renderItem}
          contentContainerStyle={
            filteredNotifications.length === 0 ? styles.emptyList : styles.list
          }
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[ORANGE]}
              tintColor={ORANGE}
            />
          }
          ListEmptyComponent={
            <View style={styles.center}>
              <Icon
                name={error ? 'cloud-offline-outline' : searchText ? 'search-outline' : 'notifications-off-outline'}
                size={72}
                color="#ccc"
              />
              <Text style={styles.emptyTitle}>
                {error || (searchText ? 'No results found' : 'No notifications yet')}
              </Text>
              <Text style={styles.emptySubText}>
                {error
                  ? 'Pull down to try again.'
                  : searchText ? 'Try a different search term.'
                  : "We'll let you know about offers and order updates here."}
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
};

export default Notifications;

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
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    shadowOffset: {width: 0, height: 2},
    paddingTop: '15%'
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000',
  },

  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 12,
    marginVertical: 12,
    paddingHorizontal: 12,
    minHeight: 48,
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    elevation: 1,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 3,
    shadowOffset: {width: 0, height: 1},
  },

  searchInput: {
    flex: 1,
    marginHorizontal: 10,
    fontSize: 14,
    color: '#222',
    paddingVertical: 10,
  },

  list: {
    padding: 12,
    gap: 10,
  },
  emptyList: {
    flexGrow: 1,
  },

  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 12,
    elevation: 1,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    shadowOffset: {width: 0, height: 1},
  },
  iconCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#FFF1E8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumb: {
    width: 42,
    height: 42,
    borderRadius: 10,
    backgroundColor: '#F2F2F2',
  },
  cardBody: {
    flex: 1,
    marginLeft: 12,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    flex: 1,
    fontSize: 15,
    fontWeight: '700',
    color: '#222',
  },
  time: {
    fontSize: 11,
    color: '#999',
    marginLeft: 8,
  },
  description: {
    fontSize: 13,
    lineHeight: 18,
    color: '#555',
    marginTop: 4,
  },
  itemName: {
    fontSize: 12,
    fontWeight: '600',
    color: ORANGE,
    marginTop: 6,
  },

  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#333',
    marginTop: 14,
  },
  emptySubText: {
    fontSize: 13,
    color: '#888',
    textAlign: 'center',
    marginTop: 6,
  },
});
