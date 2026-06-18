"use client";

import { useState } from "react";
import { trpc } from "@/lib/trpc/client";
import { Button } from "@/components/ui/button";
import { FileText, Download, Plus } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

export default function InvoicesPage() {
  const { data: invoices, refetch, isLoading } = trpc.invoices.list.useQuery({});
  const createInvoice = trpc.invoices.create.useMutation({
    onSuccess: () => {
      refetch();
      setIsCreateOpen(false);
    }
  });

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [recipientName, setRecipientName] = useState("");
  const [placeOfSupply, setPlaceOfSupply] = useState("27"); // MH default
  const [items, setItems] = useState([{ description: "", quantity: 1, rate: 0 }]);

  const handleDownload = (invoiceId: string) => {
    window.open(`/api/invoices/generate?id=${invoiceId}`, '_blank');
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    createInvoice.mutate({
      clientId: null,
      projectId: null,
      recipientName,
      recipientGstin: null,
      recipientAddress: null,
      placeOfSupply,
      items
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">GST Invoices</h2>
          <p className="text-sm text-slate-500">Manage and download your tax invoices</p>
        </div>
        <Button onClick={() => setIsCreateOpen(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Create Invoice
        </Button>
      </div>

      <div className="bg-white border rounded-lg">
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b">
            <tr>
              <th className="px-6 py-3 font-medium">Invoice Number</th>
              <th className="px-6 py-3 font-medium">Date</th>
              <th className="px-6 py-3 font-medium">Client / Recipient</th>
              <th className="px-6 py-3 font-medium">Amount</th>
              <th className="px-6 py-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={5} className="px-6 py-4 text-center text-slate-500">Loading...</td>
              </tr>
            ) : invoices?.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-8 text-center text-slate-500">
                  <FileText className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                  No invoices found
                </td>
              </tr>
            ) : (
              invoices?.map((invoice) => (
                <tr key={invoice.id} className="border-b last:border-b-0 hover:bg-slate-50">
                  <td className="px-6 py-4 font-medium">{invoice.invoice_number}</td>
                  <td className="px-6 py-4">{new Date(invoice.created_at || "").toLocaleDateString()}</td>
                  <td className="px-6 py-4">{invoice.recipient_name}</td>
                  <td className="px-6 py-4">₹{invoice.amount ? invoice.amount / 100 : 0}</td>
                  <td className="px-6 py-4 text-right">
                    <Button variant="outline" size="sm" onClick={() => handleDownload(invoice.id)}>
                      <Download className="w-4 h-4 mr-2" />
                      Download PDF
                    </Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Create Invoice</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreate} className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Recipient Name *</label>
              <Input value={recipientName} onChange={(e) => setRecipientName(e.target.value)} required />
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Place of Supply (State Code) *</label>
              <Input value={placeOfSupply} onChange={(e) => setPlaceOfSupply(e.target.value)} required />
            </div>

            <div className="space-y-2 border p-3 rounded bg-slate-50">
              <label className="text-sm font-bold">Line Item</label>
              <Input 
                placeholder="Description" 
                value={items[0].description} 
                onChange={(e) => setItems([{...items[0], description: e.target.value}])} 
                required 
                className="mb-2"
              />
              <div className="grid grid-cols-2 gap-2">
                <Input 
                  type="number" 
                  placeholder="Quantity" 
                  value={items[0].quantity} 
                  onChange={(e) => setItems([{...items[0], quantity: Number(e.target.value)}])} 
                  required 
                />
                <Input 
                  type="number" 
                  placeholder="Rate (₹)" 
                  value={items[0].rate} 
                  onChange={(e) => setItems([{...items[0], rate: Number(e.target.value)}])} 
                  required 
                />
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsCreateOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={createInvoice.isPending || !recipientName.trim()}>
                Create Invoice
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
