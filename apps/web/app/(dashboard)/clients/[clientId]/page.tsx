"use client";

import { trpc } from "@/lib/trpc/client";
import { useParams } from "next/navigation";
import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Phone, Mail, Globe, MapPin, Edit, ArrowLeft, Building2, Calendar, Info, MoreHorizontal, CheckCircle2, Circle, TrendingUp, Send, UserPlus, Trash2 } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import AutomatedReportsSettings from "./AutomatedReportsSettings";
import ClientFilesTab from "./ClientFilesTab";
import ChurnRiskPanel from "./ChurnRiskPanel";

export default function ClientDetailPage() {
  const params = useParams();
  const clientId = params.clientId as string;
  const { data: clientData, isLoading, refetch } = trpc.clients.getById.useQuery({ id: clientId });
  const [noteText, setNoteText] = useState("");
  
  const [editOpen, setEditOpen] = useState(false);
  const [addContactOpen, setAddContactOpen] = useState(false);
  const [viewContactsOpen, setViewContactsOpen] = useState(false);
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [selectedTeamMembers, setSelectedTeamMembers] = useState<string[]>([]);
  
  const { data: agencyServices } = trpc.services.getAgencyServices.useQuery();
  const { data: teamData } = trpc.team.getAll.useQuery();

  const updateMutation = trpc.clients.update.useMutation({
    onSuccess: () => {
      refetch();
      setNoteText("");
      setEditOpen(false);
    }
  });

  const addContactMutation = trpc.clients.addContact.useMutation({
    onSuccess: () => {
      refetch();
      setAddContactOpen(false);
    }
  });

  const deleteContactMutation = trpc.clients.deleteContact.useMutation({
    onSuccess: () => {
      refetch();
    }
  });

  const handleSendNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientData || !noteText.trim()) return;
    
    const dateStr = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const newNoteFormatted = `${dateStr} (You): ${noteText.trim()}`;
    const updatedNotes = clientData.notes ? `${clientData.notes}\n\n${newNoteFormatted}` : newNoteFormatted;
    
    updateMutation.mutate({
      id: clientData.id,
      name: clientData.name,
      type: clientData.type,
      notes: updatedNotes,
    });
  };

  const onEditSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!clientData) return;
    const formData = new FormData(e.currentTarget);
    updateMutation.mutate({
      id: clientData.id,
      name: formData.get("name") as string,
      type: formData.get("type") as string,
      status: formData.get("status") as string,
      monthlyBudget: Number(formData.get("monthlyBudget")),
      contactName: formData.get("contactName") as string,
      contactEmail: formData.get("contactEmail") as string,
      contactPhone: formData.get("contactPhone") as string,
      website: formData.get("website") as string,
      serviceIds: selectedServices,
      teamMemberIds: selectedTeamMembers,
      billingCycle: formData.get("billingCycle") as string,
      notes: clientData.notes || undefined, // Preserve existing notes
    });
  };

  const onAddContactSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!clientData) return;
    const formData = new FormData(e.currentTarget);
    addContactMutation.mutate({
      clientId: clientData.id,
      name: formData.get("contactName") as string,
      email: formData.get("contactEmail") as string,
      phone: formData.get("contactPhone") as string,
      role: formData.get("contactRole") as string,
    });
  };

  if (isLoading) {
    return <div className="py-20 text-center text-slate-500 dark:text-slate-400">Loading client details...</div>;
  }

  if (!clientData) {
    return <div className="py-20 text-center text-red-500">Client not found.</div>;
  }

  const renderStatusBadge = (status: string) => {
    if (status === 'Active') return <Badge className="bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-900/40 border-none font-bold text-xs tracking-wide shadow-none px-2 py-0.5">Active</Badge>;
    if (status === 'Paused') return <Badge className="bg-amber-100 dark:bg-amber-900/40 text-amber-700 hover:bg-amber-100 dark:bg-amber-900/40 border-none font-bold text-xs tracking-wide shadow-none px-2 py-0.5">Paused</Badge>;
    if (status === 'At Risk') return <Badge className="bg-red-100 dark:bg-red-900/40 text-red-700 hover:bg-red-100 dark:bg-red-900/40 border-none font-bold text-xs tracking-wide shadow-none px-2 py-0.5">At Risk</Badge>;
    return <Badge variant="secondary" className="shadow-none">{status}</Badge>;
  };

  const getInitials = (name: string) => {
    return name.substring(0, 1).toUpperCase();
  };

  const contacts = (clientData.contacts || []).map((c: any) => ({
    id: c.id,
    name: c.name,
    role: c.role || "Contact",
    email: c.email,
    phone: c.phone,
    color: "bg-cyan-100 text-cyan-600"
  }));

  const parsedNotes = clientData.notes ? clientData.notes.split('\n\n').filter(Boolean) : [];

  return (
    <div className="space-y-6 max-w-[1200px] mx-auto pb-20">
      
      {/* Top Profile Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-xl bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-3xl shadow-sm">
            {getInitials(clientData.name)}
          </div>
          <div>
            <div className="flex items-center gap-3 mb-1.5">
              <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">{clientData.name}</h1>
              {renderStatusBadge(clientData.computedStatus)}
            </div>
            <div className="flex flex-wrap items-center gap-4 text-sm font-medium text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1.5"><Building2 className="w-4 h-4 text-slate-400" /> {clientData.type}</span>
              <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4 text-slate-400" /> Global</span>
              <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4 text-slate-400" /> Client since {new Date(clientData.created_at || "").getFullYear()}</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" className="border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 font-medium" onClick={() => setAddContactOpen(true)}>
            <UserPlus className="w-4 h-4 mr-2" /> Add Contact
          </Button>
          <Button className="bg-blue-600 hover:bg-blue-700 text-white font-medium" onClick={() => {
            setSelectedServices(clientData.services?.map((s: any) => s.service_id) || []);
            setSelectedTeamMembers(clientData.assignedTeamMembers?.map((m: any) => m.id) || []);
            setEditOpen(true);
          }}>
            <Edit className="w-4 h-4 mr-2" /> Edit Client
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column (Span 2) */}
        <div className="lg:col-span-2 space-y-6">
          <ChurnRiskPanel clientId={clientId} />
          
          {/* Client Overview Card */}
          <Card className="border border-slate-200 dark:border-slate-800 shadow-sm rounded-xl bg-white dark:bg-[#0F172A] overflow-hidden">
            <CardHeader className="border-b border-slate-100 dark:border-slate-800 pb-4 pt-5 px-6">
              <CardTitle className="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <Info className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                Client Overview
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                
                {/* Key Contacts */}
                <div>
                  <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-4">Key Contacts</h3>
                  <div className="space-y-4">
                    {contacts.map((contact, i) => (
                      <div key={i} className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${contact.color}`}>
                          {getInitials(contact.name)}
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 dark:text-slate-50 text-sm">{contact.name}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">{contact.role}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <button onClick={() => setViewContactsOpen(true)} className="text-sm font-bold text-blue-600 dark:text-blue-400 hover:text-blue-700 mt-5 flex items-center gap-1 transition-colors">
                    View all contacts <ArrowLeft className="w-3.5 h-3.5 rotate-180" />
                  </button>
                </div>

                {/* Assigned Team Members */}
                <div>
                  <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-4">Assigned Team</h3>
                  <div className="space-y-4">
                    {clientData.assignedTeamMembers?.length > 0 ? (
                      clientData.assignedTeamMembers.map((member: any) => (
                        <div key={member.id} className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-bold text-xs text-slate-600 dark:text-slate-300">
                            {getInitials(member.name)}
                          </div>
                          <p className="font-bold text-slate-900 dark:text-slate-50 text-sm">{member.name}</p>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-slate-500 dark:text-slate-400">No team members assigned.</p>
                    )}
                  </div>
                </div>

              </div>
            </CardContent>
          </Card>

          {/* Projects / Approvals Tabs */}
          <Card className="border border-slate-200 dark:border-slate-800 shadow-sm rounded-xl bg-white dark:bg-[#0F172A] overflow-hidden">
            <Tabs defaultValue="active-projects" className="w-full">
              <div className="border-b border-slate-100 dark:border-slate-800 px-2 pt-2">
                <TabsList className="bg-transparent h-12 w-full justify-start gap-6">
                  <TabsTrigger 
                    value="active-projects" 
                    className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-blue-600 data-[state=active]:text-blue-600 dark:text-blue-400 text-slate-500 dark:text-slate-400 font-bold rounded-none px-1 py-3"
                  >
                    Active Projects
                  </TabsTrigger>
                  <TabsTrigger 
                    value="pending-approvals" 
                    className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-blue-600 data-[state=active]:text-blue-600 dark:text-blue-400 text-slate-500 dark:text-slate-400 font-bold rounded-none px-1 py-3"
                  >
                    Pending Approvals
                  </TabsTrigger>
                  <TabsTrigger 
                    value="recent-reports" 
                    className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-blue-600 data-[state=active]:text-blue-600 dark:text-blue-400 text-slate-500 dark:text-slate-400 font-bold rounded-none px-1 py-3"
                  >
                    Automated Reports
                  </TabsTrigger>
                  <TabsTrigger 
                    value="client-files" 
                    className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-blue-600 data-[state=active]:text-blue-600 dark:text-blue-400 text-slate-500 dark:text-slate-400 font-bold rounded-none px-1 py-3"
                  >
                    Files
                  </TabsTrigger>
                </TabsList>
              </div>
              
              <TabsContent value="active-projects" className="p-6 outline-none m-0">
                <div className="space-y-4">
                  {clientData.projects.length === 0 ? (
                    <p className="text-center text-slate-500 dark:text-slate-400 py-4 text-sm font-medium">No active projects right now.</p>
                  ) : (
                    clientData.projects.filter((p: any) => p.status === 'Active').map((project: any, i: number) => {
                      const progress = i === 0 ? 75 : i === 1 ? 100 : 20;
                      const progressColor = progress === 100 ? "bg-emerald-700" : "bg-blue-600";
                      
                      return (
                        <div key={project.id} className="border border-slate-200 dark:border-slate-800 rounded-lg p-4 flex items-center justify-between hover:border-slate-300 dark:border-slate-700 hover:shadow-sm transition-all cursor-pointer group">
                          <div>
                            <h4 className="font-bold text-slate-900 dark:text-slate-50 text-sm mb-1">{project.name}</h4>
                            <div className="flex items-center text-xs font-medium text-slate-500 dark:text-slate-400 gap-1.5">
                              <Calendar className="w-3.5 h-3.5" /> 
                              Due {project.end_date ? new Date(project.end_date).toLocaleDateString('en-US', {month: 'short', day: 'numeric'}) : 'Ongoing'}
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-6">
                            <div className="flex items-center gap-3 w-40">
                              <div className="flex-1 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                <div className={`h-full ${progressColor} rounded-full`} style={{ width: `${progress}%` }}></div>
                              </div>
                              <span className="text-xs font-bold text-slate-700 dark:text-slate-200 w-8">{progress}%</span>
                            </div>
                            <ArrowLeft className="w-4 h-4 text-slate-300 rotate-180 group-hover:text-blue-600 dark:text-blue-400 transition-colors" />
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </TabsContent>
              
              <TabsContent value="pending-approvals" className="p-6 outline-none m-0">
                <p className="text-center text-slate-500 dark:text-slate-400 py-4 text-sm font-medium">No pending approvals.</p>
              </TabsContent>

              <TabsContent value="recent-reports" className="p-6 outline-none m-0">
                <AutomatedReportsSettings clientId={clientId} clientContacts={clientData.contacts || []} />
              </TabsContent>

              <TabsContent value="client-files" className="p-6 outline-none m-0">
                <ClientFilesTab clientId={clientId} />
              </TabsContent>
            </Tabs>
          </Card>

        </div>

        {/* Right Column (Span 1) */}
        <div className="lg:col-span-1 space-y-6">
          
          {/* Internal Notes */}
          <Card className="border border-slate-200 dark:border-slate-800 shadow-sm rounded-xl bg-white dark:bg-[#0F172A] overflow-hidden flex flex-col h-[500px]">
            <CardHeader className="border-b border-slate-100 dark:border-slate-800 pb-4 pt-5 px-6">
              <CardTitle className="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <div className="w-5 h-5 bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 rounded flex items-center justify-center">
                  <Info className="w-3.5 h-3.5" />
                </div>
                Internal Notes
              </CardTitle>
            </CardHeader>
            
            <CardContent className="p-6 flex-1 overflow-y-auto bg-slate-50/50 dark:bg-[#0F172A]">
              {parsedNotes.length === 0 ? (
                <p className="text-xs text-slate-400 text-center font-medium mt-10">No internal notes yet.</p>
              ) : (
                <div className="space-y-4">
                  {parsedNotes.map((note, i) => {
                    const match = note.match(/^([\s\S]+?\):)\s*([\s\S]+)$/);
                    if (match) {
                      return (
                        <div key={i} className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-lg p-4 shadow-sm">
                          <span className="text-xs font-bold text-slate-900 dark:text-slate-50 block mb-1">{match[1]}</span>
                          <p className="text-sm text-slate-700 dark:text-slate-200 font-medium leading-relaxed">{match[2]}</p>
                        </div>
                      );
                    }
                    return (
                      <div key={i} className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-lg p-4 shadow-sm">
                        <p className="text-sm text-slate-700 dark:text-slate-200 font-medium leading-relaxed">{note}</p>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>

            <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-[#0F172A]">
              <form onSubmit={handleSendNote} className="relative">
                <textarea 
                  className="w-full bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-lg py-3 pl-3 pr-12 text-sm font-medium text-slate-700 dark:text-slate-200 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-600 resize-none"
                  rows={2}
                  placeholder="Type a note..."
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendNote(e);
                    }
                  }}
                ></textarea>
                <button 
                  type="submit" 
                  disabled={updateMutation.isPending || !noteText.trim()}
                  className="absolute right-2 bottom-2 w-8 h-8 bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 hover:bg-blue-200 rounded flex items-center justify-center transition-colors disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </Card>

        </div>
      </div>

      {/* Edit Client Dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Client</DialogTitle>
          </DialogHeader>
          <form onSubmit={onEditSubmit} className="space-y-6 pt-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-name">Client Name *</Label>
                <Input id="edit-name" name="name" defaultValue={clientData.name} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-type">Industry *</Label>
                <Input id="edit-type" name="type" defaultValue={clientData.type} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-status">Status</Label>
                <Select name="status" defaultValue={clientData.status || "Active"}>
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
                <Label htmlFor="edit-monthlyBudget">Monthly Ad Budget (₹)</Label>
                <Input id="edit-monthlyBudget" name="monthlyBudget" type="number" defaultValue={clientData.monthly_budget || 0} required />
              </div>
            </div>
            
            <div className="border-t border-slate-100 dark:border-slate-800 pt-4 grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-contactName">Primary Contact Name</Label>
                <Input id="edit-contactName" name="contactName" defaultValue={clientData.contact_name || ""} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-contactEmail">Primary Contact Email</Label>
                <Input id="edit-contactEmail" name="contactEmail" type="email" defaultValue={clientData.contact_email || ""} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-contactPhone">Primary Contact Phone</Label>
                <Input id="edit-contactPhone" name="contactPhone" defaultValue={clientData.contact_phone || ""} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-website">Website URL</Label>
                <Input id="edit-website" name="website" defaultValue={clientData.website || ""} />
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
                        id={`edit-svc-${svc.id}`}
                        checked={selectedServices.includes(svc.id)}
                        onCheckedChange={(checked) => {
                          if (checked) setSelectedServices(p => [...p, svc.id]);
                          else setSelectedServices(p => p.filter(id => id !== svc.id));
                        }}
                      />
                      <Label htmlFor={`edit-svc-${svc.id}`} className="text-sm cursor-pointer">{svc.name}</Label>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2 col-span-2 mt-2 mb-2">
                <Label>Assigned Team Members</Label>
                <div className="grid grid-cols-2 gap-3 max-h-[150px] overflow-y-auto border p-3 rounded-md bg-slate-50 dark:bg-slate-900/50">
                  {teamData?.length === 0 && <p className="text-sm text-slate-500 dark:text-slate-400">No team members found.</p>}
                  {teamData?.map(t => (
                    <div key={`team-${t.user.id}`} className="flex items-center space-x-2">
                      <Checkbox 
                        id={`edit-team-${t.user.id}`}
                        checked={selectedTeamMembers.includes(t.user.id)}
                        onCheckedChange={(checked) => {
                          if (checked) setSelectedTeamMembers(p => [...p, t.user.id]);
                          else setSelectedTeamMembers(p => p.filter(id => id !== t.user.id));
                        }}
                      />
                      <Label htmlFor={`edit-team-${t.user.id}`} className="text-sm cursor-pointer">{t.user.name}</Label>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="edit-billingCycle">Billing Cycle</Label>
                <Select name="billingCycle" defaultValue={clientData.billing_cycle || "Monthly"}>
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

            <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white" disabled={updateMutation.isPending}>
              {updateMutation.isPending ? "Saving..." : "Save Changes"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* Add Contact Dialog */}
      <Dialog open={addContactOpen} onOpenChange={setAddContactOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add New Contact</DialogTitle>
          </DialogHeader>
          <form onSubmit={onAddContactSubmit} className="space-y-6 pt-4">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="contactName">Full Name *</Label>
                <Input id="contactName" name="contactName" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contactRole">Role / Job Title</Label>
                <Input id="contactRole" name="contactRole" placeholder="e.g. Marketing Director" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contactEmail">Email Address</Label>
                <Input id="contactEmail" name="contactEmail" type="email" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contactPhone">Phone Number</Label>
                <Input id="contactPhone" name="contactPhone" />
              </div>
            </div>
            <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white" disabled={addContactMutation.isPending}>
              {addContactMutation.isPending ? "Adding..." : "Add Contact"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* View Contacts Dialog */}
      <Dialog open={viewContactsOpen} onOpenChange={setViewContactsOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>All Contacts</DialogTitle>
          </DialogHeader>
          <div className="py-4 space-y-4">
            {contacts.length === 0 ? (
              <p className="text-slate-500 dark:text-slate-400 text-sm text-center">No contacts available.</p>
            ) : (
              contacts.map((contact: any, i: number) => (
                <div key={contact.id} className="flex items-center justify-between gap-4 border border-slate-200 dark:border-slate-800 rounded-lg p-4">
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg ${contact.color}`}>
                      {getInitials(contact.name)}
                    </div>
                    <div>
                      <p className="font-bold text-slate-900 dark:text-slate-50">{contact.name}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mb-1">{contact.role}</p>
                      {contact.email && <p className="text-sm text-slate-600 dark:text-slate-300 flex items-center gap-1.5"><Mail className="w-3.5 h-3.5 text-slate-400" /> {contact.email}</p>}
                      {contact.phone && <p className="text-sm text-slate-600 dark:text-slate-300 flex items-center gap-1.5 mt-0.5"><Phone className="w-3.5 h-3.5 text-slate-400" /> {contact.phone}</p>}
                    </div>
                  </div>
                  <Button variant="ghost" size="icon" className="text-red-500 hover:text-red-700 hover:bg-red-50 dark:bg-red-900/20" onClick={() => deleteContactMutation.mutate({ id: contact.id })}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))
            )}
            
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end">
              <Button onClick={() => { setViewContactsOpen(false); setAddContactOpen(true); }} className="bg-blue-600 hover:bg-blue-700 text-white">
                <UserPlus className="w-4 h-4 mr-2" /> Add/Edit Contact
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

    </div>
  );
}
