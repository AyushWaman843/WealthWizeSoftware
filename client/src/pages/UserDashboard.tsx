import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';

export default function UserDashboard() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [planId, setPlanId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.role === 'admin') {
      navigate('/admin');
      return;
    }

    fetchPlan();
  }, [user, navigate]);

  async function fetchPlan() {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('financial_plans')
        .select('id')
        .eq('user_id', user.id)
        .single();

      if (error) {
        if (error.code !== 'PGRST116') {
          console.error('Error fetching plan:', error);
        }
      } else {
        setPlanId(data.id);
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <nav className="bg-card border-b border-gray-200 px-6 py-4">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-serif font-bold text-primary">WealthWize</h1>
          <div className="flex items-center gap-4">
            <span className="text-sm text-textMuted">{user?.email}</span>
            <button
              onClick={signOut}
              className="text-sm text-danger hover:underline"
            >
              Sign Out
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-6 py-16">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-serif font-bold text-textPrimary mb-2">
            Welcome, {user?.full_name || user?.email}
          </h2>
          <p className="text-textMuted">Your Financial Planning Dashboard</p>
        </div>

        {planId ? (
          <div className="bg-card p-8 rounded-lg shadow-lg text-center">
            <svg
              className="w-16 h-16 text-success mx-auto mb-4"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
            </svg>
            <h3 className="text-xl font-semibold mb-2">Your Financial Plan is Ready</h3>
            <p className="text-textMuted mb-6">
              Open your plan to view and track your financial goals.
            </p>
            <button
              onClick={() => navigate(`/plan/${planId}`)}
              className="bg-primary text-white px-6 py-3 rounded-lg hover:bg-opacity-90 transition-colors font-medium"
            >
              Open My Plan
            </button>
          </div>
        ) : (
          <div className="bg-card p-8 rounded-lg shadow-lg text-center">
            <svg
              className="w-16 h-16 text-textMuted mx-auto mb-4"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
            </svg>
            <h3 className="text-xl font-semibold mb-2">No Plan Yet</h3>
            <p className="text-textMuted">
              Your advisor hasn't set up your financial plan yet. Please contact them to get started.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
