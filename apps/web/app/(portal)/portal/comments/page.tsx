"use client";

import { useState } from "react";
import { trpc } from "@/lib/trpc/client";
import { Card, CardContent } from "@/components/ui/card";
import { MessageSquare, Plus, Loader2, User } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";

export default function CommentsPage() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  const utils = trpc.useUtils();
  const { data: discussions, isLoading } = trpc.portal.getDiscussions.useQuery();
  const { data: portalData } = trpc.portal.getClientDashboard.useQuery();
  
  const primaryColor = portalData?.agency?.primary_color || "#3b82f6";
  const clientName = portalData?.client?.name || "Client";

  const createDiscussion = trpc.portal.createDiscussion.useMutation({
    onSuccess: () => {
      utils.portal.getDiscussions.invalidate();
      setIsDialogOpen(false);
      setTitle("");
      setContent("");
    }
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    createDiscussion.mutate({ title, content });
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20 max-w-4xl mx-auto">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">Project Comments</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Start a new discussion or add context to project items.</p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <button 
              className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-white font-medium text-sm transition-all hover:opacity-90 shadow-sm"
              style={{ backgroundColor: primaryColor }}
            >
              <Plus className="w-4 h-4" />
              New Comment
            </button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Add a New Comment / Info</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4 pt-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-200">Comment Title</label>
                <input
                  type="text"
                  placeholder="e.g. Feedback on Q3 Social Ads"
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-md focus:outline-none focus:ring-2"
                  style={{ '--tw-ring-color': primaryColor } as React.CSSProperties}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  autoFocus
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-200">Additional Info / Details</label>
                <textarea
                  placeholder="Type your message here..."
                  rows={4}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-md focus:outline-none focus:ring-2 resize-none"
                  style={{ '--tw-ring-color': primaryColor } as React.CSSProperties}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                />
              </div>
              <DialogFooter className="pt-4">
                <button
                  type="button"
                  onClick={() => setIsDialogOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 rounded-md transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createDiscussion.isPending || !title.trim() || !content.trim()}
                  className="px-4 py-2 text-sm font-medium text-white rounded-md transition-colors disabled:opacity-50 flex items-center gap-2"
                  style={{ backgroundColor: primaryColor }}
                >
                  {createDiscussion.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
                  Post Comment
                </button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-slate-300" />
        </div>
      ) : discussions && discussions.length > 0 ? (
        <div className="space-y-4">
          {discussions.map((discussion: any) => (
            <Card key={discussion.id} className="border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
              <CardContent className="p-0">
                <div className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-slate-50">{discussion.title}</h3>
                    <span className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-semibold px-2.5 py-1 rounded-full">
                      {discussion.status}
                    </span>
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 whitespace-pre-wrap text-sm leading-relaxed">
                    {discussion.content}
                  </p>
                </div>
                <div className="px-6 py-3 bg-slate-50 dark:bg-slate-900/50 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300 font-medium">
                    <div className="w-6 h-6 rounded-full bg-slate-200 flex items-center justify-center">
                      <User className="w-3 h-3" />
                    </div>
                    {clientName}
                  </div>
                  <div className="text-slate-400">
                    {new Date(discussion.created_at).toLocaleString()}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="border-dashed border-2 border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-[#0F172A] shadow-none">
          <div className="flex flex-col items-center justify-center py-20 text-center px-4">
            <div className="w-16 h-16 bg-white dark:bg-[#0F172A] rounded-full flex items-center justify-center mb-4 text-slate-300 shadow-sm">
              <MessageSquare className="w-8 h-8" />
            </div>
            <h2 className="text-lg font-bold text-slate-700 dark:text-slate-200 mb-1">No comments yet</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mb-6">
              Start a new discussion or drop some feedback/info regarding your projects.
            </p>
            <button 
              onClick={() => setIsDialogOpen(true)}
              className="px-4 py-2 text-sm font-medium text-white rounded-lg transition-opacity hover:opacity-90 shadow-sm"
              style={{ backgroundColor: primaryColor }}
            >
              Add First Comment
            </button>
          </div>
        </Card>
      )}
    </div>
  );
}
