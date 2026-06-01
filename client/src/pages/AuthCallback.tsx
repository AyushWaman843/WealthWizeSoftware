import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';

export default function AuthCallback() {
  const navigate = useNavigate();

  useEffect(() => {
    const handleCallback = async () => {
      console.log('🔄 Processing auth callback...');
      
      // Small delay to let Supabase process the URL
      await new Promise(resolve => setTimeout(resolve, 100));
      
      const { data: { session }, error } = await supabase.auth.getSession();
      
      if (error) {
        console.error('Session error:', error);
        navigate('/', { replace: true });
        return;
      }

      if (!session) {
        console.log('No session, redirecting to login');
        navigate('/', { replace: true });
        return;
      }

      console.log('✅ Session found for:', session.user.email);

      // Fetch role
      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', session.user.id)
        .single();

      const destination = profile?.role === 'admin' ? '/admin' : '/dashboard';
      console.log('🚀 Redirecting to:', destination);
      navigate(destination, { replace: true });
    };

    handleCallback();
  }, [navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
        <p className="mt-4 text-textMuted">Completing sign in...</p>
      </div>
    </div>
  );
}
