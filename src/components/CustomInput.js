import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity } from 'react-native';
import { COLORS } from '../../lib/colors';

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
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View style={[styles.wrapper, wrapperStyle]}>
      {label && <Text style={styles.label}>{label}</Text>}
      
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
            isFocused && styles.focusedInput,
            secureTextEntry && showPasswordToggle && styles.inputWithToggle,
            !!errorText && styles.errorInput,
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
      
      {!!errorText && <Text style={styles.errorText}>{errorText}</Text>}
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
    color: COLORS.text.secondary,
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
    backgroundColor: COLORS.surface.input,
    borderWidth: 1,
    borderColor: COLORS.surface.inputBorder,
    borderRadius: 12,
    height: 48,
    paddingHorizontal: 16,
    color: COLORS.text.primary,
    fontSize: 14,
  },
  inputWithToggle: {
    paddingRight: 48,
  },
  focusedInput: {
    borderColor: COLORS.brand.primary,
  },
  errorInput: {
    borderColor: COLORS.status.error,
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
    color: COLORS.status.error,
    fontSize: 11,
    fontWeight: '600',
    marginTop: 6,
  },
});
