import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ─── Dark palette (current design) ────────────────────────────────────────────
const DARK = {
  financial: {
    income: '#22C55E',
    incomeHover: '#16A34A',
    incomeLight: '#DCFCE7',
    expense: '#EF4444',
    expenseHover: '#DC2626',
    expenseLight: '#FEE2E2',
    investment: '#EAB308',
    investmentHover: '#CA8A04',
    investmentLight: '#FEF9C3',
  },
  brand: {
    primary: '#3B82F6',
    primaryHover: '#2563EB',
    primaryLight: '#DBEAFE',
  },
  background: {
    primary: '#0F1117',
    secondary: '#161A22',
    card: '#1B202B',
    elevatedCard: '#222837',
    modal: '#252D3D',
    sidebar: '#121722',
  },
  surface: {
    border: '#2B3342',
    divider: '#313A4A',
    input: '#1A2230',
    inputBorder: '#344054',
    hover: '#2A3445',
    selected: '#243B63',
  },
  text: {
    primary: '#F8FAFC',
    secondary: '#AAB4C3',
    muted: '#6B7280',
    disabled: '#4B5563',
    inverse: '#0F1117',
  },
  status: {
    success: '#22C55E',
    warning: '#F59E0B',
    error: '#EF4444',
    info: '#3B82F6',
  },
  category: {
    food: '#F97316',
    transport: '#06B6D4',
    shopping: '#EC4899',
    entertainment: '#A855F7',
    bills: '#6366F1',
    health: '#10B981',
    education: '#14B8A6',
    travel: '#FB923C',
    investment: '#EAB308',
    other: '#94A3B8',
  },
  chart: {
    income: '#22C55E',
    expense: '#EF4444',
    investment: '#EAB308',
    additional1: '#3B82F6',
    additional2: '#A855F7',
    additional3: '#06B6D4',
    additional4: '#F97316',
    additional5: '#EC4899',
    additional6: '#14B8A6',
  },
};

// ─── Light palette — Groww-inspired ───────────────────────────────────────────
const LIGHT = {
  financial: {
    income: '#00B386',
    incomeHover: '#009E78',
    incomeLight: '#E6F9F5',
    expense: '#E74C3C',
    expenseHover: '#C0392B',
    expenseLight: '#FDECEA',
    investment: '#F39C12',
    investmentHover: '#D4860A',
    investmentLight: '#FEF3D7',
  },
  brand: {
    primary: '#00B386',
    primaryHover: '#009E78',
    primaryLight: '#E6F9F5',
  },
  background: {
    primary: '#F5F5F5',
    secondary: '#EBEBEB',
    card: '#FFFFFF',
    elevatedCard: '#FAFAFA',
    modal: '#FFFFFF',
    sidebar: '#F0F0F0',
  },
  surface: {
    border: '#E0E0E0',
    divider: '#EEEEEE',
    input: '#FFFFFF',
    inputBorder: '#BDBDBD',
    hover: '#F0FBF8',
    selected: '#E6F9F5',
  },
  text: {
    primary: '#1A1A1A',
    secondary: '#6B6B6B',
    muted: '#9E9E9E',
    disabled: '#BDBDBD',
    inverse: '#FFFFFF',
  },
  status: {
    success: '#00B386',
    warning: '#F39C12',
    error: '#E74C3C',
    info: '#2196F3',
  },
  category: {
    food: '#FF7043',
    transport: '#0288D1',
    shopping: '#E91E63',
    entertainment: '#7B1FA2',
    bills: '#3949AB',
    health: '#00897B',
    education: '#00ACC1',
    travel: '#FF7043',
    investment: '#F39C12',
    other: '#757575',
  },
  chart: {
    income: '#00B386',
    expense: '#E74C3C',
    investment: '#F39C12',
    additional1: '#2196F3',
    additional2: '#7B1FA2',
    additional3: '#0288D1',
    additional4: '#FF7043',
    additional5: '#E91E63',
    additional6: '#00ACC1',
  },
};

// ─── Context ──────────────────────────────────────────────────────────────────
const ThemeContext = createContext({
  isDark: true,
  toggleTheme: () => {},
  setTheme: () => {},
  COLORS: DARK,
});

export function ThemeProvider({ children }) {
  const [isDark, setIsDark] = useState(true);
  const [loading, setLoading] = useState(true);

  // Restore saved theme preference from storage on mount (fallback)
  useEffect(() => {
    async function loadTheme() {
      try {
        const saved = await AsyncStorage.getItem('user_theme');
        if (saved !== null) {
          setIsDark(saved === 'dark');
        }
      } catch (e) {
        console.warn('Failed to load theme preference:', e);
      } finally {
        setLoading(false);
      }
    }
    loadTheme();
  }, []);

  const toggleTheme = async () => {
    try {
      const nextTheme = !isDark;
      setIsDark(nextTheme);
      await AsyncStorage.setItem('user_theme', nextTheme ? 'dark' : 'light');
    } catch (e) {
      console.warn('Failed to save theme preference:', e);
    }
  };

  const setTheme = async (themeName) => {
    const value = themeName === 'dark';
    setIsDark(value);
    try {
      await AsyncStorage.setItem('user_theme', themeName);
    } catch (e) {
      console.warn('Failed to save theme preference:', e);
    }
  };

  if (loading) {
    return null;
  }

  return (
    <ThemeContext.Provider value={{ isDark, toggleTheme, setTheme, COLORS: isDark ? DARK : LIGHT }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}

// Static dark export for backwards compatibility
export { DARK as COLORS };
