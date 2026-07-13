import React, { useState, useEffect } from 'react';
import { StyleSheet, SafeAreaView, StatusBar, Platform, View, useWindowDimensions } from 'react-native';
import { ThemeProvider, useTheme } from './lib/theme';
import { supabase } from './lib/supabase';
import AuthScreen from './src/screens/AuthScreen';
import DashboardScreen from './src/screens/DashboardScreen';
import { getProfile } from './src/lib/api';

function AppContent() {
  const { isDark, COLORS, setTheme } = useTheme();
  const [screen, setScreen] = useState('AUTH');
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(true);
  
  const { width } = useWindowDimensions();
  const isMobileView = width < 600;

  // ─── Automatic Session Recovery on App Launch / Refresh ────────────────────
  useEffect(() => {
    async function restoreSession() {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          const email = session.user.email;
          
          // Fetch saved profile details from public.users
          const response = await getProfile({ email });
          const profile = response?.user;

          // Set user's database-persisted theme preference
          if (profile?.theme_preference) {
            setTheme(profile.theme_preference);
          }

          const firstName = profile?.full_name
            ? profile.full_name.split(' ')[0]
            : email.split('@')[0].charAt(0).toUpperCase() + email.split('@')[0].slice(1);

          setUser({
            email,
            firstName,
            avatar_url: profile?.avatar_url || '',
          });
          setScreen('DASHBOARD');
        }
      } catch (error) {
        console.warn('Session restoration failed:', error);
      } finally {
        setInitializing(false);
      }
    }

    restoreSession();

    // Listen for sign out events from other parts of the app
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT') {
        setUser(null);
        setScreen('AUTH');
      }
    });

    return () => {
      subscription?.unsubscribe();
    };
  }, []);

  const handleAuthSuccess = async (userData) => {
    setUser(userData);
    setScreen('DASHBOARD');
    try {
      const response = await getProfile(userData);
      const profile = response.user;
      if (profile) {
        // Set user's database-persisted theme preference on login/signup
        if (profile.theme_preference) {
          setTheme(profile.theme_preference);
        }
        setUser({
          ...userData,
          firstName: profile.full_name || userData.firstName,
          avatar_url: profile.avatar_url || '',
        });
      }
    } catch (error) {
      console.warn('Unable to load saved profile', error);
    }
  };

  const handleSignOut = async () => {
    try {
      await supabase.auth.signOut();
    } catch (error) {
      console.warn('Error logging out from Supabase:', error);
    }
    setUser(null);
    setScreen('AUTH');
  };

  const handleUpdateUser = (updates) => {
    setUser((currentUser) => ({ ...(currentUser || {}), ...updates }));
  };

  const rootBg = isDark ? '#090A0F' : '#DEDEDE';
  const containerStyle = [
    styles.safeContainer,
    { backgroundColor: COLORS.background.primary },
    isMobileView && styles.mobileSafeContainer,
  ];

  if (initializing) {
    return (
      <View style={[styles.rootWrapper, { backgroundColor: rootBg }]} />
    );
  }

  return (
    <View style={[styles.rootWrapper, { backgroundColor: rootBg }]}>
      <SafeAreaView style={containerStyle}>
        <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
        {screen === 'AUTH' ? (
          <AuthScreen onAuthSuccess={handleAuthSuccess} />
        ) : (
          <DashboardScreen
            user={user}
            onSignOut={handleSignOut}
            onUpdateUser={handleUpdateUser}
          />
        )}
      </SafeAreaView>
    </View>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  rootWrapper: {
    flex: 1,
    ...Platform.select({
      web: {
        height: '100vh',
        width: '100vw',
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
      },
    }),
  },
  safeContainer: {
    ...Platform.select({
      web: {
        width: 390,
        height: 800,
        borderRadius: 36,
        borderWidth: 6,
        borderColor: '#2B3342',
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 16 },
        shadowOpacity: 0.5,
        shadowRadius: 24,
        elevation: 12,
        overflow: 'hidden',
      },
      default: {
        flex: 1,
        width: '100%',
        height: '100%',
      },
    }),
  },
  mobileSafeContainer: {
    width: '100%',
    height: '100%',
    borderRadius: 0,
    borderWidth: 0,
    shadowOpacity: 0,
    elevation: 0,
  },
});
