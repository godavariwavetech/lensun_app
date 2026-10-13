import React, {useCallback, useEffect, useRef, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  StatusBar,
  RefreshControl,
  ActivityIndicator,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useSelector} from 'react-redux';
import {useNavigation} from '@react-navigation/native';
import OptimizedImage from '../components/OptimizedImage';
import api from '../utils/api';

const ORANGE = '#FF5900';
const EMPTY_STATE = {readIds: [], deletedIds: []};

const notificationKey = item =>
  String(
    item?.notification_id ??
      item?.id ??
      [
        item?.i_ts,
        item?.notification_title,
        item?.notification_description,
        item?.item_name,
      ].join('|'),
  );

const isServerRead = item =>
  item?.is_read === true ||
  item?.is_read === 1 ||
  item?.is_read === '1' ||
  item?.read_status === 1 ||
  item?.read_status === '1';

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

const NotificationCard = React.memo(({item, isRead, onMarkRead, onDelete}) => (
  <View style={[styles.card, !isRead && styles.unreadCard]}>
    {item?.item_image ? (
      <OptimizedImage uri={item.item_image} style={styles.thumb} />
    ) : (
      <View style={styles.iconCircle}>
        <Icon name="notifications" size={20} color={ORANGE} />
      </View>
    )}

    <View style={styles.cardBody}>
      <View style={styles.titleRow}>
        {!isRead && <View style={styles.unreadDot} />}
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

      <View style={styles.actions}>
        {!isRead && (
          <TouchableOpacity
            style={styles.readButton}
            onPress={onMarkRead}
            accessibilityRole="button"
            accessibilityLabel="Mark notification as read">
            <Icon name="checkmark-circle-outline" size={17} color={ORANGE} />
            <Text style={styles.readButtonText}>Mark as read</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={onDelete}
          accessibilityRole="button"
          accessibilityLabel="Delete notification">
          <Icon name="trash-outline" size={18} color="#b42318" />
          <Text style={styles.deleteButtonText}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  </View>
));

const Notifications = () => {
  const navigation = useNavigation();
  const customer = useSelector(state => state?.Auth?.customer);
  const customerId = customer?.id || customer?.customer_id;

  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [savedState, setSavedState] = useState(EMPTY_STATE);
  const savedStateRef = useRef(EMPTY_STATE);
  const actionPendingRef = useRef(false);
  const storageKey = customerId
    ? `@lensun:notifications:${customerId}`
    : null;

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
    let active = true;

    const initialize = async () => {
      setLoading(true);
      try {
        const stored = storageKey ? await AsyncStorage.getItem(storageKey) : null;
        if (!active) {
          return;
        }
        const parsed = stored ? JSON.parse(stored) : EMPTY_STATE;
        const next = {
          readIds: Array.isArray(parsed.readIds) ? parsed.readIds : [],
          deletedIds: Array.isArray(parsed.deletedIds) ? parsed.deletedIds : [],
        };
        savedStateRef.current = next;
        setSavedState(next);
      } catch (storageError) {
        if (!active) {
          return;
        }
        savedStateRef.current = EMPTY_STATE;
        setSavedState(EMPTY_STATE);
        setError('Could not load saved notification changes.');
      }
      if (active) {
        await loadNotifications();
      }
    };

    initialize();
    return () => {
      active = false;
    };
  }, [loadNotifications, storageKey]);

  const saveState = useCallback(
    async next => {
      if (!storageKey || actionPendingRef.current) {
        return;
      }
      actionPendingRef.current = true;
      const previous = savedStateRef.current;
      savedStateRef.current = next;
      setSavedState(next);
      try {
        await AsyncStorage.setItem(storageKey, JSON.stringify(next));
      } catch (storageError) {
        savedStateRef.current = previous;
        setSavedState(previous);
        Alert.alert('Could not save change', 'Please try again.');
      } finally {
        actionPendingRef.current = false;
      }
    },
    [storageKey],
  );

  const markRead = useCallback(
    item => {
      const key = notificationKey(item);
      const current = savedStateRef.current;
      if (current.readIds.includes(key)) {
        return;
      }
      saveState({...current, readIds: [...current.readIds, key]});
    },
    [saveState],
  );

  const deleteNotification = useCallback(
    item => {
      Alert.alert('Delete notification?', 'This removes it from your list.', [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            const key = notificationKey(item);
            const current = savedStateRef.current;
            if (!current.deletedIds.includes(key)) {
              saveState({...current, deletedIds: [...current.deletedIds, key]});
            }
          },
        },
      ]);
    },
    [saveState],
  );

  const visibleNotifications = notifications.filter(
    item => !savedState.deletedIds.includes(notificationKey(item)),
  );
  const unreadCount = visibleNotifications.filter(
    item =>
      !isServerRead(item) &&
      !savedState.readIds.includes(notificationKey(item)),
  ).length;

  const markAllRead = () => {
    const current = savedStateRef.current;
    const unreadKeys = visibleNotifications
      .filter(item =>
        !isServerRead(item) &&
        !current.readIds.includes(notificationKey(item)),
      )
      .map(notificationKey);
    if (unreadKeys.length) {
      saveState({...current, readIds: [...current.readIds, ...unreadKeys]});
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadNotifications();
    setRefreshing(false);
  };

  const renderItem = useCallback(
    ({item}) => (
      <NotificationCard
        item={item}
        isRead={
          isServerRead(item) || savedState.readIds.includes(notificationKey(item))
        }
        onMarkRead={() => markRead(item)}
        onDelete={() => deleteNotification(item)}
      />
    ),
    [deleteNotification, markRead, savedState.readIds],
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
          <Icon name="arrow-back" size={22} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Notifications</Text>
        {unreadCount > 0 ? (
          <TouchableOpacity
            onPress={markAllRead}
            accessibilityRole="button"
            accessibilityLabel="Mark all notifications as read">
            <Text style={styles.markAllText}>Mark all read</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.headerSpacer} />
        )}
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={ORANGE} />
        </View>
      ) : (
        <FlatList
          data={visibleNotifications}
          keyExtractor={notificationKey}
          renderItem={renderItem}
          contentContainerStyle={
            visibleNotifications.length === 0 ? styles.emptyList : styles.list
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
                name={error ? 'cloud-offline-outline' : 'notifications-off-outline'}
                size={72}
                color="#ccc"
              />
              <Text style={styles.emptyTitle}>
                {error || 'No notifications yet'}
              </Text>
              <Text style={styles.emptySubText}>
                {error
                  ? 'Pull down to try again.'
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
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000',
  },
  headerSpacer: {
    width: 48,
  },
  markAllText: {
    color: ORANGE,
    fontSize: 13,
    fontWeight: '700',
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
  unreadCard: {
    borderLeftWidth: 3,
    borderLeftColor: ORANGE,
  },
  unreadDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: ORANGE,
    marginRight: 7,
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
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 18,
    marginTop: 10,
  },
  readButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  readButtonText: {
    color: ORANGE,
    fontSize: 12,
    fontWeight: '600',
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  deleteButtonText: {
    color: '#b42318',
    fontSize: 12,
    fontWeight: '600',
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
