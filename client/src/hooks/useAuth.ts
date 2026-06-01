import { useState, useEffect, useRef } from 'react';
import { supabase } from '../lib/supabase';
import type { User } from '../types';

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const isCheckingRef = useRef(false);

  useEffect(() => {
    // Only check once on mount
    if (!isCheckingRef.current) {
      isCheckingRef.current = true;
      checkUser();
    }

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
    try {
      console.log('🔍 Checking user session...');
      
      const { data: { session } } = await supabase.auth.getSession();
      
      console.log('📋 Session:', session ? 'Found' : 'None');

      if (!session) {
        setUser(null);
        setLoading(false);
        return;
      }

      console.log('👤 Fetching profile for user:', session.user.id);
      const { data: profile, error } = await supabase
        .from('profiles')
        .select('id, email, full_name, role')
        .eq('id', session.user.id)
        .single();

      console.log('📊 Profile data:', profile);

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
      console.error('❌ Error fetching user:', error);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }

  async function signInWithGoogle() {
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (error) {
        console.error('Error signing in:', error);
        alert('Sign in failed: ' + error.message);
      }
    } catch (error) {
      console.error('Error signing in:', error);
    }
  }

  async function signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    setUser(null);
  }

  function getAuthToken() {
    return supabase.auth.getSession().then(({ data: { session } }) => session?.access_token);
  }

  return {
    user,
    loading,
    signInWithGoogle,
    signOut,
    getAuthToken,
  };
}
