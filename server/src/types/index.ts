import { Request } from 'express';

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  role: 'admin' | 'user';
  created_at: string;
}

export interface FinancialPlan {
  id: string;
  user_id: string;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface PlanVersion {
  id: string;
  plan_id: string;
  committed_by: string;
  commit_message: string;
  snapshot: SheetData;
  created_at: string;
}

export interface PlanDraft {
  id: string;
  plan_id: string;
  data: SheetData;
  last_saved_by: string | null;
  updated_at: string;
}

export type SheetData = {
  investorInformation: Record<string, any>;
  netWorth: Record<string, any>;
  annualCashFlow: Record<string, any>;
  goals: Record<string, any>;
  planningForGoals: Record<string, any>;
  currentMFsPortfolio: Record<string, any>;
};

export interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: 'admin' | 'user';
  };
}
