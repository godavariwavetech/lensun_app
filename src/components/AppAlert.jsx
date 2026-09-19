import React, {useEffect, useState} from 'react';
import {Modal, View, Text, StyleSheet, TouchableOpacity} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';

/**
 * Custom replacement for React Native's system Alert.
 *
 * Same call shape as Alert.alert, plus an optional type for the icon/colour:
 *   AppAlert.alert(title, message, buttons?, {type?})
 *   buttons: [{text, onPress?, style?: 'cancel' | 'destructive'}]
 *   type:    'success' | 'error' | 'warning' | 'info' | 'confirm' | 'danger'
 *
 * <AppAlertHost /> must be mounted once near the app root (see App.jsx).
 * Works outside components too (e.g. utils), and queues alerts that are
 * raised while another one is showing.
 */

const TYPE_CONFIG = {
  success: {icon: 'checkmark-circle', color: '#16a34a', bg: '#E8F7EE'},
  error: {icon: 'close-circle', color: '#DC2626', bg: '#FDECEC'},
  warning: {icon: 'alert-circle', color: '#F59E0B', bg: '#FEF5E6'},
  info: {icon: 'information-circle', color: '#2563EB', bg: '#EAF1FE'},
  confirm: {icon: 'help-circle', color: '#16a34a', bg: '#E8F7EE'},
  danger: {icon: 'trash', color: '#DC2626', bg: '#FDECEC'},
};

let showAlertRef = null;
const pendingAlerts = [];

export const AppAlert = {
  alert(title, message, buttons, options = {}) {
    const config = {
      title,
      message,
      buttons: buttons?.length ? buttons : [{text: 'OK'}],
      type: options.type,
    };
    if (showAlertRef) {
      showAlertRef(config);
    } else {
      pendingAlerts.push(config);
    }
  },
};

const resolveType = ({type, buttons}) => {
  if (type && TYPE_CONFIG[type]) return type;
  if (buttons.some(b => b.style === 'destructive')) return 'danger';
  return buttons.length > 1 ? 'confirm' : 'info';
};

export const AppAlertHost = () => {
  const [queue, setQueue] = useState([]);

  useEffect(() => {
    showAlertRef = config => setQueue(q => [...q, config]);
    if (pendingAlerts.length) {
      const early = pendingAlerts.splice(0);
      setQueue(q => [...q, ...early]);
    }
    return () => {
      showAlertRef = null;
    };
  }, []);

  const current = queue[0];

  const handlePress = button => {
    setQueue(q => q.slice(1));
    // Run after closing, so an alert raised from onPress queues cleanly
    if (button?.onPress) setTimeout(button.onPress, 0);
  };

  // Android back button: behave like the cancel button (or the only button)
  const handleRequestClose = () => {
    if (!current) return;
    const cancelButton =
      current.buttons.find(b => b.style === 'cancel') ||
      (current.buttons.length === 1 ? current.buttons[0] : null);
    if (cancelButton) handlePress(cancelButton);
  };

  if (!current) return null;

  const theme = TYPE_CONFIG[resolveType(current)];
  // Cancel goes first (left), the main action last (right)
  const buttons = [
    ...current.buttons.filter(b => b.style === 'cancel'),
    ...current.buttons.filter(b => b.style !== 'cancel'),
  ];
  const stacked = buttons.length > 2;

  return (
    <Modal
      visible
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={handleRequestClose}>
      <View style={styles.overlay}>
        <View style={styles.card}>
          <View style={[styles.iconCircle, {backgroundColor: theme.bg}]}>
            <Icon name={theme.icon} size={34} color={theme.color} />
          </View>

          {!!current.title && <Text style={styles.title}>{current.title}</Text>}
          {!!current.message && (
            <Text style={styles.message}>{current.message}</Text>
          )}

          <View style={[styles.buttonRow, stacked && styles.buttonColumn]}>
            {buttons.map((button, index) => {
              const isCancel = button.style === 'cancel';
              const isDestructive = button.style === 'destructive';
              return (
                <TouchableOpacity
                  key={`${button.text}-${index}`}
                  activeOpacity={0.85}
                  onPress={() => handlePress(button)}
                  style={[
                    styles.button,
                    !stacked && styles.buttonFlex,
                    isCancel
                      ? styles.cancelButton
                      : {
                          backgroundColor: isDestructive
                            ? '#DC2626'
                            : '#16a34a',
                        },
                  ]}>
                  <Text
                    style={[
                      styles.buttonText,
                      isCancel && styles.cancelButtonText,
                    ]}
                    numberOfLines={1}>
                    {button.text}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 28,
  },
  card: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: '#fff',
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 18,
    alignItems: 'center',
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1F1F1F',
    textAlign: 'center',
  },
  message: {
    fontSize: 14,
    lineHeight: 20,
    color: '#5F5F5F',
    textAlign: 'center',
    marginTop: 8,
  },
  buttonRow: {
    flexDirection: 'row',
    alignSelf: 'stretch',
    gap: 10,
    marginTop: 20,
  },
  buttonColumn: {
    flexDirection: 'column',
  },
  button: {
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonFlex: {
    flex: 1,
  },
  buttonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
  },
  cancelButton: {
    backgroundColor: '#F2F2F2',
  },
  cancelButtonText: {
    color: '#444',
  },
});
