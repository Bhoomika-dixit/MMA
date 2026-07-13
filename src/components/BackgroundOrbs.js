import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../../lib/theme';

export default function BackgroundOrbs() {
  const { COLORS } = useTheme();
  return (
    <>
      <View style={[styles.glowOrb, styles.orbOne, { backgroundColor: COLORS.brand.primary }]} />
      <View style={[styles.glowOrb, styles.orbTwo, { backgroundColor: COLORS.financial.income }]} />
    </>
  );
}

const styles = StyleSheet.create({
  glowOrb: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 150,
    opacity: 0.12,
  },
  orbOne: {
    top: -50,
    left: -50,
  },
  orbTwo: {
    bottom: -50,
    right: -50,
  },
});
