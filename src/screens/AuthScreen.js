import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { COLORS } from '../../lib/colors';
import BackgroundOrbs from '../components/BackgroundOrbs';
import CustomButton from '../components/CustomButton';
import CustomInput from '../components/CustomInput';

export default function AuthScreen({ onAuthSuccess }) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Form submission handler (Mock Auth)
  const handleSubmit = () => {
    if (isSignUp) {
      if (!firstName.trim() || !lastName.trim() || !email.trim() || !password.trim() || !confirmPassword.trim()) {
        Alert.alert('Validation Error', 'Please fill in all fields to sign up.');
        return;
      }
      if (password !== confirmPassword) {
        Alert.alert('Validation Error', "Passwords do not match.");
        return;
      }
      
      const userName = firstName.trim();
      onAuthSuccess({ firstName: userName, email: email.trim() });
    } else {
      if (!email.trim() || !password.trim()) {
        Alert.alert('Validation Error', 'Please enter your email and password.');
        return;
      }
      
      // Parse email parts to get capitalized first name (e.g. john.doe -> John Doe)
      const emailPart = email.split('@')[0];
      const parsedName = emailPart
        .split(/[._-]/)
        .map(part => part.charAt(0).toUpperCase() + part.slice(1))
        .join(' ');
        
      onAuthSuccess({ firstName: parsedName, email: email.trim() });
    }
  };

  const toggleMode = () => {
    setIsSignUp(!isSignUp);
    setShowPassword(false);
    setConfirmPassword('');
  };

  // Determine if confirm password field should show warning
  const passwordsMatchError = isSignUp && password && confirmPassword && password !== confirmPassword 
    ? "Passwords do not match" 
    : "";

  return (
    <View style={styles.container}>
      {/* Visual background glowing orbs */}
      <BackgroundOrbs />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardContainer}
      >
        {/* Main Layout Container */}
        <View style={styles.card}>
          {/* Header Section */}
          <View style={styles.header}>
            <Text style={styles.logoText}>PLERVIVE</Text>
            <Text style={styles.titleText}>
              {isSignUp ? 'create account' : 'welcome back'}
            </Text>
            <Text style={styles.subtitleText}>
              {isSignUp 
                ? 'Sign up to get started on your financial journey.' 
                : 'Sign in to access your secure dashboard.'}
            </Text>
          </View>

          {/* Sign Up Specific Fields: First Name & Last Name */}
          {isSignUp && (
            <View style={styles.rowContainer}>
              <CustomInput
                label="First Name"
                value={firstName}
                onChangeText={setFirstName}
                placeholder="First"
                autoCapitalize="words"
                autoCorrect={false}
                wrapperStyle={{ flex: 1, marginRight: 8 }}
              />
              <CustomInput
                label="Last Name"
                value={lastName}
                onChangeText={setLastName}
                placeholder="Last"
                autoCapitalize="words"
                autoCorrect={false}
                wrapperStyle={{ flex: 1, marginLeft: 8 }}
              />
            </View>
          )}

          {/* Email Field */}
          <CustomInput
            label="Email Address"
            value={email}
            onChangeText={setEmail}
            placeholder="name@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />

          {/* Password Field */}
          <CustomInput
            label={isSignUp ? 'Setup Password' : 'Password'}
            value={password}
            onChangeText={setPassword}
            placeholder="••••••••"
            secureTextEntry={true}
            showPasswordToggle={true}
            showPassword={showPassword}
            onShowPasswordToggle={() => setShowPassword(!showPassword)}
            autoCapitalize="none"
            autoCorrect={false}
          />

          {/* Confirm Password Field (Sign Up Only) */}
          {isSignUp && (
            <CustomInput
              label="Confirm Password"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              placeholder="••••••••"
              secureTextEntry={true}
              showPasswordToggle={true}
              showPassword={showPassword}
              onShowPasswordToggle={() => setShowPassword(!showPassword)}
              errorText={passwordsMatchError}
              autoCapitalize="none"
              autoCorrect={false}
            />
          )}

          {/* Action Button */}
          <CustomButton
            title={isSignUp ? 'Create Account' : 'Sign In'}
            onPress={handleSubmit}
          />

          {/* Toggle Link */}
          <View style={styles.footerLinkContainer}>
            <Text style={styles.footerText}>
              {isSignUp ? 'Already have an account? ' : 'No account? '}
            </Text>
            <TouchableOpacity
              onPress={toggleMode}
              activeOpacity={0.7}
            >
              <Text style={styles.footerLinkText}>
                {isSignUp ? 'Sign In' : 'Sign Up'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  keyboardContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
    width: '100%',
  },
  card: {
    backgroundColor: COLORS.background.card,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: COLORS.surface.border,
    padding: 24,
    width: '100%',
    maxWidth: 350, // Fits perfectly inside phone bezel width
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 8,
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
  },
  logoText: {
    fontSize: 24,
    fontWeight: '900',
    color: COLORS.brand.primary,
    letterSpacing: 3,
    marginBottom: 12,
    textShadowColor: 'rgba(59, 130, 246, 0.3)',
    textShadowOffset: { width: 0, height: 4 },
    textShadowRadius: 8,
  },
  titleText: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.text.primary,
    textAlign: 'center',
    textTransform: 'lowercase',
    marginBottom: 8,
  },
  subtitleText: {
    fontSize: 13,
    color: COLORS.text.secondary,
    textAlign: 'center',
    lineHeight: 18,
    paddingHorizontal: 16,
  },
  rowContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 18,
  },
  footerLinkContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
  },
  footerText: {
    fontSize: 13,
    color: COLORS.text.secondary,
  },
  footerLinkText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.brand.primary,
  },
});
