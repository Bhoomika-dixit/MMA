import React from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import { useTheme } from '../../lib/theme';

export default function CustomButton({ title, onPress, style, textStyle, ...props }) {
  const { COLORS } = useTheme();
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      style={[
        styles.button,
        { backgroundColor: COLORS.brand.primary, shadowColor: COLORS.brand.primary },
        style,
      ]}
      {...props}
    >
      <Text style={[styles.text, { color: '#FFFFFF' }, textStyle]}>{title}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: 12,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 3,
  },
  text: {
    fontSize: 15,
    fontWeight: '700',
  },
});
