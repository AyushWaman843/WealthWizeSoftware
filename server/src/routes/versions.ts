import express, { Request, Response } from 'express';
import { authMiddleware } from '../middleware/auth.js';
import { AuthRequest } from '../types/index.js';
import { supabase } from '../lib/supabase.js';

const router = express.Router();

router.get('/:planId/versions', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const { planId } = req.params;
    const authReq = req as AuthRequest;

    const { data: plan, error: planError } = await supabase
      .from('financial_plans')
      .select('user_id')
      .eq('id', planId)
      .single();

    if (planError || !plan) {
      res.status(404).json({ error: 'Plan not found' });
      return;
    }

    if (authReq.user!.role !== 'admin' && plan.user_id !== authReq.user!.id) {
      res.status(403).json({ error: 'Access denied' });
      return;
    }

    const { data: versions, error: versionsError } = await supabase
      .from('plan_versions')
      .select(`
        id,
        plan_id,
        committed_by,
        commit_message,
        created_at,
        profiles:committed_by (
          email,
          full_name
        )
      `)
      .eq('plan_id', planId)
      .order('created_at', { ascending: false });

    if (versionsError) throw versionsError;

    res.json({ versions });
  } catch (error: any) {
    console.error('Error fetching versions:', error);
    res.status(500).json({ error: error.message });
  }
});

router.post('/:planId/versions', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const { planId } = req.params;
    const { commitMessage, snapshot } = req.body;
    const authReq = req as AuthRequest;

    if (!commitMessage || !snapshot) {
      res.status(400).json({ error: 'commitMessage and snapshot are required' });
      return;
    }

    const { data: plan, error: planError } = await supabase
      .from('financial_plans')
      .select('user_id')
      .eq('id', planId)
      .single();

    if (planError || !plan) {
      res.status(404).json({ error: 'Plan not found' });
      return;
    }

    if (authReq.user!.role !== 'admin' && plan.user_id !== authReq.user!.id) {
      res.status(403).json({ error: 'Access denied' });
      return;
    }

    const { data: version, error: versionError } = await supabase
      .from('plan_versions')
      .insert({
        plan_id: planId,
        committed_by: authReq.user!.id,
        commit_message: commitMessage,
        snapshot,
      })
      .select()
      .single();

    if (versionError) throw versionError;

    res.status(201).json({ version });
  } catch (error: any) {
    console.error('Error creating version:', error);
    res.status(500).json({ error: error.message });
  }
});

router.get('/:planId/versions/:versionId', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const { planId, versionId } = req.params;
    const authReq = req as AuthRequest;

    const { data: plan, error: planError } = await supabase
      .from('financial_plans')
      .select('user_id')
      .eq('id', planId)
      .single();

    if (planError || !plan) {
      res.status(404).json({ error: 'Plan not found' });
      return;
    }

    if (authReq.user!.role !== 'admin' && plan.user_id !== authReq.user!.id) {
      res.status(403).json({ error: 'Access denied' });
      return;
    }

    const { data: version, error: versionError } = await supabase
      .from('plan_versions')
      .select(`
        id,
        plan_id,
        committed_by,
        commit_message,
        snapshot,
        created_at,
        profiles:committed_by (
          email,
          full_name
        )
      `)
      .eq('id', versionId)
      .eq('plan_id', planId)
      .single();

    if (versionError || !version) {
      res.status(404).json({ error: 'Version not found' });
      return;
    }

    res.json({ version });
  } catch (error: any) {
    console.error('Error fetching version:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
