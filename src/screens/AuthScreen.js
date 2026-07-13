import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { useTheme } from '../../lib/theme';
import { supabase } from '../../lib/supabase';
import BackgroundOrbs from '../components/BackgroundOrbs';
import CustomButton from '../components/CustomButton';
import CustomInput from '../components/CustomInput';
import { checkEmail } from '../lib/api';

export default function AuthScreen({ onAuthSuccess }) {
  const { COLORS } = useTheme();
  const [isSignUp, setIsSignUp] = useState(false);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // Inline field-level errors (shown under each field, no popups)
  const [errors, setErrors] = useState({});
  // Top-level form error banner (for auth API errors)
  const [formError, setFormError] = useState('');

  const clearErrors = () => {
    setErrors({});
    setFormError('');
  };

  // --- Client-side validation, returns error map ---
  const validateSignUp = () => {
    const e = {};
    if (!firstName.trim()) e.firstName = 'First name is required.';
    if (!lastName.trim()) e.lastName = 'Last name is required.';
    if (!email.trim()) {
      e.email = 'Email is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      e.email = 'Please enter a valid email address.';
    }
    if (!password.trim()) {
      e.password = 'Password is required.';
    } else if (password.trim().length < 6) {
      e.password = 'Password must be at least 6 characters.';
    }
    if (!confirmPassword.trim()) {
      e.confirmPassword = 'Please confirm your password.';
    } else if (password !== confirmPassword) {
      e.confirmPassword = 'Passwords do not match.';
    }
    return e;
  };

  const validateSignIn = () => {
    const e = {};
    if (!email.trim()) {
      e.email = 'Email is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      e.email = 'Please enter a valid email address.';
    }
    if (!password.trim()) e.password = 'Password is required.';
    return e;
  };

  // --- Map Supabase/API error messages to user-friendly inline errors ---
  const mapSupabaseError = (message) => {
    if (!message) return {};
    const msg = message.toLowerCase();

    if (msg.includes('deleted') || msg.includes('does not exist') || msg.includes('not found')) {
      return { email: "User doesn't exist. Please sign up." };
    }
    if (msg.includes('user already registered') || msg.includes('already exists')) {
      return { email: 'An account with this email already exists. Sign in instead.' };
    }
    if (msg.includes('invalid login credentials') || msg.includes('invalid credentials')) {
      return {
        email: ' ',  // highlight email field too
        password: 'Incorrect email or password. Please try again.',
      };
    }
    if (msg.includes('email not confirmed')) {
      return { _form: 'Please confirm your email address before signing in.' };
    }
    if (msg.includes('weak_password') || msg.includes('should be at least')) {
      return { password: 'Password must be at least 6 characters.' };
    }
    if (msg.includes('unable to validate email address')) {
      return { email: 'Please enter a valid email address.' };
    }
    if (msg.includes('rate limit') || msg.includes('too many requests')) {
      return { _form: 'Too many attempts. Please wait a moment and try again.' };
    }
    // Fallback — show raw message as form error
    return { _form: message };
  };

  const handleSignUp = async () => {
    clearErrors();
    const validationErrors = validateSignUp();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);
    try {
      // Pre-check: email already exists in public.users
      const { data: existing } = await supabase
        .from('users')
        .select('email')
        .eq('email', email.trim().toLowerCase())
        .maybeSingle();

      if (existing) {
        setErrors({ email: 'An account with this email already exists. Sign in instead.' });
        return;
      }

      // Register via Supabase Auth (server-side bcrypt hashing, NOT stored in public table)
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password: password.trim(),
      });

      if (error) {
        const mapped = mapSupabaseError(error.message);
        if (mapped._form) setFormError(mapped._form);
        else setErrors(mapped);
        return;
      }

      if (data?.user) {
        const generatedUsername = (email.split('@')[0] + Math.floor(Math.random() * 1000)).slice(0, 100);
        const fullName = `${firstName.trim()} ${lastName.trim()}`;

        // Sync public profile (auth_user_id linked, no password field)
        await supabase.from('users').insert({
          auth_user_id: data.user.id,
          username: generatedUsername,
          full_name: fullName,
          email: email.trim().toLowerCase(),
          is_active: true,
        });

        if (data.session) {
          onAuthSuccess({ firstName: firstName.trim(), email: email.trim() });
        } else {
          setFormError('Check your email for a confirmation link to complete sign up.\nTip: Disable "Confirm email" in Supabase → Authentication → Providers → Email.');
        }
      }
    } catch (err) {
      const mapped = mapSupabaseError(err.message);
      if (mapped._form) setFormError(mapped._form);
      else setErrors(mapped);
    } finally {
      setLoading(false);
    }
  };

  const handleSignIn = async () => {
    clearErrors();
    const validationErrors = validateSignIn();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);
    try {
      // Call backend helper to check existence/soft-deleted status (bypassing client RLS)
      const status = await checkEmail(email.trim());

      if (!status.exists || status.is_deleted) {
        setErrors({ email: "User doesn't exist. Please sign up." });
        setLoading(false);
        return;
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password: password.trim(),
      });

      if (error) {
        const mapped = mapSupabaseError(error.message);
        if (mapped._form) setFormError(mapped._form);
        else setErrors(mapped);
        return;
      }

      if (data?.user) {
        const { data: profile } = await supabase
          .from('users')
          .select('full_name, email')
          .eq('auth_user_id', data.user.id)
          .single();

        const parsedFirst = profile?.full_name
          ? profile.full_name.split(' ')[0]
          : email.split('@')[0].charAt(0).toUpperCase() + email.split('@')[0].slice(1);

        onAuthSuccess({ firstName: parsedFirst, email: profile?.email ?? email.trim() });
      }
    } catch (err) {
      const mapped = mapSupabaseError(err.message);
      if (mapped._form) setFormError(mapped._form);
      else setErrors(mapped);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = () => {
    if (isSignUp) handleSignUp();
    else handleSignIn();
  };

  const toggleMode = () => {
    if (loading) return;
    setIsSignUp(!isSignUp);
    setShowPassword(false);
    setPassword('');
    setConfirmPassword('');
    clearErrors();
  };

  // Live password match error (shown while typing)
  const liveConfirmError =
    isSignUp && confirmPassword && password !== confirmPassword
      ? 'Passwords do not match.'
      : errors.confirmPassword || '';

  return (
    <View style={styles.container}>
      <BackgroundOrbs />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardContainer}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={[styles.card, { backgroundColor: COLORS.background.card, borderColor: COLORS.surface.border }]}>
            {/* Header */}
            <View style={styles.header}>
              <Text style={[styles.logoText, { color: COLORS.brand.primary }]}>PLERVIVE</Text>
              <Text style={[styles.titleText, { color: COLORS.text.primary }]}>
                {isSignUp ? 'create account' : 'welcome back'}
              </Text>
              <Text style={[styles.subtitleText, { color: COLORS.text.secondary }]}>
                {isSignUp
                  ? 'Sign up to get started on your financial journey.'
                  : 'Sign in to access your secure dashboard.'}
              </Text>
            </View>

            {/* Form-level error banner */}
            {!!formError && (
              <View style={styles.formErrorBanner}>
                <Text style={styles.formErrorText}>⚠️ {formError}</Text>
              </View>
            )}

            {/* Sign Up: First & Last Name */}
            {isSignUp && (
              <>
                <CustomInput
                  label="First Name"
                  value={firstName}
                  onChangeText={(v) => { setFirstName(v); setErrors(e => ({ ...e, firstName: '' })); }}
                  placeholder="First name"
                  autoCapitalize="words"
                  autoCorrect={false}
                  editable={!loading}
                  errorText={errors.firstName}
                />
                <CustomInput
                  label="Last Name"
                  value={lastName}
                  onChangeText={(v) => { setLastName(v); setErrors(e => ({ ...e, lastName: '' })); }}
                  placeholder="Last name"
                  autoCapitalize="words"
                  autoCorrect={false}
                  editable={!loading}
                  errorText={errors.lastName}
                />
              </>
            )}

            {/* Email */}
            <CustomInput
              label="Email Address"
              value={email}
              onChangeText={(v) => { setEmail(v); setErrors(e => ({ ...e, email: '' })); setFormError(''); }}
              placeholder="name@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              editable={!loading}
              errorText={errors.email && errors.email.trim() ? errors.email : ''}
            />

            {/* Password */}
            <CustomInput
              label={isSignUp ? 'Setup Password' : 'Password'}
              value={password}
              onChangeText={(v) => { setPassword(v); setErrors(e => ({ ...e, password: '' })); }}
              placeholder="••••••••"
              secureTextEntry={true}
              showPasswordToggle={true}
              showPassword={showPassword}
              onShowPasswordToggle={() => setShowPassword(!showPassword)}
              autoCapitalize="none"
              autoCorrect={false}
              editable={!loading}
              errorText={errors.password}
            />

            {/* Confirm Password (Sign Up only) */}
            {isSignUp && (
              <CustomInput
                label="Confirm Password"
                value={confirmPassword}
                onChangeText={(v) => { setConfirmPassword(v); setErrors(e => ({ ...e, confirmPassword: '' })); }}
                placeholder="••••••••"
                secureTextEntry={true}
                showPasswordToggle={true}
                showPassword={showPassword}
                onShowPasswordToggle={() => setShowPassword(!showPassword)}
                errorText={liveConfirmError}
                autoCapitalize="none"
                autoCorrect={false}
                editable={!loading}
              />
            )}

            {/* Submit */}
            {loading ? (
              <ActivityIndicator size="large" color={COLORS.brand.primary} style={styles.actionLoader} />
            ) : (
              <CustomButton
                title={isSignUp ? 'Create Account' : 'Sign In'}
                onPress={handleSubmit}
              />
            )}

            {/* Toggle Sign In / Sign Up */}
            <View style={styles.footerLinkContainer}>
              <Text style={[styles.footerText, { color: COLORS.text.secondary }]}>
                {isSignUp ? 'Already have an account? ' : 'No account? '}
              </Text>
              <TouchableOpacity onPress={toggleMode} activeOpacity={0.7} disabled={loading}>
                <Text style={[styles.footerLinkText, { color: COLORS.brand.primary }]}>
                  {isSignUp ? 'Sign In' : 'Sign Up'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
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
    width: '100%',
  },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  card: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 24,
    width: '100%',
    maxWidth: 350,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 8,
  },
  header: {
    alignItems: 'center',
    marginBottom: 20,
  },
  logoText: {
    fontSize: 24,
    fontWeight: '900',
    letterSpacing: 3,
    marginBottom: 12,
    textShadowColor: 'rgba(59, 130, 246, 0.3)',
    textShadowOffset: { width: 0, height: 4 },
    textShadowRadius: 8,
  },
  titleText: {
    fontSize: 22,
    fontWeight: '800',
    textAlign: 'center',
    textTransform: 'lowercase',
    marginBottom: 8,
  },
  subtitleText: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
    paddingHorizontal: 16,
  },
  formErrorBanner: {
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
    borderRadius: 10,
    padding: 12,
    marginBottom: 16,
  },
  formErrorText: {
    color: '#EF4444',
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 18,
  },
  rowContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  actionLoader: {
    marginVertical: 16,
  },
  footerLinkContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
  },
  footerText: {
    fontSize: 13,
  },
  footerLinkText: {
    fontSize: 13,
    fontWeight: '700',
  },
});
