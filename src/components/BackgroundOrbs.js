import React from 'react';
import { StyleSheet, View } from 'react-native';
import { COLORS } from '../../lib/colors';

export default function BackgroundOrbs() {
  return (
    <>
      <View style={[styles.glowOrb, styles.orbOne]} />
      <View style={[styles.glowOrb, styles.orbTwo]} />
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
    backgroundColor: COLORS.brand.primary,
  },
  orbTwo: {
    bottom: -50,
    right: -50,
    backgroundColor: COLORS.financial.income,
  },
});
