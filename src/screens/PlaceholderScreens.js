import React, { useEffect, useState } from 'react';
import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { COLORS } from '../../lib/colors';
import { deleteProfile, getProfile, updateProfile } from '../lib/api';

// Dashboard Screen Placeholder (formerly HomeScreen)
export function DashboardPlaceholderScreen({ user }) {
  return (
    <View style={styles.screenContainer}>
      <Text style={styles.screenTitle}>Dashboard Overview</Text>
      <Text style={styles.screenSubtitle}>Financial activity snapshot</Text>
      
      <View style={styles.statCard}>
        <Text style={styles.statLabel}>Available Balance</Text>
        <Text style={styles.statValue}>$8,450.50</Text>
        <Text style={styles.statTrend}>📈 +12.4% this month</Text>
      </View>

      <View style={styles.row}>
        <View style={[styles.miniCard, { borderLeftColor: COLORS.financial.income }]}>
          <Text style={styles.miniLabel}>Income</Text>
          <Text style={[styles.miniValue, { color: COLORS.financial.income }]}>+$5,200</Text>
        </View>
        <View style={[styles.miniCard, { borderLeftColor: COLORS.financial.expense }]}>
          <Text style={styles.miniLabel}>Spent</Text>
          <Text style={[styles.miniValue, { color: COLORS.financial.expense }]}>-$1,840</Text>
        </View>
      </View>
    </View>
  );
}

// Transaction Screen Placeholder
export function TransactionScreen() {
  const dummyTransactions = [
    { id: 1, title: 'Salary Credit', category: 'Income', amount: '+$3,200.00', color: COLORS.financial.income, date: 'June 09' },
    { id: 2, title: 'Supermarket Grocery', category: 'Food', amount: '-$142.50', color: COLORS.financial.expense, date: 'June 08' },
    { id: 3, title: 'Mutual Fund Sip', category: 'Investment', amount: '-$500.00', color: COLORS.category.entertainment, date: 'June 07' },
    { id: 4, title: 'Gas & Fuel', category: 'Transport', amount: '-$65.00', color: COLORS.financial.expense, date: 'June 05' },
  ];

  return (
    <View style={styles.screenContainer}>
      <Text style={styles.screenTitle}>Transactions</Text>
      <Text style={styles.screenSubtitle}>Recent financial operations</Text>
      
      <ScrollView showsVerticalScrollIndicator={false} style={styles.listContainer}>
        {dummyTransactions.map((tx) => (
          <View key={tx.id} style={styles.txRow}>
            <View style={styles.txDetails}>
              <Text style={styles.txTitle}>{tx.title}</Text>
              <Text style={styles.txSub}>{tx.category} • {tx.date}</Text>
            </View>
            <Text style={[styles.txAmount, { color: tx.color }]}>{tx.amount}</Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

// Profile Screen Placeholder
export function ProfileScreen({ user, onSignOut, onUpdateUser }) {
  const userName = user?.firstName || 'User';
  const userEmail = user?.email || 'user@example.com';
  const [name, setName] = useState(userName);
  const [avatarUrl, setAvatarUrl] = useState(user?.avatar_url || '');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadProfile() {
      if (!user?.email) {
        return;
      }
      try {
        const response = await getProfile(user);
        if (!isMounted || !response.user) {
          return;
        }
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
    return () => {
      isMounted = false;
    };
  }, [user?.email]);

  const handlePickAvatar = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Permission needed', 'Please allow photo access to update your DP.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.45,
        base64: true,
      });

      if (result.canceled || !result.assets?.length) {
        return;
      }

      const asset = result.assets[0];
      const selectedAvatar = asset.base64
        ? `data:${asset.mimeType || 'image/jpeg'};base64,${asset.base64}`
        : asset.uri;

      setAvatarUrl(selectedAvatar);
    } catch (error) {
      Alert.alert('Photo selection failed', error.message || 'Please try again.');
    }
  };

  const handleSave = async () => {
    const cleanName = name.trim();
    const cleanAvatarUrl = avatarUrl.trim();
    if (!cleanName) {
      Alert.alert('Name required', 'Please enter your name.');
      return;
    }

    try {
      setSaving(true);
      const response = await updateProfile(user, {
        full_name: cleanName,
        avatar_url: cleanAvatarUrl,
      });
      const profile = response.user || {};
      onUpdateUser?.({
        firstName: profile.full_name || cleanName,
        avatar_url: profile.avatar_url || cleanAvatarUrl,
      });
      Alert.alert('Profile updated', 'Your changes have been saved.');
    } catch (error) {
      Alert.alert('Profile update failed', error.message || 'Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete account?',
      'This will remove your account from the app.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              setSaving(true);
              await deleteProfile(user);
              onSignOut?.();
            } catch (error) {
              Alert.alert('Delete failed', error.message || 'Please try again.');
            } finally {
              setSaving(false);
            }
          },
        },
      ]
    );
  };

  return (
    <View style={styles.screenContainer}>
      <Text style={styles.screenTitle}>User Profile</Text>
      <Text style={styles.screenSubtitle}>Account configuration settings</Text>

      <View style={styles.profileCard}>
        <Pressable onPress={handlePickAvatar} style={styles.avatarPicker}>
          <View style={styles.avatar}>
            {avatarUrl.trim() ? (
              <Image source={{ uri: avatarUrl.trim() }} style={styles.avatarImage} />
            ) : (
              <Text style={styles.avatarText}>{name.charAt(0).toUpperCase()}</Text>
            )}
          </View>
          <View style={styles.avatarEditPill}>
            <Text style={styles.avatarEditText}>Edit photo</Text>
          </View>
        </Pressable>
        <Text style={styles.avatarHelp}>Choose from your device</Text>

        <View style={styles.fieldGroup}>
          <Text style={styles.inputLabel}>Name</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Your name"
            placeholderTextColor={COLORS.text.muted}
            style={styles.profileInput}
          />
        </View>

        <View style={styles.fieldGroup}>
          <Text style={styles.inputLabel}>Email</Text>
          <View style={[styles.profileInput, styles.disabledInput]}>
            <Text style={styles.disabledInputText}>{userEmail}</Text>
          </View>
        </View>

        <Pressable
          onPress={handleSave}
          disabled={saving}
          style={[styles.primaryAction, saving && styles.disabledAction]}
        >
          <Text style={styles.primaryActionText}>{saving ? 'Saving...' : 'Save Changes'}</Text>
        </Pressable>
      </View>

      <View style={styles.profileActions}>
        <Pressable onPress={onSignOut} style={styles.secondaryAction}>
          <Text style={styles.secondaryActionText}>Logout</Text>
        </Pressable>
        <Pressable onPress={handleDelete} disabled={saving} style={styles.dangerAction}>
          <Text style={styles.dangerActionText}>Delete Acc</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screenContainer: {
    width: '100%',
    paddingTop: 8,
  },
  screenTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.text.primary,
  },
  screenSubtitle: {
    fontSize: 12,
    color: COLORS.text.secondary,
    marginBottom: 20,
  },
  
  // Stat Card (Home)
  statCard: {
    backgroundColor: COLORS.background.elevatedCard,
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.surface.border,
    marginBottom: 16,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.text.secondary,
    textTransform: 'uppercase',
  },
  statValue: {
    fontSize: 28,
    fontWeight: '900',
    color: COLORS.text.primary,
    marginVertical: 6,
  },
  statTrend: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.financial.income,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  miniCard: {
    flex: 1,
    backgroundColor: COLORS.background.elevatedCard,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.surface.border,
    borderLeftWidth: 4,
    marginHorizontal: 4,
  },
  miniLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.text.secondary,
  },
  miniValue: {
    fontSize: 16,
    fontWeight: '800',
    marginTop: 4,
  },

  // Transactions styles
  listContainer: {
    maxHeight: 220,
  },
  txRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.background.elevatedCard,
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: COLORS.surface.border,
  },
  txDetails: {
    flex: 1,
  },
  txTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text.primary,
  },
  txSub: {
    fontSize: 11,
    color: COLORS.text.secondary,
    marginTop: 2,
  },
  txAmount: {
    fontSize: 14,
    fontWeight: '800',
  },

  // Profile styles
  profileCard: {
    alignItems: 'center',
    backgroundColor: COLORS.background.elevatedCard,
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.surface.border,
    marginBottom: 16,
  },
  avatarPicker: {
    alignItems: 'center',
    marginBottom: 16,
  },
  avatar: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: COLORS.brand.primary,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  avatarText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.text.primary,
  },
  avatarEditPill: {
    minHeight: 28,
    paddingHorizontal: 12,
    borderRadius: 14,
    backgroundColor: COLORS.brand.primary,
    borderWidth: 2,
    borderColor: COLORS.background.elevatedCard,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: -12,
  },
  avatarEditText: {
    color: COLORS.text.primary,
    fontSize: 11,
    fontWeight: '800',
  },
  avatarHelp: {
    color: COLORS.text.secondary,
    fontSize: 11,
    fontWeight: '600',
    marginTop: -10,
    marginBottom: 16,
  },
  fieldGroup: {
    width: '100%',
    marginBottom: 12,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.text.secondary,
    marginBottom: 6,
  },
  profileInput: {
    width: '100%',
    minHeight: 46,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.surface.border,
    backgroundColor: COLORS.background.card,
    color: COLORS.text.primary,
    fontSize: 13,
    fontWeight: '600',
    paddingHorizontal: 12,
    justifyContent: 'center',
  },
  disabledInput: {
    opacity: 0.72,
  },
  disabledInputText: {
    color: COLORS.text.secondary,
    fontSize: 13,
    fontWeight: '600',
  },
  primaryAction: {
    width: '100%',
    minHeight: 46,
    borderRadius: 12,
    backgroundColor: COLORS.brand.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 4,
  },
  disabledAction: {
    opacity: 0.65,
  },
  primaryActionText: {
    color: COLORS.text.primary,
    fontSize: 14,
    fontWeight: '800',
  },
  profileActions: {
    gap: 10,
  },
  secondaryAction: {
    minHeight: 46,
    borderRadius: 12,
    backgroundColor: COLORS.background.elevatedCard,
    borderWidth: 1,
    borderColor: COLORS.surface.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  secondaryActionText: {
    color: COLORS.text.primary,
    fontSize: 14,
    fontWeight: '800',
  },
  dangerAction: {
    minHeight: 46,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.financial.expense,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dangerActionText: {
    color: COLORS.financial.expense,
    fontSize: 14,
    fontWeight: '800',
  },
});
