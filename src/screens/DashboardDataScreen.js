import React, { useCallback, useEffect, useMemo, useState } from 'react';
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
import CategoryBubbleChart from '../components/CategoryBubbleChart';
import { getTransactions } from '../lib/api';

function isToday(value) {
  if (!value) return false;
  return new Date(value).toDateString() === new Date().toDateString();
}

function formatMoney(value) {
  return Number(value || 0).toLocaleString('en', { maximumFractionDigits: 0 });
}

const TYPE_KEYS = ['spend', 'received', 'invested'];

export default function DashboardDataScreen({ user }) {
  const { COLORS } = useTheme();

  // Derive type definitions inside component so colors react to theme
  const mainTypes = [
    { label: 'spend',    value: 'spend',    color: COLORS.financial.expense },
    { label: 'received', value: 'received', color: COLORS.financial.income },
    { label: 'invested', value: 'invested', color: COLORS.financial.investment },
  ];

  const [transactions, setTransactions] = useState([]);
  const [selectedType, setSelectedType] = useState('spend');
  const [dateScope, setDateScope] = useState('all');
  const [modalVisible, setModalVisible] = useState(false);
  const [loading, setLoading] = useState(false);

  const loadTransactions = useCallback(async () => {
    if (!user?.email) return;
    try {
      setLoading(true);
      const payload = await getTransactions(user);
      setTransactions(payload.transactions || []);
    } catch (error) {
      Alert.alert('Could not load dashboard', error.message);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => { loadTransactions(); }, [loadTransactions]);

  const visibleTransactions = useMemo(() =>
    transactions.filter((t) => {
      if (t.category_type !== selectedType) return false;
      if (dateScope === 'today') return isToday(t.transaction_date);
      return true;
    }), [dateScope, selectedType, transactions]);

  const bubbles = useMemo(() => {
    const map = new Map();
    visibleTransactions.forEach((t) => {
      const key = t.category_name || 'Uncategorized';
      map.set(key, (map.get(key) || 0) + Number(t.amount || 0));
    });
    return Array.from(map.entries())
      .map(([category_name, amount]) => ({ category_name, amount }))
      .sort((a, b) => b.amount - a.amount);
  }, [visibleTransactions]);

  const typeTotals = useMemo(() =>
    TYPE_KEYS.reduce((acc, key) => {
      acc[key] = transactions
        .filter((t) => t.category_type === key)
        .reduce((sum, t) => sum + Number(t.amount || 0), 0);
      return acc;
    }, {}), [transactions]);

  const selectedTotal = visibleTransactions.reduce((s, t) => s + Number(t.amount || 0), 0);

  const handleSaved = () => { setModalVisible(false); loadTransactions(); };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

        {/* Header */}
        <View style={styles.headerRow}>
          <View>
            <Text style={[styles.title, { color: COLORS.text.primary }]}>Dashboard</Text>
            <Text style={[styles.subtitle, { color: COLORS.text.secondary }]}>Category movement</Text>
          </View>
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => setDateScope((c) => c === 'all' ? 'today' : 'all')}
            style={[styles.dateButton, { borderColor: COLORS.surface.inputBorder, backgroundColor: COLORS.surface.input }]}
          >
            <Text style={[styles.dateButtonText, { color: COLORS.text.primary }]}>
              {dateScope === 'all' ? 'all dates' : 'today'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Type filter tabs */}
        <View style={styles.typeRow}>
          {mainTypes.map((item) => {
            const active = selectedType === item.value;
            return (
              <TouchableOpacity
                key={item.value}
                onPress={() => setSelectedType(item.value)}
                activeOpacity={0.85}
                style={[
                  styles.typeButton,
                  { borderColor: item.color, backgroundColor: active ? item.color : COLORS.surface.input },
                ]}
              >
                <Text style={[styles.typeButtonText, { color: active ? '#FFFFFF' : COLORS.text.secondary }]}>
                  {item.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Add transaction */}
        <TouchableOpacity
          onPress={() => setModalVisible(true)}
          activeOpacity={0.85}
          style={[styles.addButton, { borderColor: COLORS.surface.inputBorder, backgroundColor: COLORS.surface.input }]}
        >
          <Text style={[styles.addButtonText, { color: COLORS.text.primary }]}>Add transaction</Text>
        </TouchableOpacity>

        {/* Totals summary */}
        <View style={styles.summaryRow}>
          {mainTypes.map((item) => (
            <View key={item.value} style={[styles.summaryItem, { borderColor: COLORS.surface.border, backgroundColor: COLORS.background.elevatedCard }]}>
              <Text style={[styles.summaryLabel, { color: COLORS.text.secondary }]}>{item.label}</Text>
              <Text style={[styles.summaryValue, { color: item.color }]}>
                {formatMoney(typeTotals[item.value])}
              </Text>
            </View>
          ))}
        </View>

        {/* Chart header */}
        <View style={styles.chartHeader}>
          <View>
            <Text style={[styles.chartTitle, { color: COLORS.text.primary }]}>{selectedType} categories</Text>
            <Text style={[styles.chartSubtitle, { color: COLORS.text.secondary }]}>
              {formatMoney(selectedTotal)} total across {bubbles.length} categories
            </Text>
          </View>
          {loading && <ActivityIndicator color={COLORS.brand.primary} />}
        </View>

        <CategoryBubbleChart data={bubbles} />
      </ScrollView>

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
  container: { flex: 1, width: '100%', position: 'relative' },
  scrollContent: { paddingTop: 8, paddingBottom: 18 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  title: { fontSize: 20, fontWeight: '800' },
  subtitle: { fontSize: 12, marginTop: 2 },
  dateButton: { height: 34, minWidth: 76, paddingHorizontal: 12, borderRadius: 8, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  dateButtonText: { fontSize: 12, fontWeight: '800' },
  typeRow: { flexDirection: 'row', marginBottom: 12 },
  typeButton: { flex: 1, height: 34, borderRadius: 8, borderWidth: 1, alignItems: 'center', justifyContent: 'center', marginRight: 8 },
  typeButtonText: { fontSize: 12, fontWeight: '800' },
  addButton: { height: 42, borderRadius: 8, borderWidth: 1, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  addButtonText: { fontSize: 13, fontWeight: '800' },
  summaryRow: { flexDirection: 'row', marginBottom: 16 },
  summaryItem: { flex: 1, borderWidth: 1, borderRadius: 8, padding: 10, marginRight: 8 },
  summaryLabel: { fontSize: 10, fontWeight: '800' },
  summaryValue: { marginTop: 4, fontSize: 15, fontWeight: '900' },
  chartHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  chartTitle: { fontSize: 15, fontWeight: '800' },
  chartSubtitle: { fontSize: 11, marginTop: 2 },
});
