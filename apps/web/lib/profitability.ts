export type ClientProfitability = {
  clientId: string;
  clientName: string;
  month: string;
  // Revenue
  totalRevenue: number;          // sum of all clientRevenueEntries
  // Costs
  teamCost: number;              // sum of (user.salary_inr * allocationPercent/100) for all users allocated to this client
  toolCost: number;              // dedicated tools for this client + this client's share of shared tools
  adSpendCost: number;           // sum of clientMiscCosts where category = 'ad_spend'
  miscCost: number;              // other clientMiscCosts
  overheadShare: number;         // client's share of agency overhead
  // Derived
  totalCost: number;             // teamCost + toolCost + adSpendCost + miscCost + overheadShare
  netProfit: number;             // totalRevenue - totalCost
  grossMarginPercent: number;    // (netProfit / totalRevenue) * 100
  status: 'profitable' | 'low_margin' | 'loss';
};

export function formatInr(amount: number): string {
  return `₹${(amount || 0).toLocaleString('en-IN')}`;
}

export function calculateProfitability(
  clientId: string,
  clientName: string,
  month: string,
  totalRevenue: number,
  teamCost: number,
  toolCost: number,
  adSpendCost: number,
  miscCost: number,
  overheadShare: number
): ClientProfitability {
  const totalCost = teamCost + toolCost + adSpendCost + miscCost + overheadShare;
  const netProfit = totalRevenue - totalCost;
  
  let grossMarginPercent = 0;
  if (totalRevenue > 0) {
    grossMarginPercent = (netProfit / totalRevenue) * 100;
  } else if (totalCost > 0) {
    // If there's cost but no revenue, margin is essentially -100% or worse. 
    // To keep it standard, we can represent it as -100 or calculate based on cost.
    grossMarginPercent = -100;
  }

  let status: 'profitable' | 'low_margin' | 'loss' = 'profitable';
  if (netProfit < 0) {
    status = 'loss';
  } else if (grossMarginPercent < 30) {
    status = 'low_margin';
  }

  return {
    clientId,
    clientName,
    month,
    totalRevenue,
    teamCost,
    toolCost,
    adSpendCost,
    miscCost,
    overheadShare,
    totalCost,
    netProfit,
    grossMarginPercent,
    status
  };
}

export function calculateOverheadShare(
  clientRevenue: number,
  totalAgencyRevenue: number,
  totalAgencyOverhead: number
): number {
  if (totalAgencyRevenue === 0) {
    return 0; // If agency makes no money, we can't allocate overhead by revenue fairly, or we allocate evenly. For now, 0.
  }
  return Math.round((clientRevenue / totalAgencyRevenue) * totalAgencyOverhead);
}

export function calculateSharedToolShare(
  totalSharedToolCost: number,
  activeClientsCount: number
): number {
  if (activeClientsCount === 0) return 0;
  return Math.round(totalSharedToolCost / activeClientsCount);
}
