"use client";

import { useState } from "react";
import { trpc } from "@/lib/trpc/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Clock, Copy, Plus, Settings, X } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";

export default function ApprovalsSettingsPage() {
  const [activeTab, setActiveTab] = useState("templates");
  
  const { data: templates, refetch: refetchTemplates } = trpc.approvals.listTemplates.useQuery();
  const { data: recurring, refetch: refetchRecurring } = trpc.approvals.listRecurring.useQuery();
  const { data: clients } = trpc.clients.list.useQuery();
  const { data: approvals } = trpc.approvals.list.useQuery({});

  // Template Form
  const [isTemplateOpen, setIsTemplateOpen] = useState(false);
  const [tName, setTName] = useState("");
  const [tType, setTType] = useState("Creative");
  const [tDesc, setTDesc] = useState("");
  const [tChecklist, setTChecklist] = useState<string[]>([]);
  const [tChecklistItem, setTChecklistItem] = useState("");

  const addTChecklistItem = () => {
    if (tChecklistItem.trim()) {
      setTChecklist([...tChecklist, tChecklistItem.trim()]);
      setTChecklistItem("");
    }
  };

  const createTemplate = trpc.approvals.createTemplate.useMutation({
    onSuccess: () => {
      setIsTemplateOpen(false);
      refetchTemplates();
      setTName(""); setTDesc(""); setTChecklist([]);
    }
  });

  const handleCreateTemplate = () => {
    createTemplate.mutate({
      name: tName,
      approvalType: tType,
      descriptionTemplate: tDesc,
      checklistItems: tChecklist,
    });
  };

  // Recurring Form
  const [isRecurringOpen, setIsRecurringOpen] = useState(false);
  const [rApprovalId, setRApprovalId] = useState("");
  const [rClientId, setRClientId] = useState("");
  const [rType, setRType] = useState("Monthly");
  const [rNextDate, setRNextDate] = useState("");

  const createRecurring = trpc.approvals.createRecurring.useMutation({
    onSuccess: () => {
      setIsRecurringOpen(false);
      refetchRecurring();
    }
  });

  const handleCreateRecurring = () => {
    createRecurring.mutate({
      approvalId: rApprovalId,
      clientId: rClientId,
      recurrenceType: rType,
      nextDueDate: new Date(rNextDate).toISOString(),
    });
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-50">Approvals Settings</h1>
          <p className="text-slate-500 dark:text-slate-400">Manage reusable templates and automated recurring approvals.</p>
        </div>
        <Link href="/approvals">
          <Button variant="outline">Back to Approvals</Button>
        </Link>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="bg-slate-100/50 dark:bg-slate-800/50 p-1 rounded-lg">
          <TabsTrigger value="templates" className="rounded-md px-6 py-2 data-[state=active]:bg-white dark:bg-[#0F172A] data-[state=active]:shadow-sm">Templates</TabsTrigger>
          <TabsTrigger value="recurring" className="rounded-md px-6 py-2 data-[state=active]:bg-white dark:bg-[#0F172A] data-[state=active]:shadow-sm">Recurring Automations</TabsTrigger>
        </TabsList>

        <TabsContent value="templates" className="pt-6 space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">Approval Templates</h2>
            <Dialog open={isTemplateOpen} onOpenChange={setIsTemplateOpen}>
              <DialogTrigger asChild>
                <Button className="gap-2 bg-blue-600 hover:bg-blue-700 text-white"><Plus className="w-4 h-4"/> New Template</Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                  <DialogTitle>Create Approval Template</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Template Name</label>
                    <Input value={tName} onChange={e => setTName(e.target.value)} placeholder="e.g., Monthly SEO Report" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Approval Type</label>
                    <Select value={tType} onValueChange={setTType}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Creative">Creative / Design</SelectItem>
                        <SelectItem value="Copy">Copy / Content</SelectItem>
                        <SelectItem value="Strategy">Strategy / Plan</SelectItem>
                        <SelectItem value="Report">Analytics / Report</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Pre-filled Description</label>
                    <Textarea value={tDesc} onChange={e => setTDesc(e.target.value)} placeholder="Default description text..." />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Default Checklist</label>
                    <div className="flex gap-2 mb-2">
                      <Input value={tChecklistItem} onChange={e => setTChecklistItem(e.target.value)} placeholder="Add item..." onKeyDown={e => e.key === 'Enter' && addTChecklistItem()} />
                      <Button onClick={addTChecklistItem} type="button" variant="secondary">Add</Button>
                    </div>
                    {tChecklist.map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between bg-slate-50 dark:bg-slate-900/50 px-3 py-2 rounded border border-slate-100 dark:border-slate-800 mb-1">
                        <span className="text-sm">{item}</span>
                        <Button variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={() => setTChecklist(tChecklist.filter((_, i) => i !== idx))}><X className="w-3 h-3 text-red-500"/></Button>
                      </div>
                    ))}
                  </div>
                  <Button onClick={handleCreateTemplate} className="w-full bg-blue-600 hover:bg-blue-700 text-white" disabled={!tName || createTemplate.isPending}>
                    {createTemplate.isPending ? 'Saving...' : 'Save Template'}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {templates?.length === 0 && <p className="text-slate-500 dark:text-slate-400 col-span-full py-8 text-center bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-dashed border-slate-200 dark:border-slate-800">No templates found. Create one to save time!</p>}
            {templates?.map(t => (
              <div key={t.id} className="bg-white dark:bg-[#0F172A] p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-bold text-slate-900 dark:text-slate-50">{t.name}</h3>
                  <span className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded text-[10px] font-bold uppercase">{t.approval_type}</span>
                </div>
                <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-2 flex-1 mb-4">{t.description_template || "No description template."}</p>
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-400 flex items-center justify-between">
                  <span>{(t.checklist_items_json as any[])?.length || 0} checklist items</span>
                  <Link href={`/approvals/new?templateId=${t.id}`}><Button variant="ghost" size="sm" className="h-6 px-2 text-blue-600 dark:text-blue-400">Use Template &rarr;</Button></Link>
                </div>
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="recurring" className="pt-6 space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">Recurring Approvals</h2>
            <Dialog open={isRecurringOpen} onOpenChange={setIsRecurringOpen}>
              <DialogTrigger asChild>
                <Button className="gap-2 bg-purple-600 hover:bg-purple-700 text-white"><Clock className="w-4 h-4"/> New Automation</Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                  <DialogTitle>Create Recurring Automation</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Target Client</label>
                    <Select value={rClientId} onValueChange={setRClientId}>
                      <SelectTrigger><SelectValue placeholder="Select client" /></SelectTrigger>
                      <SelectContent>
                        {clients?.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Approval to Duplicate</label>
                    <Select value={rApprovalId} onValueChange={setRApprovalId}>
                      <SelectTrigger><SelectValue placeholder="Select an existing approval to act as template" /></SelectTrigger>
                      <SelectContent>
                        {approvals?.map(a => <SelectItem key={a.id} value={a.id}>{a.title}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <p className="text-[10px] text-slate-400 mt-1">This approval's description, checklist, and settings will be copied every time.</p>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Recurrence Pattern</label>
                    <Select value={rType} onValueChange={setRType}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Weekly">Weekly</SelectItem>
                        <SelectItem value="Monthly">Monthly</SelectItem>
                        <SelectItem value="Quarterly">Quarterly</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">First Generation Date</label>
                    <Input type="date" value={rNextDate} onChange={e => setRNextDate(e.target.value)} />
                  </div>
                  <Button onClick={handleCreateRecurring} className="w-full bg-purple-600 hover:bg-purple-700 text-white" disabled={!rClientId || !rApprovalId || !rNextDate || createRecurring.isPending}>
                    {createRecurring.isPending ? 'Saving...' : 'Start Automation'}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <div className="bg-white dark:bg-[#0F172A] rounded-xl border border-slate-200 dark:border-slate-800 overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 dark:bg-slate-900/50 text-slate-500 dark:text-slate-400 uppercase text-xs font-semibold border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="px-6 py-4">Original Approval</th>
                  <th className="px-6 py-4">Client</th>
                  <th className="px-6 py-4">Frequency</th>
                  <th className="px-6 py-4">Next Due</th>
                  <th className="px-6 py-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recurring?.length === 0 && (
                  <tr><td colSpan={5} className="px-6 py-8 text-center text-slate-500 dark:text-slate-400">No active automations.</td></tr>
                )}
                {recurring?.map(r => (
                  <tr key={r.id} className="hover:bg-slate-50 dark:hover:bg-[#1E293B]/50 dark:bg-[#0F172A]">
                    <td className="px-6 py-4 font-medium text-slate-900 dark:text-slate-50">{r.approval?.title}</td>
                    <td className="px-6 py-4 text-slate-500 dark:text-slate-400">{r.client?.name}</td>
                    <td className="px-6 py-4">
                      <span className="bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full text-xs font-medium">{r.recurrence_type}</span>
                    </td>
                    <td className="px-6 py-4 text-slate-500 dark:text-slate-400">{format(new Date(r.next_due_date!), "MMM d, yyyy")}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${r.is_active ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'}`}>
                        {r.is_active ? 'Active' : 'Paused'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
