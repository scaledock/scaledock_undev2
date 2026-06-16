import React, { useState } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { trpc } from '@/lib/trpc/client';
import { formatInr } from '@/lib/profitability';
import { Loader2, TrendingUp, TrendingDown, DollarSign, PieChart, Plus, Trash2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from '@/hooks/use-toast';
import { Card } from '@/components/ui/card';
import { AddRevenueModal } from './AddRevenueModal';
import { AddCostModal } from './AddCostModal';
import { Badge } from '@/components/ui/badge';

export function ClientProfitabilityDrawer({ clientId, month, onClose, onUpdate }: { clientId: string, month: string, onClose: () => void, onUpdate: () => void }) {
  const { data: clientData } = trpc.clients.getById.useQuery({ id: clientId });
  const { data, isLoading, refetch } = trpc.profitabilityV2.getClientProfitability.useQuery({ clientId, month });
  
  const addRevenueMutation = trpc.profitabilityV2.createRevenueEntry.useMutation();
  const addMiscCostMutation = trpc.profitabilityV2.createMiscCost.useMutation();
  const deleteRevenueMutation = trpc.profitabilityV2.deleteRevenueEntry.useMutation();
  const deleteMiscCostMutation = trpc.profitabilityV2.deleteMiscCost.useMutation();

  const handleUpdate = () => {
    refetch();
    onUpdate();
  };

  if (isLoading || !data) {
    return (
      <Sheet open={true} onOpenChange={(open: boolean) => !open && onClose()}>
        <SheetContent className="w-full sm:max-w-2xl overflow-y-auto">
          <div className="flex h-full items-center justify-center"><Loader2 className="w-8 h-8 animate-spin" /></div>
        </SheetContent>
      </Sheet>
    );
  }

  const details = (data as any).details;
  const isProfitable = data.netProfit >= 0;

  return (
    <Sheet open={true} onOpenChange={(open: boolean) => !open && onClose()}>
      <SheetContent className="w-full sm:max-w-2xl overflow-y-auto flex flex-col p-0">
        <SheetHeader className="border-b border-slate-100 dark:border-slate-800 p-6 pb-4">
          <SheetTitle className="text-2xl">{clientData?.name} - {month}</SheetTitle>
          <SheetDescription>Detailed financial breakdown and margin analysis.</SheetDescription>
        </SheetHeader>

        <div className="p-4 md:p-6 overflow-y-auto flex-1 space-y-8 bg-slate-50/30 dark:bg-[#0B1120]">
          
          {/* KPIs */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card className="p-4 shadow-sm border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A]">
              <p className="text-xs font-medium text-slate-500 mb-1">Total Revenue</p>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">{formatInr(data.totalRevenue)}</h3>
            </Card>
            <Card className="p-4 shadow-sm border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A]">
              <p className="text-xs font-medium text-slate-500 mb-1">Total Costs</p>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">{formatInr(data.totalCost)}</h3>
            </Card>
            <Card className="p-4 shadow-sm border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A]">
              <p className="text-xs font-medium text-slate-500 mb-1">Net Profit</p>
              <h3 className={`text-xl font-bold ${isProfitable ? 'text-emerald-600' : 'text-red-600'}`}>
                {isProfitable ? '+' : ''}{formatInr(data.netProfit)}
              </h3>
            </Card>
            <Card className="p-4 shadow-sm border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A]">
              <p className="text-xs font-medium text-slate-500 mb-1">Gross Margin</p>
              <h3 className={`text-xl font-bold ${data.grossMarginPercent >= 30 ? 'text-emerald-600' : 'text-slate-900 dark:text-white'}`}>
                {Math.round(data.grossMarginPercent)}%
              </h3>
            </Card>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            
            {/* Left Column: Revenues & Misc Costs */}
            <div className="space-y-6">
              
              <section>
                <div className="flex justify-between items-center mb-3">
                  <h3 className="font-bold text-slate-900 dark:text-white">Revenue Entries</h3>
                  <AddRevenueModal clientId={clientId} month={month} onSuccess={handleUpdate} />
                </div>
                <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">

                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {details.revenues.map((r: any) => (
                      <div key={r.id} className="p-3 flex justify-between items-center text-sm">
                        <div className="flex flex-col">
                          <span className="text-slate-700 dark:text-slate-300 font-medium">{r.label}</span>
                          <div className="flex gap-2 mt-1 items-center">
                            <Badge variant="outline" className="text-[10px] capitalize">{r.type}</Badge>
                            <span className={`text-[10px] uppercase font-bold ${r.paymentStatus === 'paid' ? 'text-emerald-500' : r.paymentStatus === 'overdue' ? 'text-red-500' : 'text-amber-500'}`}>
                              {r.paymentStatus}
                            </span>
                            {r.dueDate && <span className="text-[10px] text-slate-400">Due: {new Date(r.dueDate).toLocaleDateString()}</span>}
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-bold text-slate-900 dark:text-white">{formatInr(r.amountInr)}</span>
                          <Button variant="ghost" size="icon" className="h-6 w-6 text-red-500" onClick={async () => {
                            await deleteRevenueMutation.mutateAsync({ id: r.id });
                            handleUpdate();
                          }}>
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                    ))}
                    {details.revenues.length === 0 && <p className="p-4 text-center text-sm text-slate-500">No revenue logged.</p>}
                  </div>
                </div>
              </section>

              <section>
                <div className="flex justify-between items-center mb-3">
                  <h3 className="font-bold text-slate-900 dark:text-white">Misc / Ad Spend Costs</h3>
                  <AddCostModal clientId={clientId} month={month} onSuccess={handleUpdate} />
                </div>
                <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {details.misc.map((m: any) => (
                      <div key={m.id} className="p-3 flex justify-between items-center text-sm">
                        <div className="flex flex-col">
                          <span className="text-slate-700 dark:text-slate-300">{m.label}</span>
                          <span className="text-[10px] text-slate-400 uppercase">{m.category}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-bold text-slate-900 dark:text-white">{formatInr(m.amountInr)}</span>
                          <Button variant="ghost" size="icon" className="h-6 w-6 text-red-500" onClick={async () => {
                            await deleteMiscCostMutation.mutateAsync({ id: m.id });
                            handleUpdate();
                          }}>
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                    ))}
                    {details.misc.length === 0 && <p className="p-4 text-center text-sm text-slate-500">No misc costs.</p>}
                  </div>
                </div>
              </section>

            </div>

            {/* Right Column: Automated Allocations */}
            <div className="space-y-6">
              
              <section>
                <div className="flex justify-between items-center mb-3">
                  <h3 className="font-bold text-slate-900 dark:text-white">Team Allocations</h3>
                  <span className="text-sm font-bold">{formatInr(data.teamCost)}</span>
                </div>
                <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden p-1">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-100 dark:border-slate-800">
                        <th className="px-3 py-2 text-slate-500 font-medium">Team Member</th>
                        <th className="px-3 py-2 text-slate-500 font-medium text-right">Alloc %</th>
                        <th className="px-3 py-2 text-slate-500 font-medium text-right">Cost</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                      {details.team.map((t: any) => (
                        <tr key={t.userId}>
                          <td className="px-3 py-2">
                            <span className="font-medium text-slate-700 dark:text-slate-200">{t.userName}</span>
                            {/* Salary NEVER exposed to non-owners natively since t.salaryInr is null for admins */}
                            {t.salaryInr && <span className="block text-[10px] text-slate-400">Salary: {formatInr(t.salaryInr)}</span>}
                          </td>
                          <td className="px-3 py-2 text-right text-slate-600">{t.allocationPercent}%</td>
                          <td className="px-3 py-2 text-right font-medium">{formatInr(t.calculatedCost)}</td>
                        </tr>
                      ))}
                      {details.team.length === 0 && (
                        <tr><td colSpan={3} className="p-4 text-center text-slate-500">No team allocated. Update in Manage Costs.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </section>

              <section>
                <div className="flex justify-between items-center mb-3">
                  <h3 className="font-bold text-slate-900 dark:text-white">Tool Costs</h3>
                  <span className="text-sm font-bold">{formatInr(data.toolCost)}</span>
                </div>
                <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-lg p-3 space-y-2 text-sm text-slate-700 dark:text-slate-300">
                  <div className="flex justify-between">
                    <span>Shared Tools Proportion</span>
                    <span className="font-medium">{formatInr(details.tools.sharedShare)}</span>
                  </div>
                  {details.tools.dedicated.map((t: any) => (
                    <div key={t.id} className="flex justify-between">
                      <span>{t.name} (Dedicated)</span>
                      <span className="font-medium">{formatInr(t.amountInr)}</span>
                    </div>
                  ))}
                </div>
              </section>

              <section>
                <div className="flex justify-between items-center mb-3">
                  <h3 className="font-bold text-slate-900 dark:text-white">Agency Overhead Proportion</h3>
                  <span className="text-sm font-bold">{formatInr(data.overheadShare)}</span>
                </div>
                <p className="text-xs text-slate-500">Calculated as (Client Revenue / Total Agency Revenue) × Total Overhead</p>
              </section>

            </div>

          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
