"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc/client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { ArrowLeft, CheckCircle2, FileText, Pin, UploadCloud } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";

export default function ClientApprovalDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const router = useRouter();

  const [commentText, setCommentText] = useState("");
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { data: approval, isLoading, refetch } = trpc.approvals.getById.useQuery({ id });
  
  const changeStatus = trpc.approvals.changeStatus.useMutation({
    onSuccess: () => {
      setCommentText("");
      refetch();
      setIsSubmitting(false);
    },
    onError: () => setIsSubmitting(false)
  });

  const addComment = trpc.approvals.addComment.useMutation({
    onSuccess: () => {
      setCommentText("");
      refetch();
    }
  });

  if (isLoading) return <div className="p-8 text-center text-slate-500 dark:text-slate-400">Loading details...</div>;
  if (!approval) return <div className="p-8 text-center text-red-500">Approval not found</div>;

  const currentFiles = approval.files.filter(f => f.version_id === approval.versions[0]?.id);
  const allChecklistChecked = approval.checklist.length === 0 || approval.checklist.every(item => checkedItems[item.id] || item.is_checked);

  const handleApprove = () => {
    setIsSubmitting(true);
    changeStatus.mutate({ approvalId: id, status: "Approved" });
  };

  const handleRequestChanges = () => {
    if (commentText.length < 20) {
      alert("Please provide at least 20 characters of feedback to request changes.");
      return;
    }
    setIsSubmitting(true);
    changeStatus.mutate({ approvalId: id, status: "Changes Requested", commentText });
  };

  const handleSendComment = () => {
    if (!commentText.trim()) return;
    addComment.mutate({
      approvalId: id,
      commentText,
      isInternal: false
    });
  };

  const isPendingAction = ["Sent to Client", "Pending Client Review", "Pending"].includes(approval.status);

  return (
    <div className="h-[calc(100vh-140px)] flex flex-col bg-white dark:bg-[#0F172A] rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm animate-in fade-in duration-500">
      
      {/* Header */}
      <div className="h-16 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 flex items-center justify-between px-6 shrink-0">
        <div className="flex items-center gap-4">
          <Link href="/portal/approvals">
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div>
             <h1 className="font-bold text-slate-900 dark:text-slate-50">{approval.title}</h1>
             <p className="text-xs text-slate-500 dark:text-slate-400">Version {approval.versions[0]?.version_number}</p>
          </div>
        </div>
        
        <div>
           {approval.status === "Approved" && <span className="bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 font-bold px-3 py-1 rounded-full text-xs flex items-center gap-1"><CheckCircle2 className="w-4 h-4"/> APPROVED</span>}
           {approval.status === "Changes Requested" && <span className="bg-red-100 dark:bg-red-900/40 text-red-700 font-bold px-3 py-1 rounded-full text-xs">CHANGES REQUESTED</span>}
           {approval.status === "Client Reviewing" && <span className="bg-amber-100 dark:bg-amber-900/40 text-amber-700 font-bold px-3 py-1 rounded-full text-xs">REVIEWING</span>}
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Left: Media Viewer */}
        <div className="flex-1 bg-slate-100 dark:bg-slate-800 flex flex-col relative border-r border-slate-200 dark:border-slate-800">
          <div className="flex-1 overflow-auto p-8 flex flex-col items-center gap-12">
             {currentFiles.length === 0 ? (
               <div className="text-slate-400 text-sm my-auto">No files to preview.</div>
             ) : (
               currentFiles.map((file, idx) => (
                 <div key={file.id || idx} className="w-full flex justify-center">
                   {file.file_type?.startsWith('image/') && file.signed_url ? (
                     <div className="flex flex-col items-center">
                       <img src={file.signed_url} alt={file.file_name} className="max-w-full max-h-[700px] object-contain rounded-xl shadow-xl border border-slate-200 dark:border-slate-800" />
                       {approval.allow_download && (
                         <a href={file.signed_url} target="_blank" rel="noopener noreferrer" download>
                           <Button variant="outline" className="mt-6 text-blue-600 dark:text-blue-400 border-blue-200 gap-2">
                             <UploadCloud className="w-4 h-4 rotate-180" /> Download Source File
                           </Button>
                         </a>
                       )}
                     </div>
                   ) : (
                     <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-xl rounded-xl overflow-hidden flex items-center justify-center w-[800px] h-[500px] max-w-full max-h-full">
                        <div className="text-center px-4">
                          <FileText className="w-16 h-16 text-slate-300 mx-auto mb-3" />
                          <p className="text-slate-600 dark:text-slate-300 font-medium text-lg truncate max-w-[600px]">{file.file_name}</p>
                          <p className="text-slate-400 text-sm mt-1">{(file.file_size! / 1024 / 1024).toFixed(2)} MB</p>
                          
                          {approval.allow_download && file.signed_url && (
                            <a href={file.signed_url} target="_blank" rel="noopener noreferrer" download>
                              <Button variant="outline" className="mt-6 text-blue-600 dark:text-blue-400 border-blue-200 gap-2">
                                <UploadCloud className="w-4 h-4 rotate-180" /> Download Source File
                              </Button>
                            </a>
                          )}
                        </div>
                     </div>
                   )}
                 </div>
               ))
             )}
          </div>
        </div>

        {/* Right: Feedback Panel */}
        <div className="w-[450px] bg-white dark:bg-[#0F172A] flex flex-col shrink-0">
           <div className="p-5 border-b border-slate-100 dark:border-slate-800">
             <h3 className="font-semibold text-slate-900 dark:text-slate-50">Description</h3>
             <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 whitespace-pre-wrap">{approval.description || "No description provided."}</p>
           </div>

           {/* Feedback Thread */}
           <div className="flex-1 overflow-auto p-5 bg-slate-50 dark:bg-slate-900/50 space-y-4">
             {approval.comments.map(comment => (
                <div key={comment.id} className={`p-4 rounded-xl border ${comment.author_type === 'client' ? 'bg-blue-600 text-white border-blue-700 ml-8' : 'bg-white dark:bg-[#0F172A] border-slate-200 dark:border-slate-800 mr-8 shadow-sm'}`}>
                  <div className="flex justify-between items-center mb-2">
                     <span className={`font-semibold text-sm ${comment.author_type === 'client' ? 'text-blue-100' : 'text-slate-900 dark:text-slate-50'}`}>{comment.author?.name || 'Agency Team'}</span>
                     <span className={`text-xs ${comment.author_type === 'client' ? 'text-blue-200' : 'text-slate-400'}`}>{format(new Date(comment.created_at!), "MMM d, h:mm a")}</span>
                  </div>
                  <p className={`text-sm ${comment.author_type === 'client' ? 'text-blue-50' : 'text-slate-700 dark:text-slate-200'} whitespace-pre-wrap`}>{comment.comment_text}</p>
                </div>
             ))}
           </div>

           {/* Action Box */}
           {isPendingAction ? (
             <div className="p-5 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] space-y-5 shadow-[0_-10px_40px_-15px_rgba(0,0,0,0.1)] z-10">
                {approval.checklist.length > 0 && (
                  <div className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-lg border border-slate-200 dark:border-slate-800 space-y-3">
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-50">Please confirm before approving:</p>
                    {approval.checklist.map(item => (
                      <div key={item.id} className="flex items-start gap-2">
                         <Checkbox 
                           id={item.id} 
                           checked={checkedItems[item.id] || false}
                           onCheckedChange={(c) => setCheckedItems({...checkedItems, [item.id]: c === true})}
                         />
                         <label htmlFor={item.id} className="text-sm text-slate-700 dark:text-slate-200 leading-tight pt-0.5 cursor-pointer">{item.item_text}</label>
                      </div>
                    ))}
                  </div>
                )}

                <div>
                   <Textarea 
                     value={commentText}
                     onChange={e => setCommentText(e.target.value)}
                     placeholder="Add feedback or request changes..."
                     className="min-h-[100px] resize-none mb-4"
                   />
                   <div className="flex gap-3">
                      <Button 
                        variant="outline" 
                        onClick={handleRequestChanges}
                        disabled={isSubmitting || commentText.length < 20}
                        className="flex-1 text-red-600 dark:text-red-400 hover:text-red-700 hover:bg-red-50 dark:bg-red-900/20 border-red-200"
                      >
                        Request Changes
                      </Button>
                      <Button 
                        onClick={handleApprove}
                        disabled={isSubmitting || !allChecklistChecked}
                        className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white"
                      >
                        Approve Final
                      </Button>
                   </div>
                   {!allChecklistChecked && (
                     <p className="text-xs text-center text-slate-500 dark:text-slate-400 mt-2">Complete the checklist to approve.</p>
                   )}
                   {commentText.length > 0 && commentText.length < 20 && (
                     <p className="text-xs text-center text-red-500 mt-2">20 characters minimum required to request changes.</p>
                   )}
                </div>
             </div>
           ) : (
              <div className="p-5 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A]">
                 <Textarea 
                   value={commentText}
                   onChange={e => setCommentText(e.target.value)}
                   placeholder="Add a comment..."
                   className="min-h-[80px] resize-none mb-3"
                 />
                 <Button onClick={handleSendComment} disabled={!commentText.trim() || addComment.isPending} className="w-full">
                   Send Comment
                 </Button>
              </div>
           )}

        </div>
      </div>
    </div>
  );
}
