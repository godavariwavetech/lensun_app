import React, {useEffect, useState} from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {useDispatch, useSelector} from 'react-redux';
import {
  clearProfileStatus,
  getProfile,
  updateProfile,
} from '../redux/profileSlice';
import {updateCustomer} from '../redux/reducers/auth';

const CompleteProfileModal = () => {
  const dispatch = useDispatch();
  const customer = useSelector(state => state.Auth?.customer);
  const authMobile = useSelector(state => state.Auth?.mobile);
  const customerId = customer?.id || customer?.customer_id;
  const [status, setStatus] = useState('idle');
  const [retryCount, setRetryCount] = useState(0);
  const [profile, setProfile] = useState(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!customerId) {
      setStatus('idle');
      setProfile(null);
      return;
    }

    let cancelled = false;
    setStatus('checking');
    setError('');

    dispatch(getProfile({customer_id: customerId})).then(action => {
      if (cancelled) {
        return;
      }

      if (getProfile.fulfilled.match(action)) {
        const details = action.payload;
        setProfile(details);
        setName(details.customer_name || '');
        setEmail(details.customer_email || '');
        if (details.customer_name?.trim()) {
          dispatch(updateCustomer(details));
          setStatus('complete');
        } else {
          setStatus('missing');
        }
      } else if (action.payload === 'No profile data found') {
        setProfile(null);
        setName('');
        setEmail('');
        setStatus('missing');
      } else {
        setError('Could not load your profile. Please try again.');
        setStatus('error');
      }
    });

    return () => {
      cancelled = true;
    };
  }, [customerId, dispatch, retryCount]);

  const saveProfile = async () => {
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName) {
      setError('Please enter your name.');
      return;
    }

    if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    setError('');
    setStatus('saving');

    try {
      const updated = await dispatch(
        updateProfile({
          id: customerId,
          customer_id: customerId,
          customer_name: trimmedName,
          customer_mobile_number:
            profile?.customer_mobile_number ||
            customer?.customer_mobile_number ||
            authMobile ||
            '',
          customer_email: trimmedEmail,
          customer_dob: profile?.customer_dob || customer?.customer_dob || '',
          imageevent: 0,
          image: profile?.profile_image || customer?.profile_image || '',
          previous_image: profile?.profile_image || customer?.profile_image || '',
        }),
      ).unwrap();

      dispatch(updateCustomer(updated));
      dispatch(clearProfileStatus());
      setProfile(updated);
      setStatus('complete');
    } catch (saveError) {
      dispatch(clearProfileStatus());
      setError(
        typeof saveError === 'string' && saveError
          ? saveError
          : 'Could not save your profile. Please try again.',
      );
      setStatus('missing');
    }
  };

  const visible = !!customerId && status !== 'idle' && status !== 'complete';
  const loading = status === 'checking' || status === 'saving';

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={() => {}}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.overlay}>
        <View style={styles.card}>
          {status === 'checking' ? (
            <>
              <ActivityIndicator size="large" color="#16a34a" />
              <Text style={styles.message}>Checking your profile...</Text>
            </>
          ) : status === 'error' ? (
            <>
              <Text style={styles.title}>Profile unavailable</Text>
              <Text style={styles.error}>{error}</Text>
              <TouchableOpacity
                style={styles.button}
                onPress={() => setRetryCount(count => count + 1)}>
                <Text style={styles.buttonText}>Retry</Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <Text style={styles.title}>Complete your profile</Text>
              <Text style={styles.message}>
                Add your name to continue. Email is optional.
              </Text>
              <Text style={styles.label}>Name *</Text>
              <TextInput
                style={styles.input}
                value={name}
                onChangeText={text => {
                  setName(text);
                  setError('');
                }}
                placeholder="Enter your name"
                autoCapitalize="words"
                autoCorrect={false}
                maxLength={80}
                editable={!loading}
              />
              <Text style={styles.label}>Email (optional)</Text>
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={text => {
                  setEmail(text);
                  setError('');
                }}
                placeholder="Enter your email"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                maxLength={254}
                editable={!loading}
              />
              {!!error && <Text style={styles.error}>{error}</Text>}
              <TouchableOpacity
                style={[styles.button, loading && styles.disabledButton]}
                disabled={loading}
                onPress={saveProfile}>
                {status === 'saving' ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.buttonText}>Save and continue</Text>
                )}
              </TouchableOpacity>
            </>
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

export default CompleteProfileModal;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 24,
    elevation: 8,
  },
  title: {
    color: '#17251b',
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 8,
  },
  message: {
    color: '#59645c',
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 20,
  },
  label: {
    color: '#17251b',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#d5ddd7',
    borderRadius: 10,
    paddingHorizontal: 14,
    height: 48,
    color: '#17251b',
    fontSize: 16,
    marginBottom: 18,
  },
  error: {
    color: '#b42318',
    fontSize: 13,
    marginBottom: 14,
  },
  button: {
    minHeight: 48,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#16a34a',
    marginTop: 4,
  },
  disabledButton: {
    opacity: 0.7,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});
