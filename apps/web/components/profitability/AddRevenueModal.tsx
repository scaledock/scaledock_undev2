import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus } from 'lucide-react';
import { trpc } from '@/lib/trpc/client';
import { toast } from '@/hooks/use-toast';

interface AddRevenueModalProps {
  clientId: string;
  month: string;
  onSuccess: () => void;
}

export function AddRevenueModal({ clientId, month, onSuccess }: AddRevenueModalProps) {
  const [open, setOpen] = useState(false);
  const [type, setType] = useState('retainer');
  const [label, setLabel] = useState('');
  const [amount, setAmount] = useState('');
  const [paymentStatus, setPaymentStatus] = useState('paid');
  const [dueDate, setDueDate] = useState('');

  const addRevenueMutation = trpc.profitabilityV2.createRevenueEntry.useMutation();

  const handleAdd = async () => {
    if (!amount || !label) {
      toast({ title: 'Please fill all required fields', variant: 'destructive' });
      return;
    }
    
    await addRevenueMutation.mutateAsync({
      clientId,
      month,
      type,
      label,
      amountInr: parseInt(amount, 10),
      paymentStatus,
      dueDate: dueDate || undefined,
    });
    
    toast({ title: 'Revenue entry added successfully' });
    setOpen(false);
    
    // reset form
    setType('retainer');
    setLabel('');
    setAmount('');
    setPaymentStatus('paid');
    setDueDate('');
    
    onSuccess();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" className="h-8 gap-1"><Plus className="w-4 h-4" /> Add Revenue</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Add Revenue</DialogTitle>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Type</label>
            <Select value={type} onValueChange={setType}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="retainer">Retainer</SelectItem>
                <SelectItem value="project">Project Fee</SelectItem>
                <SelectItem value="upsell">Upsell</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium">Label</label>
            <Input placeholder="e.g. June Retainer" value={label} onChange={e => setLabel(e.target.value)} />
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium">Amount (₹)</label>
            <Input type="number" placeholder="0" value={amount} onChange={e => setAmount(e.target.value)} />
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium">Payment Status</label>
            <Select value={paymentStatus} onValueChange={setPaymentStatus}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="paid">Paid</SelectItem>
                <SelectItem value="unpaid">Unpaid</SelectItem>
                <SelectItem value="overdue">Overdue</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Due Date (Optional)</label>
            <Input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={handleAdd} disabled={addRevenueMutation.isPending}>Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
