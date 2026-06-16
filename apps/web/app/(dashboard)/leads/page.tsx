"use client";

import { trpc } from "@/lib/trpc/client";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, MoreHorizontal, Edit, Trash2, Search, UserPlus, DollarSign, Target, TrendingUp } from "lucide-react";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { format } from "date-fns";
import { EmptyState } from "@/components/ui/empty-state";

export default function LeadsPage() {
  const { data: leads, isLoading, refetch } = trpc.leads.list.useQuery();
  const { data: stats, refetch: refetchStats } = trpc.leads.getStats.useQuery();
  const { data: teamMembers } = trpc.team.getAll.useQuery();
  
  const [searchQuery, setSearchQuery] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedLead, setSelectedLead] = useState<any>(null);
  
  const createMutation = trpc.leads.create.useMutation({
    onSuccess: () => {
      refetch();
      refetchStats();
      setCreateOpen(false);
    },
    onError: (err) => {
      alert("Error adding lead: " + err.message);
    }
  });

  const updateMutation = trpc.leads.update.useMutation({
    onSuccess: () => {
      refetch();
      refetchStats();
      setEditOpen(false);
    }
  });

  const deleteMutation = trpc.leads.delete.useMutation({
    onSuccess: () => {
      refetch();
      refetchStats();
      setDeleteOpen(false);
    }
  });

  const updateStatusMutation = trpc.leads.updateStatus.useMutation({
    onSuccess: () => {
      refetch();
      refetchStats();
    },
    onError: (err) => {
      alert("Error updating status: " + err.message);
    }
  });

  const filteredLeads = leads?.filter(l => 
    l.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    l.company.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const onAddSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const dateStr = formData.get("estimatedCloseDate") as string;
    const assignedTo = formData.get("assignedTo") as string;
    
    createMutation.mutate({
      name: formData.get("name") as string,
      company: formData.get("company") as string,
      status: formData.get("status") as string,
      source: formData.get("source") as string,
      value: Number(formData.get("value")) || 0,
      contactName: (formData.get("contactName") as string) || undefined,
      contactEmail: (formData.get("contactEmail") as string) || undefined,
      contactPhone: (formData.get("contactPhone") as string) || undefined,
      notes: (formData.get("notes") as string) || undefined,
      estimatedCloseDate: dateStr || undefined,
      assignedTo: assignedTo && assignedTo !== "unassigned" ? assignedTo : undefined,
    });
  };

  const onEditSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedLead) return;
    const formData = new FormData(e.currentTarget);
    const dateStr = formData.get("estimatedCloseDate") as string;
    const assignedTo = formData.get("assignedTo") as string;
    
    updateMutation.mutate({
      id: selectedLead.id,
      name: formData.get("name") as string,
      company: formData.get("company") as string,
      status: formData.get("status") as string,
      source: formData.get("source") as string,
      value: Number(formData.get("value")) || 0,
      contactName: (formData.get("contactName") as string) || undefined,
      contactEmail: (formData.get("contactEmail") as string) || undefined,
      contactPhone: (formData.get("contactPhone") as string) || undefined,
      notes: (formData.get("notes") as string) || undefined,
      estimatedCloseDate: dateStr || undefined,
      assignedTo: assignedTo && assignedTo !== "unassigned" ? assignedTo : null,
    });
  };

  const getInitials = (name: string) => name.substring(0, 2).toUpperCase();

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'New': return 'bg-blue-100 dark:bg-blue-900/40 text-blue-800 dark:text-blue-400 border-blue-200';
      case 'Contacted': return 'bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-400 border-amber-200';
      case 'Proposal Sent': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'Won': return 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-400 border-emerald-200';
      case 'Lost': return 'bg-red-100 dark:bg-red-900/40 text-red-800 dark:text-red-400 border-red-200';
      default: return 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 border-slate-200 dark:border-slate-800';
    }
  };

  const getTopSource = () => {
    if (!stats || !stats.sourceBreakdown.length) return "N/A";
    const sorted = [...stats.sourceBreakdown].sort((a, b) => b.value - a.value);
    return sorted[0].name;
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">Leads Pipeline</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Manage your prospects and track incoming agency deals.</p>
        </div>
        
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 bg-white dark:bg-[#0F172A] border-slate-200 dark:border-slate-800" 
              placeholder="Search leads..." 
            />
          </div>

          <Dialog open={createOpen} onOpenChange={setCreateOpen}>
            <DialogTrigger asChild>
              <Button className="bg-blue-600 hover:bg-blue-700 gap-2 shadow-sm rounded-lg h-10 px-4 text-white">
                <Plus className="w-4 h-4" />
                New Lead
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Add New Lead</DialogTitle>
              </DialogHeader>
              <form onSubmit={onAddSubmit} className="space-y-6 pt-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Lead Name *</Label>
                    <Input id="name" name="name" required placeholder="John Doe" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="company">Company *</Label>
                    <Input id="company" name="company" required placeholder="Globex Corp" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="status">Status</Label>
                    <Select name="status" defaultValue="New">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="New">New</SelectItem>
                        <SelectItem value="Contacted">Contacted</SelectItem>
                        <SelectItem value="Proposal Sent">Proposal Sent</SelectItem>
                        <SelectItem value="Won">Won</SelectItem>
                        <SelectItem value="Lost">Lost</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="value">Estimated Value (â‚¹)</Label>
                    <Input id="value" name="value" type="number" required placeholder="50000" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="source">Lead Source</Label>
                    <Select name="source" defaultValue="Website">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Website">Website</SelectItem>
                        <SelectItem value="Referral">Referral</SelectItem>
                        <SelectItem value="Cold Outreach">Cold Outreach</SelectItem>
                        <SelectItem value="Social Media">Social Media</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="estimatedCloseDate">Expected Close Date</Label>
                    <Input id="estimatedCloseDate" name="estimatedCloseDate" type="date" />
                  </div>
                </div>

                <div className="border-t border-slate-100 dark:border-slate-800 pt-4 grid grid-cols-2 gap-4">
                  <div className="space-y-2 col-span-2">
                    <Label htmlFor="assignedTo">Assign To</Label>
                    <Select name="assignedTo" defaultValue="unassigned">
                      <SelectTrigger>
                        <SelectValue placeholder="Unassigned" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="unassigned">Unassigned</SelectItem>
                        {teamMembers?.map((m: any) => (
                          <SelectItem key={m.id} value={m.id}>{m.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2 col-span-2">
                    <Label htmlFor="contactName">Contact Name</Label>
                    <Input id="contactName" name="contactName" placeholder="John Doe" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="contactEmail">Contact Email</Label>
                    <Input id="contactEmail" name="contactEmail" type="email" placeholder="john@example.com" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="contactPhone">Contact Phone</Label>
                    <Input id="contactPhone" name="contactPhone" placeholder="+91 98765 43210" />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="notes">Notes</Label>
                  <textarea 
                    id="notes" 
                    name="notes" 
                    rows={3}
                    className="w-full flex rounded-md border border-slate-200 dark:border-slate-800 bg-transparent px-3 py-2 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
                    placeholder="Context about the deal..."
                  ></textarea>
                </div>

                <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white" disabled={createMutation.isPending}>
                  {createMutation.isPending ? "Adding..." : "Add Lead"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#0F172A] rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center text-blue-600 dark:text-blue-400">
            <UserPlus className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Total Leads</p>
            <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-50">{stats?.totalLeads || 0}</h3>
          </div>
        </div>
        <div className="bg-white dark:bg-[#0F172A] rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
            <DollarSign className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Open Pipeline</p>
            <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-50">
              {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(stats?.pipelineValue || 0)}
            </h3>
          </div>
        </div>
        <div className="bg-white dark:bg-[#0F172A] rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-purple-50 flex items-center justify-center text-purple-600">
            <Target className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Win Rate</p>
            <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-50">{stats?.conversionRate || 0}%</h3>
          </div>
        </div>
        <div className="bg-white dark:bg-[#0F172A] rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-amber-50 dark:bg-amber-900/20 flex items-center justify-center text-amber-600 dark:text-amber-400">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Top Source</p>
            <h3 className="text-xl font-bold text-slate-900 dark:text-slate-50 truncate max-w-[120px]">{getTopSource()}</h3>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="py-20 text-center text-slate-500 dark:text-slate-400">Loading leads...</div>
      ) : leads?.length === 0 ? (
        <EmptyState
          icon={TrendingUp}
          heading="Your pipeline is empty"
          subtext="Start adding leads to track potential clients and close more deals."
          buttonText="Add Lead"
          onButtonClick={() => setCreateOpen(true)}
        />
      ) : filteredLeads?.length === 0 ? (
        <div className="py-20 text-center text-slate-500 dark:text-slate-400 bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm">No leads match your search.</div>
      ) : (
        <div className="bg-white dark:bg-[#0F172A] rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50 dark:bg-slate-900/50 hover:bg-slate-50 dark:hover:bg-[#1E293B] border-b border-slate-200 dark:border-slate-800">
                <TableHead className="h-12 font-semibold text-slate-600 dark:text-slate-300">Lead / Company</TableHead>
                <TableHead className="h-12 font-semibold text-slate-600 dark:text-slate-300">Status</TableHead>
                <TableHead className="h-12 font-semibold text-slate-600 dark:text-slate-300">Value</TableHead>
                <TableHead className="h-12 font-semibold text-slate-600 dark:text-slate-300">Source</TableHead>
                <TableHead className="h-12 font-semibold text-slate-600 dark:text-slate-300">Close Date</TableHead>
                <TableHead className="h-12 font-semibold text-slate-600 dark:text-slate-300">Assignee</TableHead>
                <TableHead className="h-12 w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredLeads?.map((lead) => (
                <TableRow key={lead.id} className="hover:bg-slate-50 dark:hover:bg-[#1E293B]/50 dark:bg-[#0F172A]">
                  <TableCell className="font-medium text-slate-900 dark:text-slate-50">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-xs border border-blue-100 shrink-0">
                        {getInitials(lead.company)}
                      </div>
                      <div>
                        <div className="font-semibold text-slate-900 dark:text-slate-50">{lead.company}</div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">{lead.name}</div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Select 
                      value={lead.status} 
                      onValueChange={(val) => updateStatusMutation.mutate({ id: lead.id, status: val })}
                    >
                      <SelectTrigger className={`h-8 border-0 shadow-none font-medium ${getStatusColor(lead.status)} w-[140px]`}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="New">New</SelectItem>
                        <SelectItem value="Contacted">Contacted</SelectItem>
                        <SelectItem value="Proposal Sent">Proposal Sent</SelectItem>
                        <SelectItem value="Won">Won</SelectItem>
                        <SelectItem value="Lost">Lost</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell className="font-medium text-slate-900 dark:text-slate-50">
                    {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(lead.value || 0)}
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-md">{lead.source || 'Unknown'}</span>
                  </TableCell>
                  <TableCell className="text-sm text-slate-600 dark:text-slate-300">
                    {lead.estimated_close_date ? format(new Date(lead.estimated_close_date), 'MMM d, yyyy') : '-'}
                  </TableCell>
                  <TableCell className="text-sm text-slate-600 dark:text-slate-300">
                    {lead.assignee_name ? (
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-slate-200 text-slate-700 dark:text-slate-200 flex items-center justify-center text-[10px] font-bold shrink-0">
                          {lead.assignee_name.charAt(0)}
                        </div>
                        <span className="truncate max-w-[100px]">{lead.assignee_name}</span>
                      </div>
                    ) : '-'}
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <button className="h-8 w-8 rounded-full flex items-center justify-center hover:bg-slate-100 dark:bg-slate-800 text-slate-400 hover:text-slate-600 dark:text-slate-300 transition-colors">
                          <MoreHorizontal className="h-4 w-4" />
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-40">
                        <DropdownMenuItem onClick={() => { setSelectedLead(lead); setEditOpen(true); }} className="cursor-pointer">
                          <Edit className="mr-2 h-4 w-4 text-slate-500 dark:text-slate-400" />
                          <span>Edit</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-red-600 dark:text-red-400 cursor-pointer focus:text-red-600 dark:text-red-400 focus:bg-red-50 dark:bg-red-900/20" onClick={() => { setSelectedLead(lead); setDeleteOpen(true); }}>
                          <Trash2 className="mr-2 h-4 w-4" />
                          <span>Delete</span>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Edit Dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Lead</DialogTitle>
          </DialogHeader>
          {selectedLead && (
            <form onSubmit={onEditSubmit} className="space-y-6 pt-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-name">Lead Name *</Label>
                  <Input id="edit-name" name="name" defaultValue={selectedLead.name} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-company">Company *</Label>
                  <Input id="edit-company" name="company" defaultValue={selectedLead.company} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-status">Status</Label>
                  <Select name="status" defaultValue={selectedLead.status}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="New">New</SelectItem>
                      <SelectItem value="Contacted">Contacted</SelectItem>
                      <SelectItem value="Proposal Sent">Proposal Sent</SelectItem>
                      <SelectItem value="Won">Won</SelectItem>
                      <SelectItem value="Lost">Lost</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-value">Estimated Value (â‚¹)</Label>
                  <Input id="edit-value" name="value" type="number" defaultValue={selectedLead.value} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-source">Lead Source</Label>
                  <Select name="source" defaultValue={selectedLead.source || "Website"}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Website">Website</SelectItem>
                      <SelectItem value="Referral">Referral</SelectItem>
                      <SelectItem value="Cold Outreach">Cold Outreach</SelectItem>
                      <SelectItem value="Social Media">Social Media</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-estimatedCloseDate">Expected Close Date</Label>
                  <Input id="edit-estimatedCloseDate" name="estimatedCloseDate" type="date" defaultValue={selectedLead.estimated_close_date ? new Date(selectedLead.estimated_close_date).toISOString().split('T')[0] : ''} />
                </div>
              </div>

              <div className="border-t border-slate-100 dark:border-slate-800 pt-4 grid grid-cols-2 gap-4">
                <div className="space-y-2 col-span-2">
                  <Label htmlFor="edit-assignedTo">Assign To</Label>
                  <Select name="assignedTo" defaultValue={selectedLead.assigned_to || "unassigned"}>
                    <SelectTrigger>
                      <SelectValue placeholder="Unassigned" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="unassigned">Unassigned</SelectItem>
                      {teamMembers?.map((m: any) => (
                        <SelectItem key={m.id} value={m.id}>{m.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2 col-span-2">
                  <Label htmlFor="edit-contactName">Contact Name</Label>
                  <Input id="edit-contactName" name="contactName" defaultValue={selectedLead.contact_name || ""} placeholder="John Doe" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-contactEmail">Contact Email</Label>
                  <Input id="edit-contactEmail" name="contactEmail" type="email" defaultValue={selectedLead.contact_email || ""} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-contactPhone">Contact Phone</Label>
                  <Input id="edit-contactPhone" name="contactPhone" defaultValue={selectedLead.contact_phone || ""} />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-notes">Notes</Label>
                <textarea 
                  id="edit-notes" 
                  name="notes" 
                  rows={3}
                  defaultValue={selectedLead.notes || ""}
                  className="w-full flex rounded-md border border-slate-200 dark:border-slate-800 bg-transparent px-3 py-2 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
                  placeholder="Context about the deal..."
                ></textarea>
              </div>

              <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white" disabled={updateMutation.isPending}>
                {updateMutation.isPending ? "Saving..." : "Save Changes"}
              </Button>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Delete Lead</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Are you sure you want to delete lead <strong>{selectedLead?.name}</strong> from <strong>{selectedLead?.company}</strong>?
            </p>
          </div>
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setDeleteOpen(false)}>Cancel</Button>
            <Button variant="destructive" onClick={() => deleteMutation.mutate({ id: selectedLead.id })} disabled={deleteMutation.isPending}>
              {deleteMutation.isPending ? "Deleting..." : "Yes, Delete"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
