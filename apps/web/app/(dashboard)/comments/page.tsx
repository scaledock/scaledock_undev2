"use client";

import { trpc } from "@/lib/trpc/client";
import { Card, CardContent } from "@/components/ui/card";
import { MessageSquare, Loader2, User } from "lucide-react";

export default function AgencyCommentsPage() {
  const { data: discussions, isLoading } = trpc.agency.getDiscussions.useQuery();

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">Client Comments Inbox</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">A unified feed of all discussions and feedback from your clients.</p>
        </div>
      </div>

      {isLoading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-slate-300" />
        </div>
      ) : discussions && discussions.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {discussions.map((discussion: any) => (
            <Card key={discussion.id} className="border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col h-full">
              <CardContent className="p-0 flex flex-col flex-1">
                <div className="p-6 flex-1">
                  <div className="flex justify-between items-start mb-4 gap-4">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-slate-50 leading-tight">{discussion.title}</h3>
                    <span className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-semibold px-2.5 py-1 rounded-full shrink-0">
                      {discussion.status}
                    </span>
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 whitespace-pre-wrap text-sm leading-relaxed">
                    {discussion.content}
                  </p>
                </div>
                <div className="px-6 py-3 bg-slate-50 dark:bg-slate-900/50 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-sm mt-auto">
                  <div className="flex items-center gap-2 text-slate-700 dark:text-slate-200 font-semibold bg-white dark:bg-[#0F172A] px-3 py-1.5 rounded-full border border-slate-200 dark:border-slate-800 shadow-sm">
                    <User className="w-3.5 h-3.5 text-brand-blue" />
                    {discussion.client.name}
                  </div>
                  <div className="text-slate-400 font-medium text-xs">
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
            <h2 className="text-lg font-bold text-slate-700 dark:text-slate-200 mb-1">Inbox Zero!</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mb-6">
              When clients leave comments or start discussions in their portal, they will appear here.
            </p>
          </div>
        </Card>
      )}
    </div>
  );
}
