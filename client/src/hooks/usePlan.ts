import { useState, useEffect, useCallback } from 'react';
import type { FinancialPlan, PlanDraft, PlanVersion, SheetData } from '../types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export function usePlan(planId: string | undefined, getAuthToken: () => Promise<string | undefined>) {
  const [plan, setPlan] = useState<FinancialPlan | null>(null);
  const [draft, setDraft] = useState<PlanDraft | null>(null);
  const [versions, setVersions] = useState<PlanVersion[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [user, setUser] = useState<{ email: string; full_name: string | null } | null>(null);

  const fetchPlan = useCallback(async () => {
    if (!planId) {
      setLoading(false);
      return;
    }

    try {
      const token = await getAuthToken();
      if (!token) throw new Error('Not authenticated');

      const response = await fetch(`${API_URL}/api/plans/${planId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) throw new Error('Failed to fetch plan');

      const data = await response.json();
      setPlan(data.plan);
      setDraft(data.draft);
      setUser(data.user);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [planId, getAuthToken]);

  const fetchVersions = useCallback(async () => {
    if (!planId) return;

    try {
      const token = await getAuthToken();
      if (!token) throw new Error('Not authenticated');

      const response = await fetch(`${API_URL}/api/plans/${planId}/versions`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) throw new Error('Failed to fetch versions');

      const data = await response.json();
      setVersions(data.versions);
    } catch (err: any) {
      console.error('Error fetching versions:', err);
    }
  }, [planId, getAuthToken]);

  useEffect(() => {
    fetchPlan();
    fetchVersions();
  }, [fetchPlan, fetchVersions]);

  const saveDraft = useCallback(async (data: SheetData) => {
    if (!planId) return;

    setSaving(true);
    try {
      const token = await getAuthToken();
      if (!token) throw new Error('Not authenticated');

      const response = await fetch(`${API_URL}/api/plans/${planId}/draft`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ data }),
      });

      if (!response.ok) throw new Error('Failed to save draft');

      const result = await response.json();
      setDraft(result.draft);
    } catch (err: any) {
      console.error('Error saving draft:', err);
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }, [planId, getAuthToken]);

  const createCommit = useCallback(async (commitMessage: string, snapshot: SheetData) => {
    if (!planId) return;

    try {
      const token = await getAuthToken();
      if (!token) throw new Error('Not authenticated');

      const response = await fetch(`${API_URL}/api/plans/${planId}/versions`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ commitMessage, snapshot }),
      });

      if (!response.ok) throw new Error('Failed to create commit');

      await fetchVersions();
    } catch (err: any) {
      console.error('Error creating commit:', err);
      throw err;
    }
  }, [planId, getAuthToken, fetchVersions]);

  const getVersion = useCallback(async (versionId: string): Promise<PlanVersion | null> => {
    if (!planId) return null;

    try {
      const token = await getAuthToken();
      if (!token) throw new Error('Not authenticated');

      const response = await fetch(`${API_URL}/api/plans/${planId}/versions/${versionId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) throw new Error('Failed to fetch version');

      const data = await response.json();
      return data.version;
    } catch (err: any) {
      console.error('Error fetching version:', err);
      return null;
    }
  }, [planId, getAuthToken]);

  return {
    plan,
    draft,
    versions,
    user,
    loading,
    saving,
    error,
    saveDraft,
    createCommit,
    getVersion,
    refetch: fetchPlan,
  };
}
