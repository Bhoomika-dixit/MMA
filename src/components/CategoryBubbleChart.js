import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Text as SvgText } from 'react-native-svg';
import { useTheme } from '../../lib/theme';

const layout = [
  { x: 95, y: 92 },
  { x: 222, y: 98 },
  { x: 105, y: 220 },
  { x: 222, y: 224 },
  { x: 162, y: 158 },
  { x: 162, y: 246 },
  { x: 40, y: 168 },
  { x: 286, y: 170 },
];

function getCategoryColor(name, index, COLORS) {
  const categoryColors = [
    COLORS.category.food,
    COLORS.category.shopping,
    COLORS.category.transport,
    COLORS.category.health,
    COLORS.category.bills,
    COLORS.category.investment,
    COLORS.category.entertainment,
    COLORS.category.other,
  ];

  const key = String(name || '').toLowerCase();
  if (key.includes('food')) return COLORS.category.food;
  if (key.includes('shop')) return COLORS.category.shopping;
  if (key.includes('transport') || key.includes('fuel')) return COLORS.category.transport;
  if (key.includes('bill')) return COLORS.category.bills;
  if (key.includes('invest') || key.includes('saving')) return COLORS.category.investment;
  if (key.includes('health')) return COLORS.category.health;
  return categoryColors[index % categoryColors.length];
}

function splitLabel(label) {
  const text = String(label || 'Other');
  if (text.length <= 10) {
    return [text];
  }
  const words = text.split(/\s+/);
  if (words.length === 1) {
    return [text.slice(0, 10), text.slice(10, 18)];
  }
  return [words[0], words.slice(1).join(' ').slice(0, 12)];
}

export default function CategoryBubbleChart({ data }) {
  const { COLORS } = useTheme();

  const bubbles = useMemo(() => {
    if (!data.length) return [];
    const maxAmount = Math.max(...data.map((item) => item.amount), 1);
    return data.slice(0, layout.length).map((item, index) => {
      const radius = 24 + Math.sqrt(item.amount / maxAmount) * 35;
      return {
        ...item,
        ...layout[index],
        radius,
        color: getCategoryColor(item.category_name, index, COLORS),
      };
    });
  }, [data, COLORS]);

  if (!data.length) {
    return (
      <View style={[styles.emptyState, { borderColor: COLORS.surface.border, backgroundColor: COLORS.background.elevatedCard }]}>
        <Text style={[styles.emptyTitle, { color: COLORS.text.primary }]}>No category data yet</Text>
        <Text style={[styles.emptyText, { color: COLORS.text.secondary }]}>Add a transaction to build the chart.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Svg width="100%" height="100%" viewBox="0 0 330 310">
        {bubbles.map((bubble, index) => {
          const labelLines = splitLabel(bubble.category_name);
          return (
            <React.Fragment key={`${bubble.category_name}-${index}`}>
              <Circle
                cx={bubble.x}
                cy={bubble.y}
                r={bubble.radius}
                fill={bubble.color}
                fillOpacity={0.72}
                stroke={COLORS.text.secondary}
                strokeOpacity={0.75}
                strokeWidth="1"
              />
              {labelLines.map((line, lineIndex) => (
                <SvgText
                  key={line}
                  x={bubble.x}
                  y={bubble.y - 8 + lineIndex * 15}
                  fill={COLORS.text.inverse}
                  fontSize={bubble.radius > 42 ? 12 : 10}
                  fontWeight="700"
                  textAnchor="middle"
                >
                  {line}
                </SvgText>
              ))}
              <SvgText
                x={bubble.x}
                y={bubble.y + 21}
                fill={COLORS.text.inverse}
                fontSize={bubble.radius > 42 ? 12 : 10}
                fontWeight="800"
                textAnchor="middle"
              >
                {Math.round(bubble.amount)}
              </SvgText>
            </React.Fragment>
          );
        })}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    minHeight: 300,
    width: '100%',
  },
  emptyState: {
    flex: 1,
    minHeight: 300,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderRadius: 8,
    padding: 24,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '800',
    marginBottom: 6,
  },
  emptyText: {
    fontSize: 12,
    textAlign: 'center',
  },
});
