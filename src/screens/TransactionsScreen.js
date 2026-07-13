import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useTheme } from '../../lib/theme';
import AddTransactionModal from '../components/AddTransactionModal';
import { getTransactions } from '../lib/api';

function formatDate(value) {
  if (!value) return '-';
  return new Intl.DateTimeFormat('en', { month: 'short', day: '2-digit' }).format(new Date(value));
}

function formatAmount(transaction) {
  const amount = Number(transaction.amount || 0).toFixed(2);
  return transaction.category_type === 'received' ? `+${amount}` : `-${amount}`;
}

export default function TransactionsScreen({ user }) {
  const { COLORS } = useTheme();

  // Derived inside component so they track theme
  const typeColors = {
    spend: COLORS.financial.expense,
    received: COLORS.financial.income,
    invested: COLORS.financial.investment,
  };

  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);

  const loadTransactions = useCallback(async () => {
    if (!user?.email) return;
    try {
      setLoading(true);
      const payload = await getTransactions(user);
      setTransactions(payload.transactions || []);
    } catch (error) {
      Alert.alert('Could not load transactions', error.message);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => { loadTransactions(); }, [loadTransactions]);

  const handleSaved = () => { setModalVisible(false); loadTransactions(); };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.headerRow}>
        <View>
          <Text style={[styles.screenTitle, { color: COLORS.text.primary }]}>Transactions</Text>
          <Text style={[styles.screenSubtitle, { color: COLORS.text.secondary }]}>All money movement</Text>
        </View>
        <TouchableOpacity
          onPress={() => setModalVisible(true)}
          activeOpacity={0.8}
          style={[styles.addButton, { backgroundColor: COLORS.brand.primary }]}
        >
          <Text style={styles.addButtonText}>+</Text>
        </TouchableOpacity>
      </View>

      {/* Full-width add button */}
      <TouchableOpacity
        onPress={() => setModalVisible(true)}
        activeOpacity={0.85}
        style={[styles.fullAddButton, { borderColor: COLORS.surface.inputBorder, backgroundColor: COLORS.surface.input }]}
      >
        <Text style={[styles.fullAddButtonText, { color: COLORS.text.primary }]}>Add transaction</Text>
      </TouchableOpacity>

      {/* Table */}
      <View style={[styles.table, { borderColor: COLORS.surface.border, backgroundColor: COLORS.background.elevatedCard }]}>
        <View style={[styles.tableHeader, { borderBottomColor: COLORS.surface.divider, backgroundColor: COLORS.background.secondary }]}>
          <Text style={[styles.headerCell, styles.dateCell,     { color: COLORS.text.secondary }]}>date</Text>
          <Text style={[styles.headerCell, styles.toFromCell,   { color: COLORS.text.secondary }]}>to/from</Text>
          <Text style={[styles.headerCell, styles.categoryCell, { color: COLORS.text.secondary }]}>category</Text>
          <Text style={[styles.headerCell, styles.amountCell,   { color: COLORS.text.secondary }]}>amount</Text>
        </View>

        {loading ? (
          <View style={styles.loadingState}>
            <ActivityIndicator color={COLORS.brand.primary} />
          </View>
        ) : transactions.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={[styles.emptyTitle, { color: COLORS.text.primary }]}>No transactions yet</Text>
            <Text style={[styles.emptyText,  { color: COLORS.text.secondary }]}>Add your first one to start tracking.</Text>
          </View>
        ) : (
          <ScrollView showsVerticalScrollIndicator={false} style={styles.tableBody}>
            {transactions.map((t) => {
              const typeColor = typeColors[t.category_type] || COLORS.text.secondary;
              return (
                <View key={t.transaction_id} style={[styles.tableRow, { borderBottomColor: COLORS.surface.divider }]}>
                  <View style={[styles.typeStrip, { backgroundColor: typeColor }]} />
                  <Text style={[styles.bodyCell, styles.dateCell,     { color: COLORS.text.primary }]}>
                    {formatDate(t.transaction_date)}
                  </Text>
                  <Text numberOfLines={1} style={[styles.bodyCell, styles.toFromCell,   { color: COLORS.text.primary }]}>
                    {t.to_from || '-'}
                  </Text>
                  <Text numberOfLines={1} style={[styles.bodyCell, styles.categoryCell, { color: COLORS.text.primary }]}>
                    {t.category_name}
                  </Text>
                  <Text style={[styles.bodyCell, styles.amountCell, { color: typeColor }]}>
                    {formatAmount(t)}
                  </Text>
                </View>
              );
            })}
          </ScrollView>
        )}
      </View>

      <AddTransactionModal
        visible={modalVisible}
        user={user}
        onClose={() => setModalVisible(false)}
        onSaved={handleSaved}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, width: '100%', paddingTop: 8, position: 'relative' },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  screenTitle: { fontSize: 20, fontWeight: '800' },
  screenSubtitle: { fontSize: 12, marginTop: 2 },
  addButton: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  addButtonText: { color: '#FFFFFF', fontSize: 24, lineHeight: 26, fontWeight: '700' },
  fullAddButton: { height: 44, borderRadius: 10, borderWidth: 1, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  fullAddButtonText: { fontSize: 14, fontWeight: '800' },
  table: { flex: 1, borderRadius: 8, borderWidth: 1, overflow: 'hidden' },
  tableHeader: { height: 42, flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, paddingLeft: 8, paddingRight: 10 },
  headerCell: { fontSize: 11, fontWeight: '800', textTransform: 'lowercase' },
  tableBody: { flex: 1 },
  tableRow: { minHeight: 46, flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, paddingRight: 10 },
  typeStrip: { width: 4, alignSelf: 'stretch', marginRight: 6 },
  bodyCell: { fontSize: 12, fontWeight: '600' },
  dateCell: { width: 54 },
  toFromCell: { flex: 1.2, paddingRight: 6 },
  categoryCell: { flex: 1, paddingRight: 6 },
  amountCell: { width: 70, textAlign: 'right', fontWeight: '800' },
  loadingState: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyState: { flex: 1, padding: 24, alignItems: 'center', justifyContent: 'center' },
  emptyTitle: { fontSize: 15, fontWeight: '800', marginBottom: 6 },
  emptyText: { fontSize: 12, textAlign: 'center' },
});
