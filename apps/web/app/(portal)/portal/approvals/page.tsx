"use client";

import { trpc } from "@/lib/trpc/client";
import { Card, CardContent } from "@/components/ui/card";
import { format } from "date-fns";
import { ArrowRight, CheckCircle2, Clock, Image as ImageIcon } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";

export default function ClientApprovalsPage() {
  const { data: approvals, isLoading } = trpc.approvals.list.useQuery({});

  if (isLoading) {
    return <div className="p-8 text-center text-slate-500 dark:text-slate-400">Loading your approvals...</div>;
  }

  // Filter out internal statuses that shouldn't be seen by the client yet
  // In TRPC we could filter it, but it's fine here too for safety
  const visibleApprovals = approvals?.filter(a => !['Draft', 'Internal Review'].includes(a.status)) || [];

  const pendingApprovals = visibleApprovals.filter(a => a.status === "Sent to Client");
  const pastApprovals = visibleApprovals.filter(a => a.status !== "Sent to Client");

  const getStatusBadge = (status: string) => {
    switch(status) {
      case "Approved": return <Badge className="bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 hover:bg-emerald-200">Approved</Badge>;
      case "Changes Requested": return <Badge className="bg-red-100 dark:bg-red-900/40 text-red-700 hover:bg-red-200">Changes Requested</Badge>;
      case "Sent to Client": return <Badge className="bg-blue-100 dark:bg-blue-900/40 text-blue-700 hover:bg-blue-200">Requires Action</Badge>;
      default: return <Badge variant="outline">{status}</Badge>;
    }
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500 max-w-5xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">Review & Approve</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-2">View and provide feedback on your deliverables.</p>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-50">Requires Your Attention ({pendingApprovals.length})</h2>
        {pendingApprovals.length === 0 ? (
          <div className="p-8 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-900/50 text-center">
            <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto mb-3" />
            <p className="font-medium text-slate-900 dark:text-slate-50">You're all caught up!</p>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">No pending items to review at this time.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {pendingApprovals.map(approval => (
              <Link key={approval.id} href={`/portal/approvals/${approval.id}`}>
                <Card className="dark:bg-[#0F172A] hover:shadow-md transition-shadow cursor-pointer h-full border-blue-100 ring-1 ring-blue-500/20">
                  <CardContent className="p-5 flex flex-col h-full">
                    <div className="flex justify-between items-start mb-4">
                      <div className="p-2 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-lg">
                        <ImageIcon className="w-5 h-5" />
                      </div>
                      {getStatusBadge(approval.status)}
                    </div>
                    <h3 className="font-bold text-slate-900 dark:text-slate-50 mb-1 line-clamp-2">{approval.title}</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">{approval.type}</p>
                    
                    <div className="mt-auto pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-sm text-slate-500 dark:text-slate-400">
                       <span className="flex items-center gap-1"><Clock className="w-4 h-4"/> {format(new Date(approval.created_at!), "MMM d, yyyy")}</span>
                       <span className="text-blue-600 dark:text-blue-400 font-medium flex items-center gap-1">Review <ArrowRight className="w-4 h-4"/></span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-4 pt-8">
        <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-50">Past Approvals</h2>
        {pastApprovals.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">No past approvals.</p>
        ) : (
          <div className="bg-white dark:bg-[#0F172A] rounded-xl border border-slate-200 dark:border-slate-800 overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 dark:bg-slate-900/50 text-slate-500 dark:text-slate-400 uppercase text-xs font-semibold border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="px-6 py-4">Title</th>
                  <th className="px-6 py-4">Type</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pastApprovals.map(approval => (
                  <tr key={approval.id} className="hover:bg-slate-50 dark:hover:bg-[#1E293B]/50 dark:bg-[#0F172A]">
                    <td className="px-6 py-4 font-medium text-slate-900 dark:text-slate-50">{approval.title}</td>
                    <td className="px-6 py-4 text-slate-500 dark:text-slate-400">{approval.type}</td>
                    <td className="px-6 py-4">{getStatusBadge(approval.status)}</td>
                    <td className="px-6 py-4 text-slate-500 dark:text-slate-400">{format(new Date(approval.updated_at!), "MMM d, yyyy")}</td>
                    <td className="px-6 py-4 text-right">
                      <Link href={`/portal/approvals/${approval.id}`} className="text-blue-600 dark:text-blue-400 font-medium hover:underline">
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
