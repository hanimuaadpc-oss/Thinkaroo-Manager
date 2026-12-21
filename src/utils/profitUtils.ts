import { Expense, Purchase, Sale } from '../types';

export interface ProfitMetricsInput {
  sales: Sale[];
  purchases: Purchase[];
  expenses: Expense[];
}

export interface ProfitMetrics {
  totalSales: number;
  ownSales: number;
  commissionSales: number;
  commissionEarned: number;
  ownerPayout: number;
  salesRevenue: number;
  purchaseValue: number;
  ownPurchases: number;
  commPurchases: number;
  totalExpenses: number;
  grossProfit: number;
  netProfit: number;
}

/** Resolve total amount from a purchase record, falling back to summing its items if totalAmount is unset. */
export function getPurchaseAmount(purchase: Purchase): number {
  const direct = Number(purchase.totalAmount || 0);
  if (direct > 0) return direct;
  if (!Array.isArray(purchase.items)) return 0;
  return purchase.items.reduce((sum, item) => {
    const lineTotal = Number(item.total);
    if (lineTotal > 0) return sum + lineTotal;
    return sum + Number(item.quantity || 0) * Number(item.purchaseRate || 0);
  }, 0);
}

/**
 * Compute simplified purchase-based profit metrics for a reporting period:
 *   Sales Revenue = Total Sales - Consignment Owner Payout (Own Sales + 10% Commission - Discounts)
 *   COGS (Purchases) = Non-cancelled OWN inventory purchases
 *   Net Profit = Sales Revenue - Own Purchases - Operating Expenses
 */
export function calculateProfitMetrics({
  sales,
  purchases,
  expenses,
}: ProfitMetricsInput): ProfitMetrics {
  const totalSales = sales.reduce((sum, s) => sum + Number(s.total || 0), 0);
  const ownSales = sales.reduce((sum, s) => sum + Number(s.ownSalesTotal || 0), 0);
  const commissionSales = sales.reduce((sum, s) => sum + Number(s.commissionSalesTotal || 0), 0);
  const commissionEarned = sales.reduce((sum, s) => sum + Number(s.commissionEarnedTotal || 0), 0);
  const ownerPayout = sales.reduce((sum, s) => sum + Number(s.ownerAmountTotal || 0), 0);

  const activePurchases = purchases.filter(
    p => (p.status || 'RECEIVED').toUpperCase() !== 'CANCELLED'
  );
  const purchaseValue = activePurchases.reduce((sum, p) => sum + getPurchaseAmount(p), 0);
  const ownPurchases = activePurchases
    .filter(p => (p.type || 'OWN').toUpperCase() !== 'COMMISSION')
    .reduce((sum, p) => sum + getPurchaseAmount(p), 0);
  const commPurchases = activePurchases
    .filter(p => (p.type || '').toUpperCase() === 'COMMISSION')
    .reduce((sum, p) => sum + getPurchaseAmount(p), 0);

  const totalExpenses = expenses.reduce((sum, e) => sum + Number(e.amount || 0), 0);

  const salesRevenue = totalSales - ownerPayout;
  const grossProfit = salesRevenue - ownPurchases;
  const netProfit = grossProfit - totalExpenses;

  return {
    totalSales,
    ownSales,
    commissionSales,
    commissionEarned,
    ownerPayout,
    salesRevenue,
    purchaseValue,
    ownPurchases,
    commPurchases,
    totalExpenses,
    grossProfit,
    netProfit,
  };
}
