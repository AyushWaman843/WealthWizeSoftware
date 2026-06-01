import express, { Request, Response } from 'express';
import { authMiddleware, adminOnly } from '../middleware/auth.js';
import { AuthRequest, SheetData } from '../types/index.js';
import { supabase } from '../lib/supabase.js';

const router = express.Router();

const emptySheetData: SheetData = {
  investorInformation: {},
  netWorth: {},
  annualCashFlow: {},
  goals: {},
  planningForGoals: {},
  currentMFsPortfolio: {},
};

router.post('/', authMiddleware, adminOnly, async (req: Request, res: Response): Promise<void> => {
  try {
    const { userId } = req.body;
    const authReq = req as AuthRequest;

    if (!userId) {
      res.status(400).json({ error: 'userId is required' });
      return;
    }

    const { data: targetUser, error: userError } = await supabase
      .from('profiles')
      .select('id, email')
      .eq('id', userId)
      .single();

    if (userError || !targetUser) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    const { data: existingPlan } = await supabase
      .from('financial_plans')
      .select('id')
      .eq('user_id', userId)
      .single();

    if (existingPlan) {
      res.status(400).json({ error: 'Plan already exists for this user' });
      return;
    }

    const { data: plan, error: planError } = await supabase
      .from('financial_plans')
      .insert({
        user_id: userId,
        created_by: authReq.user!.id,
      })
      .select()
      .single();

    if (planError) throw planError;

    const { error: draftError } = await supabase
      .from('plan_drafts')
      .insert({
        plan_id: plan.id,
        data: emptySheetData,
        last_saved_by: authReq.user!.id,
      });

    if (draftError) throw draftError;

    res.status(201).json({ plan });
  } catch (error: any) {
    console.error('Error creating plan:', error);
    res.status(500).json({ error: error.message });
  }
});

router.get('/:planId', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const { planId } = req.params;
    const authReq = req as AuthRequest;

    const { data: plan, error: planError } = await supabase
      .from('financial_plans')
      .select('*')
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

    const { data: draft, error: draftError } = await supabase
      .from('plan_drafts')
      .select('*')
      .eq('plan_id', planId)
      .single();

    if (draftError && draftError.code !== 'PGRST116') {
      throw draftError;
    }

    const { data: userProfile } = await supabase
      .from('profiles')
      .select('email, full_name')
      .eq('id', plan.user_id)
      .single();

    res.json({
      plan,
      draft: draft || { data: emptySheetData },
      user: userProfile,
    });
  } catch (error: any) {
    console.error('Error fetching plan:', error);
    res.status(500).json({ error: error.message });
  }
});

router.put('/:planId/draft', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const { planId } = req.params;
    const { data } = req.body;
    const authReq = req as AuthRequest;

    if (!data) {
      res.status(400).json({ error: 'data is required' });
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

    // First try to update existing draft
    const { data: existingDraft } = await supabase
      .from('plan_drafts')
      .select('id')
      .eq('plan_id', planId)
      .single();

    let draft;
    let draftError;

    if (existingDraft) {
      // Update existing draft
      const result = await supabase
        .from('plan_drafts')
        .update({
          data,
          last_saved_by: authReq.user!.id,
          updated_at: new Date().toISOString(),
        })
        .eq('plan_id', planId)
        .select()
        .single();
      
      draft = result.data;
      draftError = result.error;
    } else {
      // Insert new draft
      const result = await supabase
        .from('plan_drafts')
        .insert({
          plan_id: planId,
          data,
          last_saved_by: authReq.user!.id,
        })
        .select()
        .single();
      
      draft = result.data;
      draftError = result.error;
    }

    if (draftError) throw draftError;

    await supabase
      .from('financial_plans')
      .update({ updated_at: new Date().toISOString() })
      .eq('id', planId);

    res.json({ draft });
  } catch (error: any) {
    console.error('Error saving draft:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
