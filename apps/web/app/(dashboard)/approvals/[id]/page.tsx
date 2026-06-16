"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, CheckCircle2, MessageSquare, Clock, Settings, FileText, UploadCloud, XCircle, ChevronLeft, ChevronRight, Pin, Lock } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { supabase } from "@/lib/supabase";

export default function ApprovalDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const router = useRouter();

  const [activeTab, setActiveTab] = useState("comments");
  const [commentText, setCommentText] = useState("");
  const [isInternalComment, setIsInternalComment] = useState(false);
  const [activeVersionIndex, setActiveVersionIndex] = useState(0);

  const { data: approval, isLoading, refetch } = trpc.approvals.getById.useQuery({ id });
  
  const addComment = trpc.approvals.addComment.useMutation({
    onSuccess: () => {
      setCommentText("");
      refetch();
    }
  });

  const changeStatus = trpc.approvals.changeStatus.useMutation({
    onSuccess: () => refetch(),
    onError: (err) => alert(err.message)
  });

  const getUploadUrl = trpc.approvals.getUploadUrl.useMutation();
  const [isUploadingVersion, setIsUploadingVersion] = useState(false);

  const uploadNewVersion = trpc.approvals.uploadNewVersion.useMutation({
    onSuccess: () => {
      refetch();
      setIsUploadingVersion(false);
      setActiveTab("versions");
      setActiveVersionIndex(0); // Show newest
    },
    onError: (err) => {
      alert("Failed to upload version: " + err.message);
      setIsUploadingVersion(false);
    }
  });

  const handleNewVersionUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0 || !approval) return;
    setIsUploadingVersion(true);

    try {
      const filesToUpload = Array.from(e.target.files);
      const uploadedFiles = [];

      for (const file of filesToUpload) {
        const fileExt = file.name.split('.').pop();
        const fileName = `${Math.random().toString(36).substring(2, 15)}_${Date.now()}.${fileExt}`;
        const filePath = `${approval.client_id}/${fileName}`;

        const { signedUrl, token, filePath: actualPath } = await getUploadUrl.mutateAsync({ filePath });

        const { error: uploadError } = await supabase.storage
          .from('approvals')
          .uploadToSignedUrl(actualPath, token, file);
          
        if (uploadError) throw new Error(`Upload failed for ${file.name}: ${uploadError.message}`);

        uploadedFiles.push({
          fileName: file.name,
          fileType: file.type || "application/octet-stream",
          fileSize: file.size,
          fileUrl: actualPath
        });
      }

      uploadNewVersion.mutate({
        approvalId: id,
        files: uploadedFiles
      });
    } catch (err: any) {
      alert(err.message || "An unexpected error occurred during upload.");
      setIsUploadingVersion(false);
    }
  };

  if (isLoading) return <div className="p-8 text-center text-slate-500 dark:text-slate-400">Loading approval details...</div>;
  if (!approval) return <div className="p-8 text-center text-red-500">Approval not found</div>;

  const currentFiles = approval.files.filter(f => f.version_id === approval.versions[activeVersionIndex]?.id);

  const handleAddComment = () => {
    if (!commentText.trim()) return;
    addComment.mutate({
      approvalId: id,
      commentText,
      isInternal: isInternalComment
    });
  };

  const statusColors: Record<string, string> = {
    "Draft": "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300",
    "Internal Review": "bg-purple-100 text-purple-700",
    "Sent to Client": "bg-blue-100 dark:bg-blue-900/40 text-blue-700",
    "Client Reviewing": "bg-amber-100 dark:bg-amber-900/40 text-amber-700",
    "Changes Requested": "bg-red-100 dark:bg-red-900/40 text-red-700",
    "Approved": "bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700"
  };

  return (
    <div className="h-[calc(100vh-80px)] flex flex-col -m-6 animate-in fade-in duration-500">
      {/* Top Navigation Bar */}
      <div className="h-16 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] flex items-center justify-between px-6 shrink-0">
        <div className="flex items-center gap-4">
          <Link href="/approvals">
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div className="flex items-center gap-3">
            <h1 className="font-semibold text-slate-900 dark:text-slate-50">{approval.title}</h1>
            <span className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${statusColors[approval.status] || "bg-slate-100 dark:bg-slate-800"}`}>
              {approval.status}
            </span>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          {approval.status !== "Approved" && (
            <>
               <Button 
                onClick={() => changeStatus.mutate({ approvalId: id, status: "Sent to Client" })}
                variant="outline" 
                className="text-blue-600 dark:text-blue-400 border-blue-200 hover:bg-blue-50 dark:bg-blue-900/20"
               >
                Send to Client
               </Button>
               <Button 
                onClick={() => changeStatus.mutate({ approvalId: id, status: "Approved" })}
                className="bg-emerald-600 hover:bg-emerald-700 text-white"
               >
                Approve Internally
               </Button>
            </>
          )}
        </div>
      </div>

      {/* Main Split Layout */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* Left Column: Media Viewer */}
        <div className="flex-1 bg-slate-50 dark:bg-slate-900/50 flex flex-col relative border-r border-slate-200 dark:border-slate-800">
          
          {/* Media Toolbar */}
          <div className="h-12 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A]/50 backdrop-blur-sm flex items-center justify-between px-4">
            <div className="flex items-center gap-2">
               {approval.versions.length > 1 && (
                 <div className="flex items-center bg-slate-100 dark:bg-slate-800 rounded-md p-1">
                   <Button variant="ghost" size="sm" className="h-6 px-2 text-xs" onClick={() => setActiveVersionIndex(Math.min(activeVersionIndex + 1, approval.versions.length - 1))}>Older</Button>
                   <span className="text-xs font-medium px-2">v{approval.versions[activeVersionIndex]?.version_number}</span>
                   <Button variant="ghost" size="sm" className="h-6 px-2 text-xs" onClick={() => setActiveVersionIndex(Math.max(activeVersionIndex - 1, 0))}>Newer</Button>
                 </div>
               )}
            </div>
            <div className="flex items-center gap-2">
               <Button variant="outline" size="sm" className="h-8 text-xs gap-1">
                 <Pin className="w-3 h-3" /> Drop Pin
               </Button>
            </div>
          </div>

          <div className="flex-1 overflow-auto p-8 flex flex-col items-center gap-12">
             {currentFiles.length === 0 ? (
               <div className="text-slate-400 text-sm my-auto">No files in this version</div>
             ) : (
               currentFiles.map((file, idx) => (
                 <div key={file.id || idx} className="relative group max-w-full flex-shrink-0">
                   {file.file_type?.startsWith('image/') && file.signed_url ? (
                     <img src={file.signed_url} alt={file.file_name} className="max-w-full max-h-[800px] object-contain rounded-lg shadow-lg border border-slate-200 dark:border-slate-800" />
                   ) : (
                     <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-lg rounded-lg overflow-hidden flex items-center justify-center w-[600px] h-[400px] max-w-full">
                        <div className="text-center px-4">
                          <FileText className="w-12 h-12 text-slate-300 mx-auto mb-2" />
                          <p className="text-slate-500 dark:text-slate-400 font-medium truncate max-w-[500px]">{file.file_name}</p>
                          <p className="text-slate-400 text-xs mt-1">Preview not available</p>
                        </div>
                     </div>
                   )}
                 </div>
               ))
             )}
          </div>
        </div>

        {/* Right Column: Sidebar */}
        <div className="w-[400px] bg-white dark:bg-[#0F172A] flex flex-col shrink-0">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col w-full h-full">
            <TabsList className="w-full justify-start h-12 rounded-none border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-[#0F172A] p-0 px-2 gap-4">
              <TabsTrigger value="overview" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-blue-600 rounded-none px-2 text-xs uppercase tracking-wider font-semibold">Overview</TabsTrigger>
              <TabsTrigger value="comments" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-blue-600 rounded-none px-2 text-xs uppercase tracking-wider font-semibold">
                Comments ({approval.comments.length})
              </TabsTrigger>
              <TabsTrigger value="activity" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-blue-600 rounded-none px-2 text-xs uppercase tracking-wider font-semibold">Activity</TabsTrigger>
              <TabsTrigger value="versions" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-blue-600 rounded-none px-2 text-xs uppercase tracking-wider font-semibold">Versions</TabsTrigger>
            </TabsList>

            <div className="flex-1 overflow-hidden relative">
              {/* Overview Tab */}
              <TabsContent value="overview" className="p-4 space-y-6 m-0 border-0 h-full overflow-y-auto">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-50 mb-2">Description</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 whitespace-pre-wrap">{approval.description || "No description provided."}</p>
                </div>
                
                {approval.checklist.length > 0 && (
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-50 mb-3">Review Checklist</h3>
                    <div className="space-y-3">
                      {approval.checklist.map(item => (
                        <div key={item.id} className="flex items-start gap-2">
                           <Checkbox id={item.id} checked={item.is_checked} disabled />
                           <label htmlFor={item.id} className="text-sm text-slate-700 dark:text-slate-200 leading-tight pt-0.5">{item.item_text}</label>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-lg border border-slate-100 dark:border-slate-800 space-y-3">
                   <div className="flex justify-between text-sm">
                     <span className="text-slate-500 dark:text-slate-400">Client</span>
                     <span className="font-medium text-slate-900 dark:text-slate-50">{approval.client?.name}</span>
                   </div>
                   <div className="flex justify-between text-sm">
                     <span className="text-slate-500 dark:text-slate-400">Submitted By</span>
                     <span className="font-medium text-slate-900 dark:text-slate-50">{approval.submitter?.name}</span>
                   </div>
                   <div className="flex justify-between text-sm">
                     <span className="text-slate-500 dark:text-slate-400">Created</span>
                     <span className="font-medium text-slate-900 dark:text-slate-50">{approval.created_at ? format(new Date(approval.created_at), "MMM d, yyyy") : '-'}</span>
                   </div>
                </div>
              </TabsContent>

              {/* Comments Tab */}
              <TabsContent value="comments" className="flex flex-col h-full m-0 border-0">
                <div className="flex-1 overflow-auto p-4 space-y-4">
                  {approval.comments.length === 0 ? (
                    <div className="text-center py-10 text-slate-400 text-sm">No comments yet.</div>
                  ) : (
                    approval.comments.map(comment => (
                      <div key={comment.id} className={`p-3 rounded-lg border ${comment.is_internal ? 'bg-orange-50/50 border-orange-100' : 'bg-white dark:bg-[#0F172A] border-slate-100 dark:border-slate-800 shadow-sm'}`}>
                        <div className="flex justify-between items-start mb-1">
                           <div className="flex items-center gap-2">
                             <span className="font-semibold text-sm text-slate-900 dark:text-slate-50">{comment.author?.name || 'Unknown'}</span>
                             {comment.is_internal && <span className="flex items-center gap-1 text-[10px] uppercase font-bold text-orange-600 bg-orange-100 px-1.5 py-0.5 rounded"><Lock className="w-3 h-3"/> Internal</span>}
                             {!comment.is_internal && comment.author_type === 'client' && <span className="text-[10px] uppercase font-bold text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/40 px-1.5 py-0.5 rounded">Client</span>}
                           </div>
                           <span className="text-xs text-slate-400">{format(new Date(comment.created_at!), "MMM d, h:mm a")}</span>
                        </div>
                        <p className="text-sm text-slate-700 dark:text-slate-200 whitespace-pre-wrap">{comment.comment_text}</p>
                      </div>
                    ))
                  )}
                </div>
                
                {/* Comment Input */}
                <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A]">
                  <div className="flex items-center gap-4 mb-2">
                     <div className="flex items-center gap-2">
                       <Switch id="internal-mode" checked={isInternalComment} onCheckedChange={setIsInternalComment} />
                       <label htmlFor="internal-mode" className={`text-xs font-medium ${isInternalComment ? 'text-orange-600' : 'text-slate-500 dark:text-slate-400'}`}>Internal Only</label>
                     </div>
                  </div>
                  <Textarea 
                    value={commentText} 
                    onChange={e => setCommentText(e.target.value)} 
                    placeholder={isInternalComment ? "Add an internal note (clients won't see this)..." : "Write a comment..."} 
                    className={`min-h-[80px] text-sm resize-none ${isInternalComment ? 'border-orange-200 bg-orange-50/30 focus-visible:ring-orange-500' : ''}`}
                    onKeyDown={e => {
                      if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                        handleAddComment();
                      }
                    }}
                  />
                  <div className="flex justify-between items-center mt-2">
                    <span className="text-[10px] text-slate-400">Cmd+Enter to send</span>
                    <Button size="sm" onClick={handleAddComment} disabled={!commentText.trim() || addComment.isPending} className={isInternalComment ? 'bg-orange-600 hover:bg-orange-700 text-white' : ''}>
                      {addComment.isPending ? 'Sending...' : 'Send'}
                    </Button>
                  </div>
                </div>
              </TabsContent>

              {/* Activity Tab */}
              <TabsContent value="activity" className="p-4 m-0 border-0 h-full overflow-y-auto">
                <div className="relative border-l border-slate-200 dark:border-slate-800 ml-3 space-y-6">
                  {approval.activity.map(log => (
                    <div key={log.id} className="relative pl-6">
                      <div className="absolute -left-1.5 top-1.5 w-3 h-3 bg-slate-200 rounded-full border-2 border-white" />
                      <p className="text-sm text-slate-900 dark:text-slate-50"><span className="font-semibold">{log.actor?.name || 'System'}</span> {log.action}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{format(new Date(log.created_at!), "MMM d, yyyy 'at' h:mm a")}</p>
                    </div>
                  ))}
                </div>
              </TabsContent>

              {/* Versions Tab */}
              <TabsContent value="versions" className="m-0 border-0 h-full">
                 <div className="flex flex-col h-full">
                   <div className="flex-1 overflow-y-auto p-4 space-y-4">
                     {approval.versions.map((v, i) => (
                       <div key={v.id} className={`p-4 rounded-lg border ${i === activeVersionIndex ? 'border-blue-500 bg-blue-50/30' : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A]'}`}>
                         <div className="flex justify-between items-center mb-2">
                           <h4 className="font-semibold text-slate-900 dark:text-slate-50">Version {v.version_number} {i === 0 && <span className="ml-2 text-[10px] bg-blue-100 dark:bg-blue-900/40 text-blue-700 px-1.5 py-0.5 rounded font-bold uppercase">Current</span>}</h4>
                           {i !== activeVersionIndex && (
                             <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={() => setActiveVersionIndex(i)}>View</Button>
                           )}
                         </div>
                         <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">Uploaded {format(new Date(v.created_at!), "MMM d, yyyy")}</p>
                         
                         <div className="space-y-1">
                           {approval.files.filter(f => f.version_id === v.id).map(f => (
                             <div key={f.id} className="text-xs flex items-center gap-2 p-1.5 bg-slate-50 dark:bg-slate-900/50 rounded border border-slate-100 dark:border-slate-800">
                               <FileText className="w-3 h-3 text-slate-400" />
                               <span className="truncate">{f.file_name}</span>
                             </div>
                           ))}
                         </div>
                       </div>
                     ))}
                   </div>
                   
                   <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] shrink-0">
                      <input type="file" multiple className="hidden" id="upload-new-version" onChange={handleNewVersionUpload} disabled={isUploadingVersion} />
                      <Button variant="outline" className="w-full gap-2" disabled={isUploadingVersion} onClick={() => document.getElementById('upload-new-version')?.click()}>
                        <UploadCloud className="w-4 h-4" /> {isUploadingVersion ? "Uploading..." : "Upload New Version"}
                      </Button>
                   </div>
                 </div>
              </TabsContent>

            </div>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
