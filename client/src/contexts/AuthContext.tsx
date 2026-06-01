import { createContext, useContext, useState, useEffect, useRef, ReactNode } from 'react';
import { supabase } from '../lib/supabase';
import type { User } from '../types';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  getAuthToken: () => Promise<string | undefined>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const initialized = useRef(false);
  const isCheckingRef = useRef(false);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;

    checkUser();

    const { data: authListener } = supabase.auth.onAuthStateChange(async (event) => {
      console.log('🔔 Auth event:', event);
      if (event === 'SIGNED_IN') {
        await checkUser();
      } else if (event === 'SIGNED_OUT') {
        setUser(null);
        setLoading(false);
      }
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  async function checkUser() {
    if (isCheckingRef.current) {
      console.log('⏳ Auth check already in progress, skipping duplicate call');
      return;
    }

    try {
      isCheckingRef.current = true;
      console.log('🔍 Checking user session...');
      
      const { data: { session } } = await supabase.auth.getSession();
      
      console.log('📋 Session:', session ? 'Found' : 'None');

      if (!session) {
        setUser(null);
        setLoading(false);
        return;
      }

      console.log('👤 Fetching profile...');
      const { data: profile, error } = await supabase
        .from('profiles')
        .select('id, email, full_name, role')
        .eq('id', session.user.id)
        .single();

      if (error) {
        console.error('Profile error:', error);
        setUser(null);
      } else {
        setUser({
          id: profile.id,
          email: profile.email,
          full_name: profile.full_name,
          role: profile.role as 'admin' | 'user',
        });
        console.log('✅ User set:', profile.role);
      }
    } catch (error) {
      console.error('❌ Error:', error);
      setUser(null);
    } finally {
      isCheckingRef.current = false;
      setLoading(false);
    }
  }

  async function signInWithGoogle() {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (error) {
      console.error('Sign in error:', error);
      alert('Sign in failed: ' + error.message);
    }
  }

  async function signOut() {
    await supabase.auth.signOut();
    setUser(null);
  }

  async function getAuthToken() {
    const { data: { session } } = await supabase.auth.getSession();
    return session?.access_token;
  }

  return (
    <AuthContext.Provider value={{ user, loading, signInWithGoogle, signOut, getAuthToken }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
