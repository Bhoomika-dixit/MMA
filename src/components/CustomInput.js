import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity } from 'react-native';
import { useTheme } from '../../lib/theme';

export default function CustomInput({
  label,
  value,
  onChangeText,
  placeholder,
  secureTextEntry = false,
  showPasswordToggle = false,
  showPassword = false,
  onShowPasswordToggle,
  errorText = '',
  wrapperStyle,
  style,
  ...props
}) {
  const { COLORS } = useTheme();
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View style={[styles.wrapper, wrapperStyle]}>
      {label && <Text style={[styles.label, { color: COLORS.text.secondary }]}>{label}</Text>}
      
      <View style={styles.container}>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={COLORS.text.muted}
          secureTextEntry={secureTextEntry && !showPassword}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          style={[
            styles.input,
            {
              backgroundColor: COLORS.surface.input,
              borderColor: COLORS.surface.inputBorder,
              color: COLORS.text.primary,
            },
            isFocused && { borderColor: COLORS.brand.primary },
            secureTextEntry && showPasswordToggle && styles.inputWithToggle,
            !!errorText && { borderColor: COLORS.status.error },
            style,
          ]}
          {...props}
        />
        
        {secureTextEntry && showPasswordToggle && (
          <TouchableOpacity
            onPress={onShowPasswordToggle}
            activeOpacity={0.7}
            style={styles.eyeButton}
          >
            <Text style={styles.eyeIcon}>{showPassword ? '👁️' : '🙈'}</Text>
          </TouchableOpacity>
        )}
      </View>
      
      {!!errorText && <Text style={[styles.errorText, { color: COLORS.status.error }]}>{errorText}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 18,
    width: '100%',
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  container: {
    position: 'relative',
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 12,
    height: 48,
    paddingHorizontal: 16,
    fontSize: 14,
  },
  inputWithToggle: {
    paddingRight: 48,
  },
  eyeButton: {
    position: 'absolute',
    right: 12,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
  eyeIcon: {
    fontSize: 16,
  },
  errorText: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 6,
  },
});
