import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Platform,
  ScrollView,
  useWindowDimensions,
} from 'react-native';
import Svg, { Path, Rect, Polyline, Circle } from 'react-native-svg';
import { useTheme } from '../../lib/theme';
import PieChart from '../components/PieChart';
import { ProfileScreen } from './PlaceholderScreens';
import DashboardDataScreen from './DashboardDataScreen';
import TransactionsScreen from './TransactionsScreen';

// ─── Minimalist SVG Tab Icons ──────────────────────────────────────────────────
function TabIcon({ name, color }) {
  switch (name) {
    case 'home':
      return (
        <Svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <Path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
          <Polyline points="9 22 9 12 15 12 15 22" />
        </Svg>
      );
    case 'dashboard':
      return (
        <Svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <Rect x="3" y="3" width="7" height="9" rx="1" />
          <Rect x="14" y="3" width="7" height="5" rx="1" />
          <Rect x="14" y="12" width="7" height="9" rx="1" />
          <Rect x="3" y="16" width="7" height="5" rx="1" />
        </Svg>
      );
    case 'transaction':
      return (
        <Svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <Polyline points="17 1 21 5 17 9" />
          <Path d="M3 11V9a4 4 0 0 1 4-4h14" />
          <Polyline points="7 23 3 19 7 15" />
          <Path d="M21 13v2a4 4 0 0 1-4 4H3" />
        </Svg>
      );
    case 'profile':
      return (
        <Svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <Path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
          <Circle cx="12" cy="7" r="4" />
        </Svg>
      );
    default:
      return null;
  }
}

export default function DashboardScreen({ user, onSignOut, onUpdateUser }) {
  const { COLORS } = useTheme();
  const [activeTab, setActiveTab] = useState('home');
  const userName = user?.firstName || 'User';

  const { width } = useWindowDimensions();
  const isMobileView = width < 600;

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardDataScreen user={user} />;
      case 'transaction':
        return <TransactionsScreen user={user} />;
      case 'profile':
        return (
          <ProfileScreen
            user={user}
            onSignOut={onSignOut}
            onUpdateUser={onUpdateUser}
          />
        );
      case 'home':
      default:
        return (
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
            <View style={styles.welcomeHeader}>
              <Text style={[styles.welcomeText, { color: COLORS.text.primary }]}>
                Welcome, {userName} 👋
              </Text>
              <Text style={[styles.congratsText, { color: COLORS.text.secondary }]}>
                Congrats! You have more money today.
              </Text>
            </View>
            <PieChart user={user} />
          </ScrollView>
        );
    }
  };

  return (
    <View style={[styles.card, { backgroundColor: COLORS.background.primary }]}>
      {/* Status Bar Mock — Only displayed on desktop browsers */}
      {Platform.OS === 'web' && !isMobileView && (
        <View style={[styles.statusBarMock, { backgroundColor: COLORS.background.primary }]}>
          <Text style={[styles.statusBarTime, { color: COLORS.text.secondary }]}>9:41</Text>
          <Text style={[styles.statusBarIcons, { color: COLORS.text.secondary }]}>📶 🛜 🔋</Text>
        </View>
      )}

      {/* Header Bar */}
      <View style={[styles.headerBar, { backgroundColor: COLORS.background.primary }]}>
        <Text style={[styles.logoText, { color: COLORS.brand.primary }]}>PLERVIVE</Text>
      </View>

      {/* Body Content */}
      <View style={styles.bodyContent}>
        {renderContent()}
      </View>

      {/* Footer Navigation Bar — Minimalist custom SVG icons */}
      <View style={[styles.footerBar, { backgroundColor: COLORS.background.primary }]}>
        {['home', 'dashboard', 'transaction', 'profile'].map((tab) => {
          const active = activeTab === tab;
          const color = active ? COLORS.brand.primary : COLORS.text.secondary;
          return (
            <TouchableOpacity
              key={tab}
              onPress={() => setActiveTab(tab)}
              activeOpacity={0.75}
              style={styles.footerTab}
            >
              <TabIcon name={tab} color={color} />
              {active && <View style={[styles.activeIndicator, { backgroundColor: COLORS.brand.primary }]} />}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    width: '100%',
    height: '100%',
    position: 'relative',
    overflow: 'hidden',
  },
  statusBarMock: {
    height: 24,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 4,
  },
  statusBarTime: {
    fontSize: 12,
    fontWeight: '700',
  },
  statusBarIcons: {
    fontSize: 11,
    letterSpacing: 2,
  },
  headerBar: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'center',
    height: 48,
    paddingHorizontal: 20,
  },
  logoText: {
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: 2,
  },
  bodyContent: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  scrollContent: {
    paddingBottom: 24,
  },
  welcomeHeader: {
    marginBottom: 8,
    marginTop: 8,
  },
  welcomeText: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  congratsText: {
    fontSize: 13,
    marginTop: 4,
    fontWeight: '500',
  },
  footerBar: {
    flexDirection: 'row',
    height: 56,
    width: '100%',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingBottom: Platform.OS === 'ios' ? 12 : 0,
  },
  footerTab: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    flex: 1,
  },
  activeIndicator: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 6,
  },
});
