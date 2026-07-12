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
import { COLORS } from '../../lib/colors';
import AddTransactionModal from '../components/AddTransactionModal';
import CategoryBubbleChart from '../components/CategoryBubbleChart';
import { getTransactions } from '../lib/api';

const mainTypes = [
  { label: 'spend', value: 'spend', color: COLORS.financial.expense },
  { label: 'received', value: 'received', color: COLORS.financial.income },
  { label: 'invested', value: 'invested', color: COLORS.financial.investment },
];

function isToday(value) {
  if (!value) {
    return false;
  }
  const date = new Date(value);
  const today = new Date();
  return date.toDateString() === today.toDateString();
}

function formatMoney(value) {
  return Number(value || 0).toLocaleString('en', {
    maximumFractionDigits: 0,
  });
}

export default function DashboardDataScreen({ user }) {
  const [transactions, setTransactions] = useState([]);
  const [selectedType, setSelectedType] = useState('spend');
  const [dateScope, setDateScope] = useState('all');
  const [modalVisible, setModalVisible] = useState(false);
  const [loading, setLoading] = useState(false);

  const loadTransactions = useCallback(async () => {
    if (!user?.email) {
      return;
    }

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

  useEffect(() => {
    loadTransactions();
  }, [loadTransactions]);

  const visibleTransactions = useMemo(() => {
    return transactions.filter((transaction) => {
      if (transaction.category_type !== selectedType) {
        return false;
      }
      if (dateScope === 'today') {
        return isToday(transaction.transaction_date);
      }
      return true;
    });
  }, [dateScope, selectedType, transactions]);

  const bubbles = useMemo(() => {
    const categoryTotals = new Map();
    visibleTransactions.forEach((transaction) => {
      const key = transaction.category_name || 'Uncategorized';
      categoryTotals.set(key, (categoryTotals.get(key) || 0) + Number(transaction.amount || 0));
    });

    return Array.from(categoryTotals.entries())
      .map(([category_name, amount]) => ({ category_name, amount }))
      .sort((a, b) => b.amount - a.amount);
  }, [visibleTransactions]);

  const typeTotals = useMemo(() => {
    return mainTypes.reduce((totals, item) => {
      totals[item.value] = transactions
        .filter((transaction) => transaction.category_type === item.value)
        .reduce((sum, transaction) => sum + Number(transaction.amount || 0), 0);
      return totals;
    }, {});
  }, [transactions]);

  const selectedTotal = visibleTransactions.reduce(
    (sum, transaction) => sum + Number(transaction.amount || 0),
    0
  );

  const handleSaved = () => {
    setModalVisible(false);
    loadTransactions();
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.title}>Dashboard</Text>
            <Text style={styles.subtitle}>Category movement</Text>
          </View>
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => setDateScope((current) => (current === 'all' ? 'today' : 'all'))}
            style={styles.dateButton}
          >
            <Text style={styles.dateButtonText}>{dateScope === 'all' ? 'all dates' : 'today'}</Text>
          </TouchableOpacity>
        </View>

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
                  { borderColor: item.color },
                  active && { backgroundColor: item.color },
                ]}
              >
                <Text style={[styles.typeButtonText, active && styles.activeTypeButtonText]}>
                  {item.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <TouchableOpacity
          onPress={() => setModalVisible(true)}
          activeOpacity={0.85}
          style={styles.addButton}
        >
          <Text style={styles.addButtonText}>Add transaction</Text>
        </TouchableOpacity>

        <View style={styles.summaryRow}>
          {mainTypes.map((item) => (
            <View key={item.value} style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>{item.label}</Text>
              <Text style={[styles.summaryValue, { color: item.color }]}>
                {formatMoney(typeTotals[item.value])}
              </Text>
            </View>
          ))}
        </View>

        <View style={styles.chartHeader}>
          <View>
            <Text style={styles.chartTitle}>{selectedType} categories</Text>
            <Text style={styles.chartSubtitle}>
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
  container: {
    flex: 1,
    width: '100%',
    position: 'relative',
  },
  scrollContent: {
    paddingTop: 8,
    paddingBottom: 18,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.text.primary,
  },
  subtitle: {
    color: COLORS.text.secondary,
    fontSize: 12,
    marginTop: 2,
  },
  dateButton: {
    height: 34,
    minWidth: 76,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.surface.inputBorder,
    backgroundColor: COLORS.surface.input,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateButtonText: {
    color: COLORS.text.primary,
    fontSize: 12,
    fontWeight: '800',
  },
  typeRow: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  typeButton: {
    flex: 1,
    height: 34,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
    backgroundColor: COLORS.surface.input,
  },
  typeButtonText: {
    color: COLORS.text.secondary,
    fontSize: 12,
    fontWeight: '800',
  },
  activeTypeButtonText: {
    color: COLORS.text.inverse,
  },
  addButton: {
    height: 42,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.surface.inputBorder,
    backgroundColor: COLORS.surface.input,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  addButtonText: {
    color: COLORS.text.primary,
    fontSize: 13,
    fontWeight: '800',
  },
  summaryRow: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  summaryItem: {
    flex: 1,
    borderWidth: 1,
    borderColor: COLORS.surface.border,
    backgroundColor: COLORS.background.elevatedCard,
    borderRadius: 8,
    padding: 10,
    marginRight: 8,
  },
  summaryLabel: {
    color: COLORS.text.secondary,
    fontSize: 10,
    fontWeight: '800',
  },
  summaryValue: {
    marginTop: 4,
    fontSize: 15,
    fontWeight: '900',
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  chartTitle: {
    color: COLORS.text.primary,
    fontSize: 15,
    fontWeight: '800',
  },
  chartSubtitle: {
    color: COLORS.text.secondary,
    fontSize: 11,
    marginTop: 2,
  },
});
