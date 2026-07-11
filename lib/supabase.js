import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

// Fallback to placeholder strings to prevent createClient from throwing on initialization
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://placeholder-project-url.supabase.co';
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-anon-key';

// Helper check to log warning if credentials are still placeholder
if (
  !process.env.EXPO_PUBLIC_SUPABASE_URL ||
  !process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ||
  supabaseUrl.includes('your-supabase-project') ||
  supabaseAnonKey.includes('your-supabase-anon-key-here') ||
  supabaseUrl.includes('placeholder')
) {
  console.warn(
    '⚠️ Supabase credentials are not configured! Please update your .env file with your Supabase URL and Anon Key.'
  );
}

let supabaseInstance;
try {
  supabaseInstance = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      storage: AsyncStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false, // Required for React Native to avoid browser globals error
    },
  });
} catch (error) {
  console.error('Failed to initialize Supabase client:', error);
  
  // Safe mock instance to prevent crashing on import
  supabaseInstance = {
    auth: {
      getSession: async () => ({ data: { session: null }, error: null }),
      onAuthStateChange: () => ({
        data: {
          subscription: {
            unsubscribe: () => {}
          }
        }
      }),
      signUp: async () => { throw new Error('Supabase client not initialized'); },
      signInWithPassword: async () => { throw new Error('Supabase client not initialized'); },
      signInWithOAuth: async () => { throw new Error('Supabase client not initialized'); },
      signOut: async () => { throw new Error('Supabase client not initialized'); },
    }
  };
}

export const supabase = supabaseInstance;
