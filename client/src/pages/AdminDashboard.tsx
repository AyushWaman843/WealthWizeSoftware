import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

interface UserWithPlan {
  id: string;
  email: string;
  full_name: string | null;
  role: string;
  plan: { id: string; updated_at: string } | null;
}

export default function AdminDashboard() {
  const { user, signOut, getAuthToken } = useAuth();
  const navigate = useNavigate();
  const [users, setUsers] = useState<UserWithPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedUserEmail, setSelectedUserEmail] = useState('');
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (user?.role !== 'admin') {
      navigate('/dashboard');
      return;
    }
    fetchUsers();
  }, [user, navigate]);

  async function fetchUsers() {
    try {
      const token = await getAuthToken();
      const response = await fetch(`${API_URL}/api/users`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) throw new Error('Failed to fetch users');

      const data = await response.json();
      setUsers(data.users);
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  }

  async function createPlan() {
    if (!selectedUserEmail) return;

    const targetUser = users.find(u => u.email === selectedUserEmail);
    if (!targetUser) return;

    setCreating(true);
    try {
      const token = await getAuthToken();
      const response = await fetch(`${API_URL}/api/plans`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userId: targetUser.id }),
      });

      if (!response.ok) throw new Error('Failed to create plan');

      const data = await response.json();
      navigate(`/plan/${data.plan.id}`);
    } catch (error: any) {
      alert(error.message);
    } finally {
      setCreating(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  const usersWithoutPlans = users.filter(u => !u.plan && u.role !== 'admin');

  return (
    <div className="min-h-screen bg-background">
      <nav className="bg-card border-b border-gray-200 px-6 py-4">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-serif font-bold text-primary">WealthWize Admin</h1>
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

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold">All Users & Plans</h2>
          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-primary text-white px-4 py-2 rounded-lg hover:bg-opacity-90 transition-colors"
          >
            + Create Plan
          </button>
        </div>

        <div className="grid gap-4">
          {users.map(user => (
            <div key={user.id} className="bg-card p-6 rounded-lg shadow-sm border border-gray-200">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-semibold text-lg">{user.full_name || user.email}</h3>
                  <p className="text-sm text-textMuted">{user.email}</p>
                  <span className="inline-block mt-2 px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded">
                    {user.role}
                  </span>
                </div>
                <div className="text-right">
                  {user.plan ? (
                    <>
                      <p className="text-sm text-textMuted mb-2">
                        Last updated: {new Date(user.plan.updated_at).toLocaleDateString()}
                      </p>
                      <button
                        onClick={() => navigate(`/plan/${user.plan!.id}`)}
                        className="bg-accent text-white px-4 py-2 rounded-lg hover:bg-opacity-90 transition-colors"
                      >
                        Open Plan
                      </button>
                    </>
                  ) : user.role !== 'admin' ? (
                    <span className="text-sm text-textMuted">No plan yet</span>
                  ) : null}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-card p-6 rounded-lg shadow-xl max-w-md w-full">
            <h3 className="text-xl font-semibold mb-4">Create Plan for User</h3>
            <select
              value={selectedUserEmail}
              onChange={(e) => setSelectedUserEmail(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 mb-4"
            >
              <option value="">Select a user...</option>
              {usersWithoutPlans.map(u => (
                <option key={u.id} value={u.email}>
                  {u.full_name || u.email} ({u.email})
                </option>
              ))}
            </select>
            <div className="flex gap-2">
              <button
                onClick={() => setShowCreateModal(false)}
                className="flex-1 border border-gray-300 px-4 py-2 rounded-lg hover:bg-gray-50"
                disabled={creating}
              >
                Cancel
              </button>
              <button
                onClick={createPlan}
                disabled={!selectedUserEmail || creating}
                className="flex-1 bg-primary text-white px-4 py-2 rounded-lg hover:bg-opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {creating ? 'Creating...' : 'Create Plan'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
