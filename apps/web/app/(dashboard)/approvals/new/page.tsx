"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, UploadCloud, X, Plus } from "lucide-react";
import Link from "next/link";
// We would ideally import a Supabase upload helper here or do it directly
import { supabase } from "@/lib/supabase";

export default function NewApprovalPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Queries
  const { data: clients } = trpc.clients.list.useQuery();
  const { data: team } = trpc.team.getAll.useQuery();
  const { data: templates } = trpc.approvals.listTemplates.useQuery();

  // Form State
  const [selectedTemplateId, setSelectedTemplateId] = useState("none");
  const [title, setTitle] = useState("");
  const [clientId, setClientId] = useState("");
  const [type, setType] = useState("");
  const [priority, setPriority] = useState("Normal");
  const [internalReviewerId, setInternalReviewerId] = useState("");
  const [description, setDescription] = useState("");
  const [skipInternal, setSkipInternal] = useState(false);
  const [checklist, setChecklist] = useState<string[]>([]);
  const [checklistItem, setChecklistItem] = useState("");
  const [files, setFiles] = useState<File[]>([]); 

  // Add checklist item
  const addChecklistItem = () => {
    if (checklistItem.trim()) {
      setChecklist([...checklist, checklistItem.trim()]);
      setChecklistItem("");
    }
  };

  const handleTemplateChange = (id: string) => {
    setSelectedTemplateId(id);
    if (id === "none") return;
    const t = templates?.find(t => t.id === id);
    if (t) {
      setTitle(t.name);
      setType(t.approval_type);
      if (t.description_template) setDescription(t.description_template);
      if (t.checklist_items_json) setChecklist(t.checklist_items_json as string[]);
    }
  };

  const createApproval = trpc.approvals.create.useMutation({
    onSuccess: (data) => {
      router.push(`/approvals/${data.id}`);
    },
    onError: (err) => {
      console.error(err);
      alert("Failed to create approval");
      setIsSubmitting(false);
    }
  });

  const getUploadUrl = trpc.approvals.getUploadUrl.useMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !clientId || !type) return alert("Please fill required fields");

    setIsSubmitting(true);
    
    try {
      const uploadedFiles = [];
      for (const file of files) {
        const fileExt = file.name.split('.').pop();
        const fileName = `${Math.random().toString(36).substring(2, 15)}_${Date.now()}.${fileExt}`;
        const filePath = `${clientId}/${fileName}`;

        // Bypassing RLS by generating a signed upload URL via the backend
        const { signedUrl, token, filePath: actualPath } = await getUploadUrl.mutateAsync({ filePath });

        const { error: uploadError } = await supabase.storage
          .from('approvals')
          .uploadToSignedUrl(actualPath, token, file);
          
        if (uploadError) {
          console.error("Upload Error:", uploadError);
          alert(`Failed to upload ${file.name}: ${uploadError.message}.`);
          setIsSubmitting(false);
          return;
        }

        uploadedFiles.push({
          fileName: file.name,
          fileType: file.type || "application/octet-stream",
          fileSize: file.size,
          fileUrl: actualPath
        });
      }

      createApproval.mutate({
        title,
        clientId,
        type,
        priority,
        internalReviewerId: internalReviewerId || undefined,
        description,
        skipInternalReview: skipInternal,
        files: uploadedFiles,
        checklist
      });
    } catch (err) {
      console.error(err);
      alert("An unexpected error occurred during submission.");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      <div className="flex items-center gap-4">
        <Link href="/approvals">
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <ArrowLeft className="w-4 h-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">New Approval</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Submit creative work for review and approval.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Step 1: Basic Details */}
        <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm p-6 space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">Step 1: Basic Details</h2>
            {templates && templates.length > 0 && (
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Start from Template:</span>
                <Select value={selectedTemplateId} onValueChange={handleTemplateChange}>
                  <SelectTrigger className="w-[200px] h-8 bg-slate-50 dark:bg-slate-900/50">
                    <SelectValue placeholder="Select template..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None (Blank)</SelectItem>
                    {templates.map(t => (
                      <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
          
          <div className="space-y-2">
            <Label>Approval Title <span className="text-red-500">*</span></Label>
            <Input required value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. June Week 2 Instagram Posts" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label>Client <span className="text-red-500">*</span></Label>
              <Select value={clientId} onValueChange={setClientId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select client..." />
                </SelectTrigger>
                <SelectContent>
                  {clients?.map(c => (
                    <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label>Approval Type <span className="text-red-500">*</span></Label>
              <Select value={type} onValueChange={setType}>
                <SelectTrigger>
                  <SelectValue placeholder="Select type..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Social Media Post">Social Media Post</SelectItem>
                  <SelectItem value="Ad Creative (Static)">Ad Creative (Static)</SelectItem>
                  <SelectItem value="Ad Creative (Video)">Ad Creative (Video)</SelectItem>
                  <SelectItem value="Website Page">Website Page</SelectItem>
                  <SelectItem value="Custom">Custom</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Priority</Label>
              <Select value={priority} onValueChange={setPriority}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Low">Low</SelectItem>
                  <SelectItem value="Normal">Normal</SelectItem>
                  <SelectItem value="High">High</SelectItem>
                  <SelectItem value="Urgent">Urgent</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Internal Reviewer (Optional)</Label>
              <Select value={internalReviewerId} onValueChange={setInternalReviewerId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select reviewer..." />
                </SelectTrigger>
                <SelectContent>
                  {team?.map(t => (
                    <SelectItem key={t.user.id} value={t.user.id}>{t.user.name} ({t.user.role})</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Description / Client Brief</Label>
            <Textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Provide context or instructions for the reviewer..." className="min-h-[100px]" />
          </div>
        </div>

        {/* Step 2: File Upload */}
        <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm p-6 space-y-6">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">Step 2: Files</h2>
          
          <div 
            onClick={() => document.getElementById('file-upload')?.click()}
            className="border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl p-8 flex flex-col items-center justify-center text-center bg-slate-50 dark:bg-slate-900/50 hover:bg-slate-100 dark:bg-slate-800 transition-colors cursor-pointer"
          >
            <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-full mb-3">
              <UploadCloud className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <p className="text-sm font-medium text-slate-700 dark:text-slate-200">Click to upload or drag and drop</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Images, Videos, PDFs (Max 500MB)</p>
            <Input 
              id="file-upload" 
              type="file" 
              multiple 
              className="hidden" 
              onChange={(e) => {
                if (e.target.files) {
                  const newFiles = Array.from(e.target.files);
                  setFiles([...files, ...newFiles]);
                }
              }}
            />
          </div>

          {/* Dummy files for UI demo */}
          {files.length > 0 && (
             <div className="space-y-2">
               {files.map((f, i) => (
                 <div key={i} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800 rounded-lg">
                    <span className="text-sm font-medium">{f.name}</span>
                    <Button variant="ghost" size="sm" onClick={() => setFiles(files.filter((_, idx) => idx !== i))}><X className="w-4 h-4"/></Button>
                 </div>
               ))}
             </div>
          )}
        </div>

        {/* Step 3: Checklist */}
        <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm p-6 space-y-6">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">Step 3: Review Checklist (Optional)</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 -mt-4">Items the client must explicitly confirm.</p>
          
          <div className="flex gap-2">
            <Input value={checklistItem} onChange={e => setChecklistItem(e.target.value)} placeholder="e.g. Please confirm the phone number is correct" onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addChecklistItem())} />
            <Button type="button" onClick={addChecklistItem} variant="outline"><Plus className="w-4 h-4"/></Button>
          </div>

          {checklist.length > 0 && (
            <div className="space-y-2 mt-4">
              {checklist.map((item, i) => (
                <div key={i} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800 rounded-lg">
                  <span className="text-sm text-slate-700 dark:text-slate-200">{item}</span>
                  <Button type="button" variant="ghost" size="sm" onClick={() => setChecklist(checklist.filter((_, idx) => idx !== i))}><X className="w-4 h-4 text-slate-400"/></Button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Step 4: Settings */}
        <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm p-6 space-y-6">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">Step 4: Settings</h2>
          
          <div className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-800">
            <div>
              <p className="font-medium text-sm text-slate-900 dark:text-slate-50">Skip Internal Review</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Send directly to client after submission</p>
            </div>
            <Switch checked={skipInternal} onCheckedChange={setSkipInternal} />
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
          <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
          <Button type="submit" disabled={isSubmitting || !title || !clientId || !type} className="bg-blue-600 hover:bg-blue-700 text-white">
            {isSubmitting ? "Submitting..." : (skipInternal ? "Submit & Send to Client" : "Submit for Internal Review")}
          </Button>
        </div>
      </form>
    </div>
  );
}
