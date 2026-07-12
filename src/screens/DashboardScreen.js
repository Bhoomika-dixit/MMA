import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Platform,
  Image,
} from 'react-native';
import { COLORS } from '../../lib/colors';
import PieChart from '../components/PieChart';
import { ProfileScreen } from './PlaceholderScreens';
import DashboardDataScreen from './DashboardDataScreen';
import TransactionsScreen from './TransactionsScreen';

export default function DashboardScreen({ user, onSignOut, onUpdateUser }) {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [menuOpen, setMenuOpen] = useState(false);

  const userName = user?.firstName || 'User';

  // Helper to handle switching tabs and closing the menu
  const handleTabSelect = (tab) => {
    setActiveTab(tab);
    setMenuOpen(false);
  };

  // Render the selected view content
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
          <View style={styles.dashboardView}>
            <Text style={styles.welcomeText}>Welcome, {userName},</Text>
            <Text style={styles.congratsText}>congrats you have more money</Text>
            
            {/* Custom Pie Chart */}
            <PieChart />
          </View>
        );
    }
  };

  return (
    <View style={styles.card}>
      {/* Mock Status Bar to push header down past the curved corners on Web */}
      {Platform.OS === 'web' && (
        <View style={styles.statusBarMock}>
          <Text style={styles.statusBarTime}>9:41</Text>
          <Text style={styles.statusBarIcons}>📶 🛜 🔋</Text>
        </View>
      )}

      {/* Header Bar - Fixed statically below the status bar */}
      <View style={styles.headerBar}>
        <TouchableOpacity 
          onPress={() => setActiveTab('profile')}
          activeOpacity={0.7}
          style={styles.avatarCircle}
        >
          {user?.avatar_url ? (
            <Image source={{ uri: user.avatar_url }} style={styles.headerAvatarImage} />
          ) : (
            <Text style={styles.avatarText}>
              {userName.charAt(0).toUpperCase()}
            </Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setMenuOpen(!menuOpen)}
          activeOpacity={0.7}
          style={styles.hamburgerButton}
        >
          <Text style={styles.hamburgerText}>☰</Text>
        </TouchableOpacity>
      </View>

      {/* Dynamic Main Body Content */}
      <View style={styles.bodyContent}>
        {renderContent()}
      </View>

      {/* Sliding Overlay Navigation Drawer Menu */}
      {menuOpen && (
        <View style={styles.drawerOverlay}>
          {/* Tap outside to close helper */}
          <TouchableOpacity 
            style={styles.overlayTapClose} 
            onPress={() => setMenuOpen(false)} 
            activeOpacity={1}
          />
          
          <View style={styles.drawerMenu}>
            <TouchableOpacity 
              style={styles.closeDrawerButton}
              onPress={() => setMenuOpen(false)}
            >
              <Text style={styles.closeDrawerText}>✕</Text>
            </TouchableOpacity>

            <View style={styles.menuLinks}>
              <TouchableOpacity 
                onPress={() => handleTabSelect('home')}
                style={[styles.menuItem, activeTab === 'home' && styles.activeMenuItem]}
              >
                <Text style={[styles.menuItemText, activeTab === 'home' && styles.activeMenuItemText]}>
                  home
                </Text>
              </TouchableOpacity>

              <TouchableOpacity 
                onPress={() => handleTabSelect('dashboard')}
                style={[styles.menuItem, activeTab === 'dashboard' && styles.activeMenuItem]}
              >
                <Text style={[styles.menuItemText, activeTab === 'dashboard' && styles.activeMenuItemText]}>
                  dashboard
                </Text>
              </TouchableOpacity>

              <TouchableOpacity 
                onPress={() => handleTabSelect('transaction')}
                style={[styles.menuItem, activeTab === 'transaction' && styles.activeMenuItem]}
              >
                <Text style={[styles.menuItemText, activeTab === 'transaction' && styles.activeMenuItemText]}>
                  transaction
                </Text>
              </TouchableOpacity>

              <TouchableOpacity 
                onPress={() => handleTabSelect('profile')}
                style={[styles.menuItem, activeTab === 'profile' && styles.activeMenuItem]}
              >
                <Text style={[styles.menuItemText, activeTab === 'profile' && styles.activeMenuItemText]}>
                  profile
                </Text>
              </TouchableOpacity>
            </View>

            {/* Sign out link inside the drawer */}
            <TouchableOpacity 
              onPress={onSignOut}
              style={styles.signOutLink}
            >
              <Text style={styles.signOutLinkText}>Sign Out</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1, // Stretch to occupy the entire device viewport container
    width: '100%',
    height: '100%',
    backgroundColor: COLORS.background.primary,
    position: 'relative',
    overflow: 'hidden',
  },
  
  // Status Bar Mock
  statusBarMock: {
    height: 24,
    backgroundColor: COLORS.background.secondary,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 4,
  },
  statusBarTime: {
    color: COLORS.text.secondary,
    fontSize: 12,
    fontWeight: '700',
  },
  statusBarIcons: {
    color: COLORS.text.secondary,
    fontSize: 11,
    letterSpacing: 2,
  },

  // Header Bar
  headerBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    height: 56,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.surface.divider,
    backgroundColor: COLORS.background.secondary,
  },
  avatarCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.brand.primary,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  headerAvatarImage: {
    width: '100%',
    height: '100%',
  },
  avatarText: {
    color: COLORS.text.primary,
    fontSize: 14,
    fontWeight: 'bold',
  },
  hamburgerButton: {
    padding: 4,
  },
  hamburgerText: {
    color: COLORS.text.primary,
    fontSize: 22,
    fontWeight: 'bold',
  },

  // Main Body
  bodyContent: {
    flex: 1,
    padding: 20,
  },
  dashboardView: {
    flex: 1,
    justifyContent: 'flex-start',
  },
  welcomeText: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.text.primary,
  },
  congratsText: {
    fontSize: 13,
    color: COLORS.text.secondary,
    marginTop: 4,
  },

  // Sliding Drawer Overlay
  drawerOverlay: {
    ...StyleSheet.absoluteFillObject,
    flexDirection: 'row',
    zIndex: 999,
  },
  overlayTapClose: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  drawerMenu: {
    width: 180,
    backgroundColor: COLORS.background.modal,
    borderLeftWidth: 1,
    borderLeftColor: COLORS.surface.border,
    padding: 20,
    justifyContent: 'space-between',
  },
  closeDrawerButton: {
    alignSelf: 'flex-end',
    padding: 4,
  },
  closeDrawerText: {
    color: COLORS.text.secondary,
    fontSize: 16,
    fontWeight: 'bold',
  },
  menuLinks: {
    marginTop: 20,
    flex: 1,
  },
  menuItem: {
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 8,
    marginBottom: 6,
  },
  activeMenuItem: {
    backgroundColor: COLORS.surface.selected,
  },
  menuItemText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text.secondary,
    textTransform: 'lowercase',
  },
  activeMenuItemText: {
    color: COLORS.text.primary,
    fontWeight: '700',
  },
  signOutLink: {
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.surface.divider,
    alignItems: 'center',
  },
  signOutLinkText: {
    color: COLORS.financial.expense,
    fontSize: 14,
    fontWeight: '700',
  },
});
