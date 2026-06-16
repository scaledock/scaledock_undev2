import React, { useState } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { trpc } from '@/lib/trpc/client';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { formatInr } from '@/lib/profitability';
import { Plus, Trash2, Edit2 } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

export function CostManagementDrawer({ isOpen, onClose, onUpdate, month }: { isOpen: boolean, onClose: () => void, onUpdate: () => void, month: string }) {
  const [activeTab, setActiveTab] = useState('overhead');

  return (
    <Sheet open={isOpen} onOpenChange={(open: boolean) => !open && onClose()}>
      <SheetContent className="w-full sm:max-w-2xl overflow-y-auto p-0">
        <SheetHeader className="border-b border-slate-100 dark:border-slate-800 p-6 pb-4">
          <SheetTitle>Agency Cost Management</SheetTitle>
          <SheetDescription>Manage agency-level overheads, tool subscriptions, and team allocations.</SheetDescription>
        </SheetHeader>

        <div className="p-4 md:p-6 overflow-y-auto">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-3 mb-6">
              <TabsTrigger value="overhead">Overheads</TabsTrigger>
              <TabsTrigger value="tools">Tool Costs</TabsTrigger>
              <TabsTrigger value="team">Team Allocations</TabsTrigger>
            </TabsList>

            <TabsContent value="overhead">
              <OverheadsTab onUpdate={onUpdate} />
            </TabsContent>

            <TabsContent value="tools">
              <ToolsTab onUpdate={onUpdate} />
            </TabsContent>

            <TabsContent value="team">
              <TeamAllocationsTab month={month} onUpdate={onUpdate} />
            </TabsContent>
          </Tabs>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function OverheadsTab({ onUpdate }: { onUpdate: () => void }) {
  const { data, refetch } = trpc.profitabilityV2.listOverheadItems.useQuery();
  const createMutation = trpc.profitabilityV2.createOverheadItem.useMutation();
  const deleteMutation = trpc.profitabilityV2.deleteOverheadItem.useMutation();

  const [name, setName] = useState('');
  const [category, setCategory] = useState('Rent');
  const [amountInr, setAmountInr] = useState('');

  const handleAdd = async () => {
    if (!name || !amountInr) return;
    await createMutation.mutateAsync({
      name,
      category,
      amountInr: parseInt(amountInr, 10),
      frequency: 'monthly',
      effectiveFrom: new Date().toISOString(),
    });
    setName('');
    setAmountInr('');
    toast({ title: 'Overhead added' });
    refetch();
    onUpdate();
  };

  const handleDelete = async (id: string) => {
    await deleteMutation.mutateAsync({ id });
    toast({ title: 'Overhead deleted' });
    refetch();
    onUpdate();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 bg-slate-50 dark:bg-slate-900 p-4 rounded-lg border border-slate-200 dark:border-slate-800">
        <Input placeholder="Overhead Name (e.g. Office Rent)" value={name} onChange={e => setName(e.target.value)} />
        <Select value={category} onValueChange={setCategory}>
          <SelectTrigger className="w-[180px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Rent">Rent</SelectItem>
            <SelectItem value="Legal/Admin">Legal/Admin</SelectItem>
            <SelectItem value="Software (Internal)">Software (Internal)</SelectItem>
            <SelectItem value="Other">Other</SelectItem>
          </SelectContent>
        </Select>
        <Input type="number" placeholder="Amount (INR)" value={amountInr} onChange={e => setAmountInr(e.target.value)} />
        <Button onClick={handleAdd} disabled={createMutation.isPending}><Plus className="w-4 h-4 mr-2" /> Add</Button>
      </div>

      <div className="space-y-2">
        {data?.map(item => (
          <div key={item.id} className="flex items-center justify-between p-3 border border-slate-100 dark:border-slate-800 rounded-md">
            <div>
              <p className="font-medium text-sm">{item.name}</p>
              <p className="text-xs text-slate-500">{item.category}</p>
            </div>
            <div className="flex items-center gap-4">
              <span className="font-bold">{formatInr(item.amountInr)}/mo</span>
              <Button variant="ghost" size="icon" className="text-red-500 h-8 w-8" onClick={() => handleDelete(item.id)}>
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ToolsTab({ onUpdate }: { onUpdate: () => void }) {
  const { data, refetch } = trpc.profitabilityV2.listToolCosts.useQuery();
  const createMutation = trpc.profitabilityV2.createToolCost.useMutation();
  const deleteMutation = trpc.profitabilityV2.deleteToolCost.useMutation();
  
  const { data: clients } = trpc.clients.list.useQuery();

  const [name, setName] = useState('');
  const [allocationMode, setAllocationMode] = useState('shared');
  const [clientId, setClientId] = useState('none');
  const [amountInr, setAmountInr] = useState('');

  const handleAdd = async () => {
    if (!name || !amountInr) return;
    await createMutation.mutateAsync({
      name,
      amountInr: parseInt(amountInr, 10),
      allocationMode,
      clientId: clientId !== 'none' ? clientId : null,
      frequency: 'monthly'
    });
    setName('');
    setAmountInr('');
    toast({ title: 'Tool added' });
    refetch();
    onUpdate();
  };

  const handleDelete = async (id: string) => {
    await deleteMutation.mutateAsync({ id });
    toast({ title: 'Tool deleted' });
    refetch();
    onUpdate();
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 bg-slate-50 dark:bg-slate-900 p-4 rounded-lg border border-slate-200 dark:border-slate-800 items-end">
        <div className="col-span-2 md:col-span-1">
          <label className="text-xs font-medium mb-1 block">Tool Name</label>
          <Input placeholder="e.g. Figma, Ahrefs" value={name} onChange={e => setName(e.target.value)} />
        </div>
        <div>
          <label className="text-xs font-medium mb-1 block">Allocation Mode</label>
          <Select value={allocationMode} onValueChange={setAllocationMode}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="shared">Shared</SelectItem>
              <SelectItem value="dedicated">Dedicated</SelectItem>
            </SelectContent>
          </Select>
        </div>
        {allocationMode === 'dedicated' && (
          <div>
            <label className="text-xs font-medium mb-1 block">Assign to Client</label>
            <Select value={clientId} onValueChange={setClientId}>
              <SelectTrigger>
                <SelectValue placeholder="Select Client" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">-- Select Client --</SelectItem>
                {clients?.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        )}
        <div>
          <label className="text-xs font-medium mb-1 block">Monthly Cost (INR)</label>
          <Input type="number" placeholder="Cost" value={amountInr} onChange={e => setAmountInr(e.target.value)} />
        </div>
        <div className="col-span-2 md:col-span-1 md:col-start-auto">
          <Button onClick={handleAdd} disabled={createMutation.isPending} className="w-full"><Plus className="w-4 h-4 mr-2" /> Add</Button>
        </div>
      </div>

      <div className="space-y-2">
        {data?.map(item => (
          <div key={item.id} className="flex items-center justify-between p-3 border border-slate-100 dark:border-slate-800 rounded-md">
            <div>
              <p className="font-medium text-sm">{item.name}</p>
              <p className="text-xs text-slate-500 capitalize">{item.allocationMode} Tool</p>
            </div>
            <div className="flex items-center gap-4">
              <span className="font-bold">{formatInr(item.amountInr)}/mo</span>
              <Button variant="ghost" size="icon" className="text-red-500 h-8 w-8" onClick={() => handleDelete(item.id)}>
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function TeamAllocationsTab({ month, onUpdate }: { month: string, onUpdate: () => void }) {
  const { data, refetch } = trpc.profitabilityV2.getSalaryAllocations.useQuery({ month });
  const { data: clients } = trpc.clients.list.useQuery();
  const upsertMutation = trpc.profitabilityV2.upsertSalaryAllocation.useMutation();

  const handleUpdate = async (userId: string, clientId: string, percent: string) => {
    const val = parseInt(percent, 10);
    if (isNaN(val) || val < 0 || val > 100) return;
    await upsertMutation.mutateAsync({ userId, clientId, month, allocationPercent: val });
    toast({ title: 'Allocation updated' });
    refetch();
    onUpdate();
  };

  return (
    <div className="space-y-6">
      <p className="text-sm text-slate-500">Allocate team member time (%) to clients for the month of {month}. Remaining percentage goes to bench/overhead.</p>
      
      <div className="space-y-6">
        {data?.map(member => {
          let totalAllocated = 0;
          member.allocations.forEach(a => totalAllocated += a.allocationPercent);
          
          return (
            <div key={member.userId} className="border border-slate-200 dark:border-slate-800 rounded-lg p-4 bg-white dark:bg-[#0F172A]">
              <div className="flex justify-between items-center mb-4">
                <div>
                  <h4 className="font-bold">{member.userName}</h4>
                  {member.salaryInr !== null && (
                    <p className="text-xs text-slate-500">Salary: {formatInr(member.salaryInr)}</p>
                  )}
                </div>
                <div className={`text-sm font-medium px-2 py-1 rounded ${totalAllocated > 100 ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-700'}`}>
                  {totalAllocated}% Allocated
                </div>
              </div>

              <div className="space-y-3">
                {clients?.map(c => {
                  const alloc = member.allocations.find(a => a.clientId === c.id);
                  const currentVal = alloc?.allocationPercent || 0;
                  return (
                    <div key={c.id} className="flex items-center gap-4">
                      <span className="w-1/3 text-sm">{c.name}</span>
                      <Input 
                        type="number" 
                        min="0" 
                        max="100" 
                        defaultValue={currentVal} 
                        className="w-24 h-8"
                        onBlur={(e) => {
                          if (parseInt(e.target.value) !== currentVal) {
                            handleUpdate(member.userId, c.id, e.target.value);
                          }
                        }}
                      />
                      <span className="text-xs text-slate-400">%</span>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
