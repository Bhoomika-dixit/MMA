import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';
import { useTheme } from '../../lib/theme';
import { getTransactions } from '../lib/api';

export default function PieChart({ user }) {
  const { COLORS, isDark } = useTheme();
  const [activeIndex, setActiveIndex] = useState(null);
  const [loading, setLoading] = useState(false);
  
  // Real database totals state (default to 0)
  const [totals, setTotals] = useState({ received: 0, spend: 0, invested: 0 });

  useEffect(() => {
    if (!user?.email) return;

    let mounted = true;
    setLoading(true);

    getTransactions(user)
      .then((payload) => {
        if (!mounted) return;
        const txs = payload.transactions || [];
        
        let receivedSum = 0;
        let spendSum = 0;
        let investedSum = 0;

        txs.forEach((tx) => {
          const amt = Number(tx.amount || 0);
          if (tx.category_type === 'received') {
            receivedSum += amt;
          } else if (tx.category_type === 'spend') {
            spendSum += amt;
          } else if (tx.category_type === 'invested') {
            investedSum += amt;
          }
        });

        setTotals({
          received: receivedSum,
          spend: spendSum,
          invested: investedSum,
        });
      })
      .catch((err) => {
        console.warn('Error loading transactions for pie chart:', err);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [user]);

  const { received, spend, invested } = totals;
  const netBalance = received - spend - invested;
  const totalAllocated = received + spend + invested;

  // Calculate percentages (strictly safe from division-by-zero, default to 0)
  const receivedPerc = totalAllocated > 0 ? Math.round((received / totalAllocated) * 100) : 0;
  const spendPerc = totalAllocated > 0 ? Math.round((spend / totalAllocated) * 100) : 0;
  const investedPerc = totalAllocated > 0 ? Math.round((invested / totalAllocated) * 100) : 0;

  // Formatting helper
  const formatVal = (num) => {
    return '$' + num.toLocaleString('en', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  const chartData = [
    {
      key: 'received',
      label: 'Received',
      percentage: receivedPerc,
      amount: formatVal(received),
      color: COLORS.financial.income,
      description: 'Salary, payouts & transfers',
    },
    {
      key: 'spend',
      label: 'Spent',
      percentage: spendPerc,
      amount: formatVal(spend),
      color: COLORS.financial.expense,
      description: 'Food, transport & bills',
    },
    {
      key: 'invested',
      label: 'Investment',
      percentage: investedPerc,
      amount: formatVal(invested),
      color: COLORS.category.entertainment,
      description: 'Mutual funds, SIPs & stocks',
    },
  ];

  // Circle dimensions
  const radius = 65;
  const strokeWidth = 14;
  const circumference = 2 * Math.PI * radius; // ~408.4

  let accumulatedPercentage = 0;

  return (
    <View style={[styles.mainCard, {
      backgroundColor: COLORS.background.elevatedCard,
      borderColor: COLORS.surface.border,
      shadowColor: isDark ? '#000' : '#475569',
    }]}>
      <View style={styles.cardHeaderRow}>
        <Text style={[styles.cardTitle, { color: COLORS.text.secondary }]}>
          ASSET ALLOCATION
        </Text>
        {loading && <ActivityIndicator size="small" color={COLORS.brand.primary} />}
      </View>

      <View style={styles.chartWrapper}>
        <View style={styles.svgContainer}>
          <Svg width="180" height="180" viewBox="0 0 180 180">
            <G rotation="-90" origin="90, 90">
              {/* Background Ring */}
              <Circle
                cx="90"
                cy="90"
                r={radius}
                stroke={isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'}
                strokeWidth={strokeWidth}
                fill="transparent"
              />

              {totalAllocated === 0 ? (
                // Safe empty/placeholder state ring if there is no data
                <Circle
                  cx="90"
                  cy="90"
                  r={radius}
                  stroke={isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'}
                  strokeWidth={strokeWidth}
                  fill="transparent"
                />
              ) : (
                chartData.map((item, index) => {
                  if (item.percentage === 0) return null;
                  const strokeLength = (item.percentage / 100) * circumference;
                  const rotation = (accumulatedPercentage / 100) * 360;
                  accumulatedPercentage += item.percentage;

                  const isSelected = activeIndex === index;
                  const currentStrokeWidth = isSelected ? strokeWidth + 4 : strokeWidth;

                  return (
                    <Circle
                      key={item.key}
                      cx="90"
                      cy="90"
                      r={radius}
                      stroke={item.color}
                      strokeWidth={currentStrokeWidth}
                      strokeDasharray={`${strokeLength} ${circumference}`}
                      strokeDashoffset={0}
                      fill="transparent"
                      transform={`rotate(${rotation} 90 90)`}
                      strokeLinecap="round"
                      style={{
                        transition: 'all 0.3s ease',
                        opacity: activeIndex === null || isSelected ? 1 : 0.45,
                      }}
                    />
                  );
                })
              )}
            </G>
          </Svg>

          {/* Center Text inside Donut */}
          <View style={styles.centerTextContainer}>
            <Text style={[styles.centerSubtitle, { color: COLORS.text.secondary }]}>
              {activeIndex !== null ? chartData[activeIndex].label : 'Net Balance'}
            </Text>
            <Text style={[styles.centerTitle, { color: COLORS.text.primary }]}>
              {activeIndex !== null ? chartData[activeIndex].amount : formatVal(netBalance)}
            </Text>
            {activeIndex !== null && (
              <Text style={[styles.centerPercent, { color: chartData[activeIndex].color }]}>
                {chartData[activeIndex].percentage}%
              </Text>
            )}
          </View>
        </View>
      </View>

      {/* Legend list */}
      <View style={styles.legendWrapper}>
        {chartData.map((item, index) => {
          const isSelected = activeIndex === index;
          return (
            <TouchableOpacity
              key={item.key}
              activeOpacity={0.7}
              onPress={() => {
                if (totalAllocated > 0) {
                  setActiveIndex(activeIndex === index ? null : index);
                }
              }}
              style={[
                styles.legendRow,
                {
                  backgroundColor: isSelected
                    ? (isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)')
                    : 'transparent',
                  borderColor: isSelected ? COLORS.surface.border : 'transparent',
                  opacity: totalAllocated === 0 ? 0.6 : 1,
                },
              ]}
            >
              <View style={styles.legendLeft}>
                <View style={[styles.colorIndicator, { backgroundColor: totalAllocated === 0 ? COLORS.text.muted : item.color }]} />
                <View style={styles.legendTextContent}>
                  <Text style={[styles.legendLabel, { color: COLORS.text.primary }]}>
                    {item.label}
                  </Text>
                  <Text style={[styles.legendDesc, { color: COLORS.text.muted }]} numberOfLines={1}>
                    {item.description}
                  </Text>
                </View>
              </View>

              <View style={styles.legendRight}>
                <Text style={[styles.legendVal, { color: COLORS.text.primary }]}>
                  {item.amount}
                </Text>
                <Text style={[styles.legendPerc, { color: totalAllocated === 0 ? COLORS.text.muted : item.color }]}>
                  {item.percentage}%
                </Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  mainCard: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 20,
    width: '100%',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 4,
    marginVertical: 16,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  chartWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  svgContainer: {
    position: 'relative',
    width: 180,
    height: 180,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerTextContainer: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    width: 120,
    height: 120,
  },
  centerSubtitle: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 2,
  },
  centerTitle: {
    fontSize: 17,
    fontWeight: '900',
    letterSpacing: -0.2,
  },
  centerPercent: {
    fontSize: 12,
    fontWeight: '800',
    marginTop: 2,
  },
  legendWrapper: {
    width: '100%',
    gap: 6,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 14,
    borderWidth: 1,
  },
  legendLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  colorIndicator: {
    width: 8,
    height: 24,
    borderRadius: 4,
  },
  legendTextContent: {
    flex: 1,
    paddingRight: 8,
  },
  legendLabel: {
    fontSize: 13,
    fontWeight: '700',
  },
  legendDesc: {
    fontSize: 10.5,
    marginTop: 2,
  },
  legendRight: {
    alignItems: 'flex-end',
  },
  legendVal: {
    fontSize: 13,
    fontWeight: '800',
  },
  legendPerc: {
    fontSize: 10.5,
    fontWeight: '700',
    marginTop: 2,
  },
});
