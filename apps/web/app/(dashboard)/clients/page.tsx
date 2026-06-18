"use client";

import { trpc } from "@/lib/trpc/client";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, MoreHorizontal, Edit, Trash2, LayoutGrid, List, Send, Search } from "lucide-react";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import Link from "next/link";
import { usePermissions } from "@/components/providers/PermissionsProvider";
import { EmptyState } from "@/components/ui/empty-state";
import { Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function ClientsPage() {
  const { permissions, roleName } = usePermissions();
  const isOwnerOrAdmin = roleName === "owner" || roleName === "Owner" || roleName === "admin";
  const canManageClients = isOwnerOrAdmin || permissions?.manageClients === "ALL";

  const { data: clients, isLoading, refetch } = trpc.clients.list.useQuery();
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = useState("");
  
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedClient, setSelectedClient] = useState<any>(null);
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [providesAds, setProvidesAds] = useState(false);
  const [editProvidesAds, setEditProvidesAds] = useState(false);
  const { data: agencyServices } = trpc.services.getAgencyServices.useQuery();
  
  const createMutation = trpc.clients.create.useMutation({
    onSuccess: () => {
      refetch();
      setCreateOpen(false);
      setSelectedServices([]);
      setProvidesAds(false);
    }
  });

  const updateMutation = trpc.clients.update.useMutation({
    onSuccess: () => {
      refetch();
      setEditOpen(false);
    }
  });

  const deleteMutation = trpc.clients.delete.useMutation({
    onSuccess: () => {
      refetch();
      setDeleteOpen(false);
    }
  });

  const inviteMutation = trpc.invitations.inviteClient.useMutation({
    onSuccess: () => {
      alert("Invitation sent successfully!");
    },
    onError: (err) => {
      alert("Error: " + err.message);
    }
  });

  const [riskFilter, setRiskFilter] = useState<string>("all");

  const filteredClients = clients?.filter(c => 
    (c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    c.type.toLowerCase().includes(searchQuery.toLowerCase())) &&
    (riskFilter === "all" || c.churnRiskLevel === riskFilter)
  );

  const onAddSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    createMutation.mutate({
      name: formData.get("name") as string,
      type: formData.get("type") as string,
      status: formData.get("status") as string,
      monthlyBudget: Number(formData.get("monthlyBudget")),
      contactName: formData.get("contactName") as string,
      contactEmail: formData.get("contactEmail") as string,
      contactPhone: formData.get("contactPhone") as string,
      website: formData.get("website") as string,
      serviceIds: selectedServices,
      billingCycle: formData.get("billingCycle") as string || 'Monthly',
      notes: formData.get("notes") as string,
      providesAdsService: providesAds,
      adSpendBudget: providesAds ? Number(formData.get("adSpendBudget")) : 0,
    });
  };

  const onEditSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedClient) return;
    const formData = new FormData(e.currentTarget);
    updateMutation.mutate({
      id: selectedClient.id,
      name: formData.get("name") as string,
      type: formData.get("type") as string,
      status: formData.get("status") as string,
      monthlyBudget: Number(formData.get("monthlyBudget")),
      contactName: formData.get("contactName") as string,
      contactEmail: formData.get("contactEmail") as string,
      contactPhone: formData.get("contactPhone") as string,
      website: formData.get("website") as string,
      serviceTier: formData.get("serviceTier") as string,
      billingCycle: formData.get("billingCycle") as string,
      notes: formData.get("notes") as string,
      providesAdsService: editProvidesAds,
      adSpendBudget: editProvidesAds ? Number(formData.get("adSpendBudget")) : 0,
    });
  };

  const onDeleteConfirm = () => {
    if (!selectedClient) return;
    deleteMutation.mutate({ id: selectedClient.id });
  };

  const openEditModal = (client: any) => {
    setSelectedClient(client);
    setEditProvidesAds(client.provides_ads_service || false);
    setEditOpen(true);
  };

  const openDeleteModal = (client: any) => {
    setSelectedClient(client);
    setDeleteOpen(true);
  };

  const getInitials = (name: string) => {
    return name.substring(0, 2).toUpperCase();
  };

  const getStatusBadge = (status: string) => {
    if (status === 'Active') {
      return (
        <div className="px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-400 text-xs font-semibold flex items-center gap-1.5">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          Active
        </div>
      );
    }
    if (status === 'Paused') {
      return (
        <div className="px-2.5 py-1 rounded-full bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-400 text-xs font-semibold flex items-center gap-1.5">
          <div className="w-1.5 h-1.5 rounded-full bg-amber-500" />
          Paused
        </div>
      );
    }
    if (status === 'At Risk') {
      return (
        <div className="px-2.5 py-1 rounded-full bg-red-100 dark:bg-red-900/40 text-red-800 dark:text-red-400 text-xs font-semibold flex items-center gap-1.5">
          <div className="w-1.5 h-1.5 rounded-full bg-red-500" />
          At Risk
        </div>
      );
    }
    return (
      <div className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-semibold flex items-center gap-1.5">
        <div className="w-1.5 h-1.5 rounded-full bg-slate-400" />
        {status}
      </div>
    );
  };

  const handleInvite = (client: any) => {
    if (!client.contact_email) {
      alert("Please add a Primary Contact Email to this client first by Editing them.");
      return;
    }
    inviteMutation.mutate({ clientId: client.id, email: client.contact_email });
  };

  const renderClientActions = (client: any) => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="h-8 w-8 rounded-full flex items-center justify-center hover:bg-slate-100 dark:bg-slate-800 text-slate-400 hover:text-slate-600 dark:text-slate-300 transition-colors">
          <MoreHorizontal className="h-4 w-4" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuItem asChild>
          <Link href={`/clients/${client.id}`} className="cursor-pointer text-slate-700 dark:text-slate-200">
            View Details
          </Link>
        </DropdownMenuItem>
        {canManageClients && (
          <>
            <DropdownMenuItem onClick={() => handleInvite(client)} className="cursor-pointer text-brand-blue focus:text-brand-blue focus:bg-blue-50 dark:bg-blue-900/20">
              <Send className="mr-2 h-4 w-4" />
              <span>Invite to Portal</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => openEditModal(client)} className="cursor-pointer">
              <Edit className="mr-2 h-4 w-4 text-slate-500 dark:text-slate-400" />
              <span>Edit Client</span>
            </DropdownMenuItem>
            <DropdownMenuItem className="text-red-600 dark:text-red-400 cursor-pointer focus:text-red-600 dark:text-red-400 focus:bg-red-50 dark:bg-red-900/20" onClick={() => openDeleteModal(client)}>
              <Trash2 className="mr-2 h-4 w-4" />
              <span>Delete</span>
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">Clients</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Manage and track your agency's client portfolio.</p>
        </div>
        
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 bg-white dark:bg-[#0F172A] border-slate-200 dark:border-slate-800" 
              placeholder="Search clients..." 
            />
          </div>

          <Select value={riskFilter} onValueChange={setRiskFilter}>
            <SelectTrigger className="w-[130px] bg-white dark:bg-[#0F172A] border-slate-200 dark:border-slate-800 h-10">
              <SelectValue placeholder="Risk Level" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Risks</SelectItem>
              <SelectItem value="critical">Critical</SelectItem>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="low">Low</SelectItem>
            </SelectContent>
          </Select>

          <div className="flex bg-white dark:bg-[#0F172A] rounded-lg border border-slate-200 dark:border-slate-800 p-1 shadow-sm">
            <button 
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-md transition-all ${viewMode === 'grid' ? 'bg-slate-100 dark:bg-slate-800 text-blue-600 dark:text-blue-400 shadow-sm' : 'text-slate-400 hover:text-slate-600 dark:text-slate-300'}`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button 
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-md transition-all ${viewMode === 'list' ? 'bg-slate-100 dark:bg-slate-800 text-blue-600 dark:text-blue-400 shadow-sm' : 'text-slate-400 hover:text-slate-600 dark:text-slate-300'}`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>

          {canManageClients && (
            <Dialog open={createOpen} onOpenChange={setCreateOpen}>
              <DialogTrigger asChild>
                <Button className="bg-blue-600 hover:bg-blue-700 gap-2 shadow-sm rounded-lg h-10 px-4 text-white">
                  <Plus className="w-4 h-4" />
                  New Client
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Add New Client</DialogTitle>
              </DialogHeader>
              <form onSubmit={onAddSubmit} className="space-y-6 pt-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Client Name *</Label>
                    <Input id="name" name="name" required placeholder="Globex Corp" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="type">Industry / Company Type *</Label>
                    <Input id="type" name="type" required placeholder="e.g., SaaS, Real Estate" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="status">Status</Label>
                    <Select name="status" defaultValue="Active">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Active">Active</SelectItem>
                        <SelectItem value="Paused">Paused</SelectItem>
                        <SelectItem value="At Risk">At Risk</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="monthlyBudget">Revenue / Retainer (â‚¹)</Label>
                    <Input id="monthlyBudget" name="monthlyBudget" type="number" required placeholder="50000" />
                  </div>
                </div>

                <div className="border-t border-slate-100 dark:border-slate-800 pt-4 grid grid-cols-2 gap-4">
                  <div className="space-y-3 col-span-2">
                    <div className="flex items-center space-x-2 bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg border border-blue-100 dark:border-blue-800">
                      <Checkbox 
                        id="providesAds"
                        checked={providesAds}
                        onCheckedChange={(checked) => setProvidesAds(!!checked)}
                      />
                      <Label htmlFor="providesAds" className="text-sm font-semibold cursor-pointer text-blue-900 dark:text-blue-100">Providing Ads Service to this client?</Label>
                    </div>
                  </div>
                  {providesAds && (
                    <div className="space-y-2 col-span-2 sm:col-span-1">
                      <Label htmlFor="adSpendBudget">Monthly Ad Spend Budget (â‚¹)</Label>
                      <Input id="adSpendBudget" name="adSpendBudget" type="number" required placeholder="15000" />
                    </div>
                  )}
                </div>

                <div className="border-t border-slate-100 dark:border-slate-800 pt-4 grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="contactName">Primary Contact Name</Label>
                    <Input id="contactName" name="contactName" placeholder="John Doe" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="contactEmail">Primary Contact Email</Label>
                    <Input id="contactEmail" name="contactEmail" type="email" placeholder="john@example.com" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="contactPhone">Primary Contact Phone</Label>
                    <Input id="contactPhone" name="contactPhone" placeholder="+91 98765 43210" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="website">Website URL</Label>
                    <Input id="website" name="website" placeholder="https://example.com" />
                  </div>
                </div>

                <div className="border-t border-slate-100 dark:border-slate-800 pt-4 grid grid-cols-2 gap-4">
                  <div className="space-y-2 col-span-2 mt-4 mb-2">
                    <Label>Assigned Services</Label>
                    <div className="grid grid-cols-2 gap-3 max-h-[150px] overflow-y-auto border p-3 rounded-md bg-slate-50 dark:bg-slate-900/50">
                      {agencyServices?.length === 0 && <p className="text-sm text-slate-500 dark:text-slate-400">No services configured in Settings.</p>}
                      {agencyServices?.map(svc => (
                        <div key={`svc-${svc.id}`} className="flex items-center space-x-2">
                          <Checkbox 
                            id={`svc-${svc.id}`}
                            checked={selectedServices.includes(svc.id)}
                            onCheckedChange={(checked) => {
                              if (checked) setSelectedServices(p => [...p, svc.id]);
                              else setSelectedServices(p => p.filter(id => id !== svc.id));
                            }}
                          />
                          <Label htmlFor={`svc-${svc.id}`} className="text-sm cursor-pointer">{svc.name}</Label>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="billingCycle">Billing Cycle</Label>
                    <Select name="billingCycle" defaultValue="Monthly">
                      <SelectTrigger>
                        <SelectValue placeholder="Select billing cycle" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Monthly">Monthly</SelectItem>
                        <SelectItem value="Quarterly">Quarterly</SelectItem>
                        <SelectItem value="Annually">Annually</SelectItem>
                        <SelectItem value="One-time">One-time</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="notes">Internal Notes</Label>
                  <textarea 
                    id="notes" 
                    name="notes" 
                    rows={3}
                    className="w-full flex rounded-md border border-slate-200 dark:border-slate-800 bg-transparent px-3 py-2 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
                    placeholder="Notes visible only to your agency team..."
                  ></textarea>
                </div>

                <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white" disabled={createMutation.isPending}>
                  {createMutation.isPending ? "Adding..." : "Add Client"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
          )}
        </div>
      </div>

      {isLoading ? (
        <div className="py-20 text-center text-slate-500 dark:text-slate-400">Loading clients...</div>
      ) : filteredClients === undefined ? (
        <div className="py-20 text-center text-red-500">Failed to load clients.</div>
      ) : clients?.length === 0 ? (
        <EmptyState 
          icon={Users}
          heading="No clients yet"
          subtext="Add your first client to start managing their projects and campaigns."
          buttonText="Add Client"
          onButtonClick={() => setCreateOpen(true)}
        />
      ) : filteredClients?.length === 0 ? (
        <div className="py-20 text-center text-slate-500 dark:text-slate-400">No clients match your search.</div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredClients?.map((client) => {
            const tiers = client.service_tier ? client.service_tier.split(',').map((t: string) => t.trim()).filter(Boolean) : ["Full Stack"];
            const initialColors = ['bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400', 'bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400', 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400', 'bg-purple-100 text-purple-600', 'bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-400'];
            
            return (
              <div key={client.id} className="bg-white dark:bg-[#0F172A] rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden hover:shadow-md transition-shadow group flex flex-col relative">
                <Link href={`/clients/${client.id}`} className="absolute inset-0 z-0"></Link>
                <div className="p-5 flex-1 relative z-10">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-lg bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-lg border border-blue-100">
                        {getInitials(client.name)}
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-900 dark:text-slate-50 text-lg leading-none mb-1 group-hover:text-blue-600 dark:text-blue-400 transition-colors">{client.name}</h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400">{client.type}</p>
                      </div>
                    </div>
                    {getStatusBadge(client.status)}
                  </div>
                  
                  <div className="flex flex-wrap gap-2 mb-6">
                    {tiers.map((tier: string, i: number) => (
                      <span key={i} className="px-2.5 py-1 bg-slate-50 dark:bg-slate-900/50 text-slate-600 dark:text-slate-300 border border-slate-100 dark:border-slate-800 rounded-full text-[10px] font-semibold tracking-wide uppercase">
                        {tier}
                      </span>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 gap-4 mt-auto">
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400 font-semibold mb-1">Active Projects</p>
                      <p className="font-bold text-slate-900 dark:text-slate-50">{client.activeProjectCount || 0}</p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400 font-semibold mb-1">Assigned Team</p>
                      <div className="flex -space-x-2 overflow-hidden">
                        {client.teamMembers && client.teamMembers.length > 0 ? (
                          client.teamMembers.map((member: any, idx: number) => (
                            <div key={member.id} className={`inline-block h-6 w-6 rounded-full ring-2 ring-white flex items-center justify-center text-[10px] font-bold ${initialColors[idx % initialColors.length]}`}>
                              {member.name.charAt(0)}
                            </div>
                          ))
                        ) : (
                          <span className="text-xs text-slate-400">Unassigned</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="px-5 py-4 bg-slate-50 dark:bg-slate-900/50 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between relative z-10">
                  <div>
                    {isOwnerOrAdmin ? (
                      <>
                        <p className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400 font-semibold mb-0.5">Revenue / Retainer</p>
                        <p className="font-bold text-slate-900 dark:text-slate-50">
                          {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(client.monthly_budget || 0)}
                        </p>
                      </>
                    ) : (
                      <p className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400 font-semibold mb-0.5 mt-2">Active Client</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {renderClientActions(client)}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white dark:bg-[#0F172A] rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50 dark:bg-slate-900/50 hover:bg-slate-50 dark:hover:bg-[#1E293B] border-b border-slate-200 dark:border-slate-800">
                <TableHead className="h-12 font-semibold text-slate-600 dark:text-slate-300">Client Name</TableHead>
                <TableHead className="h-12 font-semibold text-slate-600 dark:text-slate-300">Service / Industry</TableHead>
                <TableHead className="h-12 font-semibold text-slate-600 dark:text-slate-300">Contact</TableHead>
                <TableHead className="h-12 font-semibold text-slate-600 dark:text-slate-300">Status</TableHead>
                <TableHead className="h-12 font-semibold text-slate-600 dark:text-slate-300">Risk</TableHead>
                <TableHead className="h-12 font-semibold text-slate-600 dark:text-slate-300 text-right">Revenue / Retainer</TableHead>
                <TableHead className="h-12 w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredClients?.map((client) => (
                <TableRow key={client.id} className="hover:bg-slate-50 dark:hover:bg-[#1E293B]/50 dark:bg-[#0F172A]">
                  <TableCell className="font-medium text-slate-900 dark:text-slate-50">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-xs border border-blue-100">
                        {getInitials(client.name)}
                      </div>
                      <div>
                        <Link href={`/clients/${client.id}`} className="hover:text-blue-600 dark:text-blue-400 transition-colors">
                          {client.name}
                        </Link>
                        {client.website && (
                          <a href={client.website.startsWith('http') ? client.website : `https://${client.website}`} target="_blank" rel="noreferrer" className="block text-xs text-slate-400 font-normal hover:text-blue-600 dark:text-blue-400 hover:underline mt-0.5">
                            {client.website.replace(/^https?:\/\//, '')}
                          </a>
                        )}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-slate-900 dark:text-slate-50 font-medium">{client.service_tier || 'Full Stack'}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">{client.type}</div>
                  </TableCell>
                  <TableCell>
                    <div className="text-slate-900 dark:text-slate-50">{client.contact_name || '-'}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">{client.contact_email || ''}</div>
                  </TableCell>
                  <TableCell>
                    {getStatusBadge(client.status)}
                  </TableCell>
                  <TableCell>
                    {client.churnRiskLevel ? (
                      <Badge variant="outline" className={
                        client.churnRiskLevel === 'critical' ? 'border-red-200 text-red-600' :
                        client.churnRiskLevel === 'high' ? 'border-orange-200 text-orange-600' :
                        client.churnRiskLevel === 'medium' ? 'border-amber-200 text-amber-600' :
                        'border-emerald-200 text-emerald-600'
                      }>
                        {client.churnRiskLevel}
                      </Badge>
                    ) : '-'}
                  </TableCell>
                  <TableCell className="text-right">
                    {isOwnerOrAdmin ? (
                      <>
                        <div className="text-slate-900 dark:text-slate-50 font-medium">
                          {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(client.monthly_budget || 0)}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">{client.billing_cycle || 'Monthly'}</div>
                      </>
                    ) : (
                      <div className="text-xs text-slate-500 dark:text-slate-400">-</div>
                    )}
                  </TableCell>
                  <TableCell>
                    {renderClientActions(client)}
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
            <DialogTitle>Edit Client</DialogTitle>
          </DialogHeader>
          {selectedClient && (
            <form onSubmit={onEditSubmit} className="space-y-6 pt-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-name">Client Name *</Label>
                  <Input id="edit-name" name="name" defaultValue={selectedClient.name} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-type">Industry *</Label>
                  <Input id="edit-type" name="type" defaultValue={selectedClient.type} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-status">Status</Label>
                  <Select name="status" defaultValue={selectedClient.status || "Active"}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Active">Active</SelectItem>
                      <SelectItem value="Paused">Paused</SelectItem>
                      <SelectItem value="At Risk">At Risk</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-monthlyBudget">Revenue / Retainer (â‚¹)</Label>
                  <Input id="edit-monthlyBudget" name="monthlyBudget" type="number" defaultValue={selectedClient.monthly_budget} required />
                </div>
              </div>
              
              <div className="border-t border-slate-100 dark:border-slate-800 pt-4 grid grid-cols-2 gap-4">
                <div className="space-y-3 col-span-2">
                  <div className="flex items-center space-x-2 bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg border border-blue-100 dark:border-blue-800">
                    <Checkbox 
                      id="edit-providesAds"
                      checked={editProvidesAds}
                      onCheckedChange={(checked) => setEditProvidesAds(!!checked)}
                    />
                    <Label htmlFor="edit-providesAds" className="text-sm font-semibold cursor-pointer text-blue-900 dark:text-blue-100">Providing Ads Service to this client?</Label>
                  </div>
                </div>
                {editProvidesAds && (
                  <div className="space-y-2 col-span-2 sm:col-span-1">
                    <Label htmlFor="edit-adSpendBudget">Monthly Ad Spend Budget (â‚¹)</Label>
                    <Input id="edit-adSpendBudget" name="adSpendBudget" type="number" defaultValue={selectedClient.ad_spend_budget} required />
                  </div>
                )}
              </div>

              <div className="border-t border-slate-100 dark:border-slate-800 pt-4 grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-contactName">Primary Contact Name</Label>
                  <Input id="edit-contactName" name="contactName" defaultValue={selectedClient.contact_name || ""} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-contactEmail">Primary Contact Email</Label>
                  <Input id="edit-contactEmail" name="contactEmail" type="email" defaultValue={selectedClient.contact_email || ""} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-contactPhone">Primary Contact Phone</Label>
                  <Input id="edit-contactPhone" name="contactPhone" defaultValue={selectedClient.contact_phone || ""} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-website">Website URL</Label>
                  <Input id="edit-website" name="website" defaultValue={selectedClient.website || ""} />
                </div>
              </div>

              <div className="border-t border-slate-100 dark:border-slate-800 pt-4 grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-serviceTier">Service Tier</Label>
                  <Select name="serviceTier" defaultValue={selectedClient.service_tier || "Full Stack"}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select service tier" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Full Stack">Full Stack</SelectItem>
                      <SelectItem value="SEO">SEO</SelectItem>
                      <SelectItem value="Paid Social">Paid Social</SelectItem>
                      <SelectItem value="Web Design">Web Design</SelectItem>
                      <SelectItem value="Consulting">Consulting</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-billingCycle">Billing Cycle</Label>
                  <Select name="billingCycle" defaultValue={selectedClient.billing_cycle || "Monthly"}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select billing cycle" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Monthly">Monthly</SelectItem>
                      <SelectItem value="Quarterly">Quarterly</SelectItem>
                      <SelectItem value="Annually">Annually</SelectItem>
                      <SelectItem value="One-time">One-time</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-notes">Internal Notes</Label>
                <textarea 
                  id="edit-notes" 
                  name="notes" 
                  rows={3}
                  defaultValue={selectedClient.notes || ""}
                  className="w-full flex rounded-md border border-slate-200 dark:border-slate-800 bg-transparent px-3 py-2 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
                  placeholder="Notes visible only to your agency team..."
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
            <DialogTitle>Delete Client</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Are you sure you want to delete <strong>{selectedClient?.name}</strong>? This action will permanently delete all associated projects and tasks.
            </p>
          </div>
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setDeleteOpen(false)}>Cancel</Button>
            <Button variant="destructive" onClick={onDeleteConfirm} disabled={deleteMutation.isPending}>
              {deleteMutation.isPending ? "Deleting..." : "Yes, Delete"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

    </div>
  );
}
