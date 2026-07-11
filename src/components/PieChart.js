import React from 'react';
import { StyleSheet, View, Text } from 'react-native';
import Svg, { Path, Text as SvgText } from 'react-native-svg';
import { COLORS } from '../../lib/colors';

export default function PieChart() {
  return (
    <View style={styles.container}>
      {/* 200x200 SVG canvas */}
      <Svg width="200" height="200" viewBox="0 0 200 200">
        {/* Slice 3: Received (60% / 216deg) - Green */}
        {/* Starts at (147, 164.7) and goes around to (100, 20) */}
        <Path
          d="M 100 100 L 147 164.7 A 80 80 0 1 1 100 20 Z"
          fill={COLORS.financial.income}
        />

        {/* Slice 1: Spend (25% / 90deg) - Red */}
        {/* Starts at top (100, 20) and goes to right (180, 100) */}
        <Path
          d="M 100 100 L 100 20 A 80 80 0 0 1 180 100 Z"
          fill={COLORS.financial.expense}
        />

        {/* Slice 2: Investment (15% / 54deg) - Purple */}
        {/* Starts at right (180, 100) and goes to (147, 164.7) */}
        <Path
          d="M 100 100 L 180 100 A 80 80 0 0 1 147 164.7 Z"
          fill={COLORS.category.entertainment} // Standard purple/entertainment color
        />

        {/* Labels placed inside the pie slices */}
        <SvgText
          x="60"
          y="120"
          fill={COLORS.text.primary}
          fontSize="12"
          fontWeight="bold"
          textAnchor="middle"
        >
          received
        </SvgText>

        <SvgText
          x="135"
          y="65"
          fill={COLORS.text.primary}
          fontSize="12"
          fontWeight="bold"
          textAnchor="middle"
        >
          spend
        </SvgText>

        <SvgText
          x="145"
          y="125"
          fill={COLORS.text.primary}
          fontSize="11"
          fontWeight="bold"
          textAnchor="middle"
        >
          investment
        </SvgText>
      </Svg>

      {/* Legend Card details */}
      <View style={styles.legendContainer}>
        <View style={styles.legendRow}>
          <View style={[styles.colorDot, { backgroundColor: COLORS.financial.income }]} />
          <Text style={styles.legendText}>Received (60%)</Text>
        </View>
        <View style={styles.legendRow}>
          <View style={[styles.colorDot, { backgroundColor: COLORS.financial.expense }]} />
          <Text style={styles.legendText}>Spent (25%)</Text>
        </View>
        <View style={styles.legendRow}>
          <View style={[styles.colorDot, { backgroundColor: COLORS.category.entertainment }]} />
          <Text style={styles.legendText}>Investment (15%)</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 24,
    width: '100%',
  },
  legendContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginTop: 18,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  colorDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 6,
  },
  legendText: {
    color: COLORS.text.secondary,
    fontSize: 12,
    fontWeight: '600',
  },
});
