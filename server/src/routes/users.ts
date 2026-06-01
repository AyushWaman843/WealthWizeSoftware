import express, { Request, Response } from 'express';
import { authMiddleware, adminOnly } from '../middleware/auth.js';
import { AuthRequest } from '../types/index.js';
import { supabase } from '../lib/supabase.js';

const router = express.Router();

router.get('/', authMiddleware, adminOnly, async (req: Request, res: Response): Promise<void> => {
  try {
    const { data: users, error } = await supabase
      .from('profiles')
      .select(`
        id,
        email,
        full_name,
        role,
        created_at
      `)
      .order('created_at', { ascending: false });

    if (error) throw error;

    const userIds = users?.map(u => u.id) || [];

    const { data: plans, error: plansError } = await supabase
      .from('financial_plans')
      .select('id, user_id, updated_at')
      .in('user_id', userIds);

    if (plansError) throw plansError;

    const usersWithPlans = users?.map(user => ({
      ...user,
      plan: plans?.find(p => p.user_id === user.id) || null,
    }));

    res.json({ users: usersWithPlans });
  } catch (error: any) {
    console.error('Error fetching users:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
