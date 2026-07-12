import React, { useState } from 'react';
import { StyleSheet, SafeAreaView, StatusBar, Platform, View } from 'react-native';
import { COLORS } from './lib/colors';
import AuthScreen from './src/screens/AuthScreen';
import DashboardScreen from './src/screens/DashboardScreen';
import { getProfile } from './src/lib/api';

export default function App() {
  const [screen, setScreen] = useState('AUTH'); // 'AUTH' or 'DASHBOARD'
  const [user, setUser] = useState(null); // { firstName, email, avatar_url }

  const handleAuthSuccess = async (userData) => {
    setUser(userData);
    setScreen('DASHBOARD');

    try {
      const response = await getProfile(userData);
      const profile = response.user;
      if (profile) {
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

  const handleSignOut = () => {
    setUser(null);
    setScreen('AUTH');
  };

  const handleUpdateUser = (updates) => {
    setUser((currentUser) => ({
      ...(currentUser || {}),
      ...updates,
    }));
  };

  return (
    <View style={styles.rootWrapper}>
      <SafeAreaView style={styles.safeContainer}>
        <StatusBar barStyle="light-content" />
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

const styles = StyleSheet.create({
  rootWrapper: {
    flex: 1,
    backgroundColor: '#090A0F', // Sleek dark browser canvas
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
    backgroundColor: COLORS.background.primary,
    ...Platform.select({
      web: {
        width: 390, // Proportional mobile device width
        height: 800, // Fixed physical mobile height to prevent cuts
        borderRadius: 36,
        borderWidth: 6, // Bezel framing to resemble an iPhone
        borderColor: COLORS.surface.border,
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
});
