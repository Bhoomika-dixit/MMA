import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Image,
  Pressable,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Modal,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useTheme } from '../../lib/theme';
import { deleteProfile, getProfile, updateProfile } from '../lib/api';

// ─── Animated Toggle Switch ────────────────────────────────────────────────────
function ThemeToggle({ onToggle }) {
  const { isDark, toggleTheme, COLORS } = useTheme();
  const translateX = useRef(new Animated.Value(isDark ? 2 : 26)).current;

  useEffect(() => {
    Animated.spring(translateX, {
      toValue: isDark ? 2 : 26,
      useNativeDriver: true,
      tension: 90,
      friction: 9,
    }).start();
  }, [isDark]);

  const handlePress = () => {
    const nextIsDark = !isDark;
    toggleTheme();
    if (onToggle) {
      onToggle(nextIsDark);
    }
  };

  const trackColor = isDark ? '#2B3342' : '#00B386';

  return (
    <View style={styles.settingRow}>
      <View style={styles.settingRowLeft}>
        <Text style={styles.settingIcon}>{isDark ? '🌙' : '☀️'}</Text>
        <View>
          <Text style={[styles.settingLabel, { color: COLORS.text.primary }]}>
            {isDark ? 'Dark Mode' : 'Light Mode'}
          </Text>
          <Text style={[styles.settingSubLabel, { color: COLORS.text.secondary }]}>
            {isDark ? 'Tap to switch to Groww light theme' : 'Tap to switch to dark theme'}
          </Text>
        </View>
      </View>

      <TouchableOpacity
        onPress={handlePress}
        activeOpacity={0.85}
        style={[styles.toggleTrack, { backgroundColor: trackColor }]}
      >
        <Animated.View
          style={[
            styles.toggleThumb,
            {
              transform: [{ translateX }],
              backgroundColor: isDark ? '#AAB4C3' : '#FFFFFF',
            },
          ]}
        />
      </TouchableOpacity>
    </View>
  );
}

// ─── Dashboard Placeholder ─────────────────────────────────────────────────────
export function DashboardPlaceholderScreen() {
  const { COLORS } = useTheme();
  return (
    <View style={styles.screenContainer}>
      <Text style={[styles.screenTitle, { color: COLORS.text.primary }]}>Dashboard Overview</Text>
      <Text style={[styles.screenSubtitle, { color: COLORS.text.secondary }]}>Financial activity snapshot</Text>

      <View style={[styles.statCard, { backgroundColor: COLORS.background.elevatedCard, borderColor: COLORS.surface.border }]}>
        <Text style={[styles.statLabel, { color: COLORS.text.secondary }]}>Available Balance</Text>
        <Text style={[styles.statValue, { color: COLORS.text.primary }]}>$8,450.50</Text>
        <Text style={[styles.statTrend, { color: COLORS.financial.income }]}>📈 +12.4% this month</Text>
      </View>

      <View style={styles.row}>
        <View style={[styles.miniCard, { backgroundColor: COLORS.background.elevatedCard, borderColor: COLORS.surface.border, borderLeftColor: COLORS.financial.income }]}>
          <Text style={[styles.miniLabel, { color: COLORS.text.secondary }]}>Income</Text>
          <Text style={[styles.miniValue, { color: COLORS.financial.income }]}>+$5,200</Text>
        </View>
        <View style={[styles.miniCard, { backgroundColor: COLORS.background.elevatedCard, borderColor: COLORS.surface.border, borderLeftColor: COLORS.financial.expense }]}>
          <Text style={[styles.miniLabel, { color: COLORS.text.secondary }]}>Spent</Text>
          <Text style={[styles.miniValue, { color: COLORS.financial.expense }]}>-$1,840</Text>
        </View>
      </View>
    </View>
  );
}

// ─── Transaction Screen ────────────────────────────────────────────────────────
export function TransactionScreen() {
  const { COLORS } = useTheme();
  const dummyTransactions = [
    { id: 1, title: 'Salary Credit', category: 'Income', amount: '+$3,200.00', color: COLORS.financial.income, date: 'June 09' },
    { id: 2, title: 'Supermarket Grocery', category: 'Food', amount: '-$142.50', color: COLORS.financial.expense, date: 'June 08' },
    { id: 3, title: 'Mutual Fund Sip', category: 'Investment', amount: '-$500.00', color: COLORS.financial.investment, date: 'June 07' },
    { id: 4, title: 'Gas & Fuel', category: 'Transport', amount: '-$65.00', color: COLORS.financial.expense, date: 'June 05' },
  ];

  return (
    <View style={styles.screenContainer}>
      <Text style={[styles.screenTitle, { color: COLORS.text.primary }]}>Transactions</Text>
      <Text style={[styles.screenSubtitle, { color: COLORS.text.secondary }]}>Recent financial operations</Text>

      <ScrollView showsVerticalScrollIndicator={false} style={styles.listContainer}>
        {dummyTransactions.map((tx) => (
          <View key={tx.id} style={[styles.txRow, { backgroundColor: COLORS.background.elevatedCard, borderColor: COLORS.surface.border }]}>
            <View style={styles.txDetails}>
              <Text style={[styles.txTitle, { color: COLORS.text.primary }]}>{tx.title}</Text>
              <Text style={[styles.txSub, { color: COLORS.text.secondary }]}>{tx.category} · {tx.date}</Text>
            </View>
            <Text style={[styles.txAmount, { color: tx.color }]}>{tx.amount}</Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

// ─── Profile Screen ────────────────────────────────────────────────────────────
export function ProfileScreen({ user, onSignOut, onUpdateUser }) {
  const { COLORS, isDark } = useTheme();
  const userName = user?.firstName || 'User';
  const userEmail = user?.email || 'user@example.com';
  const [name, setName] = useState(userName);
  const [avatarUrl, setAvatarUrl] = useState(user?.avatar_url || '');
  const [saving, setSaving] = useState(false);
  
  // Custom delete modal states
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [confirmEmailInput, setConfirmEmailInput] = useState('');

  useEffect(() => {
    let isMounted = true;
    async function loadProfile() {
      if (!user?.email) return;
      try {
        const response = await getProfile(user);
        if (!isMounted || !response.user) return;
        const profile = response.user;
        setName(profile.full_name || profile.firstName || userName);
        setAvatarUrl(profile.avatar_url || '');
        onUpdateUser?.({
          firstName: profile.full_name || profile.firstName || userName,
          avatar_url: profile.avatar_url || '',
        });
      } catch (error) {
        console.warn('Unable to load profile', error);
      }
    }
    loadProfile();
    return () => { isMounted = false; };
  }, [user?.email]);

  const handlePickAvatar = () => {
    Alert.alert(
      'Profile Photo Source',
      'Would you like to take a new photo or choose an existing one?',
      [
        {
          text: 'Take Photo (Camera)',
          onPress: handleLaunchCamera,
        },
        {
          text: 'Choose from Gallery',
          onPress: handleLaunchLibrary,
        },
        {
          text: 'Cancel',
          style: 'cancel',
        },
      ]
    );
  };

  const handleLaunchCamera = async () => {
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Permission needed', 'Please allow camera access to take a photo.');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.45,
        base64: true,
      });

      if (result.canceled || !result.assets?.length) return;
      const asset = result.assets[0];
      const selectedAvatar = asset.base64
        ? `data:${asset.mimeType || 'image/jpeg'};base64,${asset.base64}`
        : asset.uri;
      setAvatarUrl(selectedAvatar);
    } catch (error) {
      Alert.alert('Camera failed', error.message || 'Please try again.');
    }
  };

  const handleLaunchLibrary = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Permission needed', 'Please allow gallery access to select a photo.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.45,
        base64: true,
      });

      if (result.canceled || !result.assets?.length) return;
      const asset = result.assets[0];
      const selectedAvatar = asset.base64
        ? `data:${asset.mimeType || 'image/jpeg'};base64,${asset.base64}`
        : asset.uri;
      setAvatarUrl(selectedAvatar);
    } catch (error) {
      Alert.alert('Gallery failed', error.message || 'Please try again.');
    }
  };

  const handleSave = async () => {
    const cleanName = name.trim();
    if (!cleanName) { Alert.alert('Name required', 'Please enter your name.'); return; }
    try {
      setSaving(true);
      const response = await updateProfile(user, { full_name: cleanName, avatar_url: avatarUrl.trim() });
      const profile = response.user || {};
      onUpdateUser?.({ firstName: profile.full_name || cleanName, avatar_url: profile.avatar_url || avatarUrl.trim() });
      Alert.alert('Profile updated', 'Your changes have been saved.');
    } catch (error) {
      Alert.alert('Profile update failed', error.message || 'Please try again.');
    } finally { setSaving(false); }
  };

  const handleThemeToggle = async (nextIsDark) => {
    const nextPref = nextIsDark ? 'dark' : 'light';
    try {
      const response = await updateProfile(user, {
        full_name: name.trim(),
        avatar_url: avatarUrl.trim(),
        theme_preference: nextPref,
      });
      const profile = response.user || {};
      onUpdateUser?.({
        firstName: profile.full_name || name.trim(),
        avatar_url: profile.avatar_url || avatarUrl.trim(),
        theme_preference: profile.theme_preference,
      });
    } catch (e) {
      console.warn('Failed to sync theme preference to database:', e);
    }
  };

  const handleDelete = () => {
    // Open the beautiful custom confirmation modal
    setConfirmEmailInput('');
    setDeleteModalVisible(true);
  };

  const executeDelete = async () => {
    try {
      setSaving(true);
      setDeleteModalVisible(false);
      await deleteProfile(user);
      onSignOut?.();
    } catch (error) {
      Alert.alert('Delete failed', error.message || 'Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const saveButtonColor = isDark ? COLORS.brand.primary : '#1A1A1A';
  const emailMatched = confirmEmailInput.trim().toLowerCase() === userEmail.toLowerCase();

  return (
    <View style={styles.screenContainer}>
      <Text style={[styles.screenTitle, { color: COLORS.text.primary }]}>User Profile</Text>
      <Text style={[styles.screenSubtitle, { color: COLORS.text.secondary }]}>Account configuration settings</Text>

      {/* ── Profile Card ── */}
      <View style={[styles.profileCard, { backgroundColor: COLORS.background.elevatedCard, borderColor: COLORS.surface.border }]}>
        <Pressable onPress={handlePickAvatar} style={styles.avatarPicker}>
          <View style={[styles.avatar, { backgroundColor: COLORS.brand.primary }]}>
            {avatarUrl.trim() ? (
              <Image source={{ uri: avatarUrl.trim() }} style={styles.avatarImage} />
            ) : (
              <Text style={[styles.avatarText, { color: '#FFFFFF' }]}>{name.charAt(0).toUpperCase()}</Text>
            )}
          </View>
          <View style={[styles.avatarEditPill, { backgroundColor: COLORS.brand.primary }]}>
            <Text style={styles.avatarEditText}>Edit photo</Text>
          </View>
        </Pressable>
        <Text style={[styles.avatarHelp, { color: COLORS.text.secondary }]}>Choose from your device</Text>

        <View style={styles.fieldGroup}>
          <Text style={[styles.inputLabel, { color: COLORS.text.secondary }]}>Name</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Your name"
            placeholderTextColor={COLORS.text.muted}
            style={[styles.profileInput, { borderColor: COLORS.surface.border, backgroundColor: COLORS.surface.input, color: COLORS.text.primary }]}
          />
        </View>

        <View style={styles.fieldGroup}>
          <Text style={[styles.inputLabel, { color: COLORS.text.secondary }]}>Email</Text>
          <View style={[styles.profileInput, styles.disabledInput, { borderColor: COLORS.surface.border, backgroundColor: COLORS.surface.input }]}>
            <Text style={[styles.disabledInputText, { color: COLORS.text.secondary }]}>{userEmail}</Text>
          </View>
        </View>

        <Pressable onPress={handleSave} disabled={saving}
          style={[styles.primaryAction, { backgroundColor: saveButtonColor }, saving && styles.disabledAction]}>
          <Text style={styles.primaryActionText}>{saving ? 'Saving...' : 'Save Changes'}</Text>
        </Pressable>
      </View>

      {/* ── Settings Card (Theme Toggle) ── */}
      <View style={[styles.settingsCard, { backgroundColor: COLORS.background.elevatedCard, borderColor: COLORS.surface.border }]}>
        <Text style={[styles.settingsCardTitle, { color: COLORS.text.secondary }]}>APPEARANCE</Text>
        <ThemeToggle onToggle={handleThemeToggle} />
      </View>

      {/* ── Actions ── */}
      <View style={styles.profileActions}>
        <Pressable onPress={onSignOut}
          style={[styles.secondaryAction, { backgroundColor: COLORS.background.elevatedCard, borderColor: COLORS.surface.border }]}>
          <Text style={[styles.secondaryActionText, { color: COLORS.text.primary }]}>Logout</Text>
        </Pressable>
        <Pressable onPress={handleDelete} disabled={saving}
          style={[styles.dangerAction, { borderColor: COLORS.financial.expense }]}>
          <Text style={[styles.dangerActionText, { color: COLORS.financial.expense }]}>Delete Account</Text>
        </Pressable>
      </View>

      {/* ── Beautiful Custom Deletion Modal ── */}
      <Modal
        visible={deleteModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setDeleteModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <TouchableOpacity
            style={styles.modalBackdrop}
            activeOpacity={1}
            onPress={() => setDeleteModalVisible(false)}
          />
          <View style={[styles.modalContent, {
            backgroundColor: COLORS.background.modal,
            borderColor: COLORS.surface.border
          }]}>
            <Text style={[styles.modalTitle, { color: COLORS.text.primary }]}>
              Delete account?
            </Text>
            <Text style={[styles.modalDesc, { color: COLORS.text.secondary }]}>
              This action is permanent and cannot be undone. All your saved records will be deleted.
            </Text>
            
            <Text style={[styles.modalPromptText, { color: COLORS.text.secondary }]}>
              Please type <Text style={[styles.boldText, { color: COLORS.financial.expense }]}>{userEmail}</Text> to confirm deletion:
            </Text>

            <TextInput
              value={confirmEmailInput}
              onChangeText={setConfirmEmailInput}
              placeholder="Type your email"
              placeholderTextColor={COLORS.text.muted}
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="off"
              textContentType="none"
              importantForAutofill="no"
              style={[styles.modalInput, {
                backgroundColor: COLORS.surface.input,
                borderColor: COLORS.surface.inputBorder,
                color: COLORS.text.primary
              }]}
            />

            <View style={styles.modalButtonsRow}>
              <TouchableOpacity
                onPress={() => {
                  setDeleteModalVisible(false);
                  setConfirmEmailInput('');
                }}
                style={[styles.modalCancelButton, { backgroundColor: COLORS.surface.input, borderColor: COLORS.surface.border }]}
              >
                <Text style={[styles.modalCancelText, { color: COLORS.text.primary }]}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                onPress={executeDelete}
                disabled={!emailMatched || saving}
                style={[
                  styles.modalConfirmButton,
                  { backgroundColor: COLORS.financial.expense },
                  (!emailMatched || saving) && styles.modalConfirmDisabled
                ]}
              >
                <Text style={styles.modalConfirmText}>{saving ? 'Deleting...' : 'Delete'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

// ─── Styles ────────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  screenContainer: { width: '100%', paddingTop: 8 },
  screenTitle: { fontSize: 20, fontWeight: '800' },
  screenSubtitle: { fontSize: 12, marginBottom: 20 },

  // Dashboard
  statCard: { borderRadius: 16, padding: 18, borderWidth: 1, marginBottom: 16 },
  statLabel: { fontSize: 12, fontWeight: '700', textTransform: 'uppercase' },
  statValue: { fontSize: 28, fontWeight: '900', marginVertical: 6 },
  statTrend: { fontSize: 11, fontWeight: '600' },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  miniCard: { flex: 1, borderRadius: 12, padding: 12, borderWidth: 1, borderLeftWidth: 4, marginHorizontal: 4 },
  miniLabel: { fontSize: 10, fontWeight: '700' },
  miniValue: { fontSize: 16, fontWeight: '800', marginTop: 4 },

  // Transactions
  listContainer: { maxHeight: 220 },
  txRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderRadius: 12, padding: 12, marginBottom: 8, borderWidth: 1 },
  txDetails: { flex: 1 },
  txTitle: { fontSize: 14, fontWeight: '700' },
  txSub: { fontSize: 11, marginTop: 2 },
  txAmount: { fontSize: 14, fontWeight: '800' },

  // Profile card
  profileCard: { alignItems: 'center', borderRadius: 16, padding: 20, borderWidth: 1, marginBottom: 12 },
  avatarPicker: { alignItems: 'center', marginBottom: 16 },
  avatar: { width: 76, height: 76, borderRadius: 38, justifyContent: 'center', alignItems: 'center', overflow: 'hidden' },
  avatarImage: { width: '100%', height: '100%' },
  avatarText: { fontSize: 28, fontWeight: 'bold' },
  avatarEditPill: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 14, marginTop: -10 },
  avatarEditText: { color: '#FFFFFF', fontSize: 11, fontWeight: '800' },
  avatarHelp: { fontSize: 11, fontWeight: '600', marginTop: -6, marginBottom: 16 },
  fieldGroup: { width: '100%', marginBottom: 12 },
  inputLabel: { fontSize: 12, fontWeight: '700', marginBottom: 6 },
  profileInput: { width: '100%', minHeight: 46, borderRadius: 12, borderWidth: 1, fontSize: 13, fontWeight: '600', paddingHorizontal: 12, justifyContent: 'center' },
  disabledInput: { opacity: 0.72 },
  disabledInputText: { fontSize: 13, fontWeight: '600' },
  primaryAction: { width: '100%', minHeight: 46, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginTop: 4 },
  disabledAction: { opacity: 0.65 },
  primaryActionText: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },

  // Settings card
  settingsCard: { borderRadius: 16, borderWidth: 1, paddingHorizontal: 16, paddingTop: 12, paddingBottom: 14, marginBottom: 12 },
  settingsCardTitle: { fontSize: 10, fontWeight: '700', letterSpacing: 1, marginBottom: 12 },

  // Toggle
  settingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  settingRowLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  settingIcon: { fontSize: 22 },
  settingLabel: { fontSize: 14, fontWeight: '700' },
  settingSubLabel: { fontSize: 11, fontWeight: '400', marginTop: 2 },
  toggleTrack: { width: 52, height: 28, borderRadius: 14, justifyContent: 'center' },
  toggleThumb: { width: 24, height: 24, borderRadius: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.25, shadowRadius: 3, elevation: 3 },

  // Actions
  profileActions: { gap: 10 },
  secondaryAction: { minHeight: 46, borderRadius: 12, borderWidth: 1, justifyContent: 'center', alignItems: 'center' },
  secondaryActionText: { fontSize: 14, fontWeight: '800' },
  dangerAction: { minHeight: 46, borderRadius: 12, borderWidth: 1, justifyContent: 'center', alignItems: 'center' },
  dangerActionText: { fontSize: 14, fontWeight: '800' },

  // Custom Deletion Modal Styles
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2000,
  },
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.72)',
  },
  modalContent: {
    width: '90%',
    maxWidth: 345,
    borderRadius: 24,
    borderWidth: 1,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.35,
    shadowRadius: 20,
    elevation: 10,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 8,
    textTransform: 'lowercase',
  },
  modalDesc: {
    fontSize: 12,
    lineHeight: 18,
    marginBottom: 16,
  },
  modalPromptText: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 8,
  },
  boldText: {
    fontWeight: '800',
  },
  modalInput: {
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 20,
  },
  modalButtonsRow: {
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'flex-end',
  },
  modalCancelButton: {
    paddingHorizontal: 18,
    height: 40,
    borderRadius: 10,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalCancelText: {
    fontSize: 13,
    fontWeight: '700',
  },
  modalConfirmButton: {
    paddingHorizontal: 20,
    height: 40,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalConfirmDisabled: {
    opacity: 0.35,
  },
  modalConfirmText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
});
