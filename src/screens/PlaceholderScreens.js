import React from 'react';
import { StyleSheet, Text, View, ScrollView } from 'react-native';
import { COLORS } from '../../lib/colors';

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
export function ProfileScreen({ user, onSignOut }) {
  const userName = user?.firstName || 'User';
  const userEmail = user?.email || 'user@example.com';

  return (
    <View style={styles.screenContainer}>
      <Text style={styles.screenTitle}>User Profile</Text>
      <Text style={styles.screenSubtitle}>Account configuration settings</Text>

      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{userName.charAt(0).toUpperCase()}</Text>
        </View>
        <Text style={styles.profileName}>{userName}</Text>
        <Text style={styles.profileEmail}>{userEmail}</Text>
      </View>

      <View style={styles.settingsGroup}>
        <View style={styles.settingsItem}>
          <Text style={styles.settingsLabel}>Currency</Text>
          <Text style={styles.settingsValue}>USD ($)</Text>
        </View>
        <View style={styles.settingsItem}>
          <Text style={styles.settingsLabel}>Security</Text>
          <Text style={styles.settingsValue}>2FA Enabled</Text>
        </View>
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
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.brand.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  avatarText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.text.primary,
  },
  profileName: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text.primary,
  },
  profileEmail: {
    fontSize: 12,
    color: COLORS.text.secondary,
    marginTop: 2,
  },
  settingsGroup: {
    backgroundColor: COLORS.background.elevatedCard,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.surface.border,
  },
  settingsItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.surface.divider,
  },
  settingsLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.text.secondary,
  },
  settingsValue: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text.primary,
  },
});
