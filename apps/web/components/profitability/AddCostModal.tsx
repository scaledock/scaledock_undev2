import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus } from 'lucide-react';
import { trpc } from '@/lib/trpc/client';
import { toast } from '@/hooks/use-toast';

interface AddCostModalProps {
  clientId: string;
  month: string;
  onSuccess: () => void;
}

export function AddCostModal({ clientId, month, onSuccess }: AddCostModalProps) {
  const [open, setOpen] = useState(false);
  const [category, setCategory] = useState('ad_spend');
  const [label, setLabel] = useState('');
  const [amount, setAmount] = useState('');

  const addMiscCostMutation = trpc.profitabilityV2.createMiscCost.useMutation();

  const handleAdd = async () => {
    if (!amount || !label) {
      toast({ title: 'Please fill all required fields', variant: 'destructive' });
      return;
    }
    
    await addMiscCostMutation.mutateAsync({
      clientId,
      month,
      category,
      label,
      amountInr: parseInt(amount, 10),
    });
    
    toast({ title: 'Cost entry added successfully' });
    setOpen(false);
    
    // reset form
    setCategory('ad_spend');
    setLabel('');
    setAmount('');
    
    onSuccess();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" className="h-8 gap-1"><Plus className="w-4 h-4" /> Add Cost</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Add Misc / Ad Spend</DialogTitle>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Category</label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="ad_spend">Ad Spend</SelectItem>
                <SelectItem value="contractor">Contractor</SelectItem>
                <SelectItem value="printing">Printing</SelectItem>
                <SelectItem value="stock">Stock Assets</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium">Label</label>
            <Input placeholder="e.g. Facebook Ads" value={label} onChange={e => setLabel(e.target.value)} />
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium">Amount (₹)</label>
            <Input type="number" placeholder="0" value={amount} onChange={e => setAmount(e.target.value)} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={handleAdd} disabled={addMiscCostMutation.isPending}>Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
