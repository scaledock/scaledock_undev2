// When false, the app behaves as if every agency is on a perpetual Elite/Pro trial
export const BILLING_ENABLED = process.env.BILLING_ENABLED === 'true' || process.env.NEXT_PUBLIC_BILLING_ENABLED === 'true';

export type PlanType = 'trial' | 'starter' | 'growth' | 'pro';

export interface PlanLimits {
  id: PlanType;
  name: string;
  priceINR: number;
  maxClients: number; // -1 means unlimited
  maxTeamMembers: number; // -1 means unlimited
  features: string[];
}

export const PLANS: Record<PlanType, PlanLimits> = {
  trial: {
    id: 'trial',
    name: 'Trial',
    priceINR: 0,
    maxClients: 5,
    maxTeamMembers: 3,
    features: ['14-day full access', 'Up to 5 clients', 'Up to 3 team members'],
  },
  starter: {
    id: 'starter',
    name: 'Starter',
    priceINR: 0, // Prices hidden for now
    maxClients: 5,
    maxTeamMembers: 3,
    features: ['Up to 5 clients', 'Up to 3 team members', 'Basic reports', 'Email support'],
  },
  growth: {
    id: 'growth',
    name: 'Growth',
    priceINR: 0,
    maxClients: 20,
    maxTeamMembers: 10,
    features: ['Up to 20 clients', 'Up to 10 team members', 'Custom branding', 'Priority support', 'AI Insights'],
  },
  pro: {
    id: 'pro',
    name: 'Pro',
    priceINR: 0,
    maxClients: -1,
    maxTeamMembers: -1,
    features: ['Unlimited clients', 'Unlimited team members', 'Dedicated account manager', 'API Access', 'Full Profitability Suite'],
  }
};

/**
 * Validates if the agency can add more of a specific resource based on their plan
 */
export function canAddResource(
  currentPlan: string | null,
  resourceType: 'clients' | 'teamMembers',
  currentCount: number
): boolean {
  if (!BILLING_ENABLED) {
    return true; // Bypass limits if billing is not enabled
  }

  const planId = (currentPlan || 'trial').toLowerCase() as PlanType;
  const limits = PLANS[planId] || PLANS.trial;

  const limit = resourceType === 'clients' ? limits.maxClients : limits.maxTeamMembers;

  if (limit === -1) {
    return true; // Unlimited
  }

  return currentCount < limit;
}

/**
 * Validates if the agency can perform write operations based on their billing status
 */
export function canWrite(dunningStatus: string | null | undefined): boolean {
  if (!BILLING_ENABLED) {
    return true;
  }

  // If subscription is halted or cancelled due to non-payment, prevent writes
  if (dunningStatus === 'halted' || dunningStatus === 'cancelled') {
    return false;
  }

  // warning_1, warning_2, and none are allowed to write
  return true;
}

