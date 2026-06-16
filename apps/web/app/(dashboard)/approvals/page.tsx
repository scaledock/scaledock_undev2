"use client";

import { useState } from "react";
import { trpc } from "@/lib/trpc/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Search, LayoutGrid, List as ListIcon, KanbanSquare, Settings } from "lucide-react";
import Link from "next/link";

export default function ApprovalsPage() {
  const [viewMode, setViewMode] = useState<"kanban" | "list" | "grid">("kanban");
  const [statusFilter, setStatusFilter] = useState("all");
  
  const { data: approvals, isLoading } = trpc.approvals.list.useQuery({
    status: statusFilter === "all" ? undefined : statusFilter
  });

  const totalPending = approvals?.filter(a => !['Draft', 'Approved'].includes(a.status)).length || 0;
  const awaitingClient = approvals?.filter(a => a.status === 'Sent to Client').length || 0;
  const changesReq = approvals?.filter(a => a.status === 'Changes Requested').length || 0;
  const totalApproved = approvals?.filter(a => a.status === 'Approved').length || 0;

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 h-full flex flex-col">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">Approvals</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Manage creative submissions, reviews, and client sign-offs.</p>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/approvals/settings">
            <Button variant="outline" className="gap-2 bg-white dark:bg-[#0F172A] text-slate-700 dark:text-slate-200">
              <Settings className="w-4 h-4" />
              Settings
            </Button>
          </Link>
          <Link href="/approvals/new">
            <Button className="bg-blue-600 hover:bg-blue-700 text-white gap-2">
              <Plus className="w-4 h-4" />
              New Approval
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="p-4 bg-white dark:bg-[#0F172A] border border-slate-100 dark:border-slate-800 rounded-xl shadow-sm">
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Total Pending</p>
          <p className="text-2xl font-bold mt-1 text-slate-900 dark:text-slate-50">{totalPending}</p>
        </div>
        <div className="p-4 bg-white dark:bg-[#0F172A] border border-slate-100 dark:border-slate-800 rounded-xl shadow-sm">
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Awaiting Client</p>
          <p className="text-2xl font-bold mt-1 text-orange-600">{awaitingClient}</p>
        </div>
        <div className="p-4 bg-white dark:bg-[#0F172A] border border-slate-100 dark:border-slate-800 rounded-xl shadow-sm">
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Changes Req</p>
          <p className="text-2xl font-bold mt-1 text-red-600 dark:text-red-400">{changesReq}</p>
        </div>
        <div className="p-4 bg-white dark:bg-[#0F172A] border border-slate-100 dark:border-slate-800 rounded-xl shadow-sm">
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Approved</p>
          <p className="text-2xl font-bold mt-1 text-emerald-600 dark:text-emerald-400">{totalApproved}</p>
        </div>
        <div className="p-4 bg-white dark:bg-[#0F172A] border border-slate-100 dark:border-slate-800 rounded-xl shadow-sm">
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Avg Turnaround</p>
          <p className="text-2xl font-bold mt-1 text-slate-900 dark:text-slate-50">1.8d</p>
        </div>
      </div>

      {/* Filters & View Toggles */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white dark:bg-[#0F172A] p-3 border border-slate-100 dark:border-slate-800 rounded-xl shadow-sm">
        <div className="flex items-center gap-3 w-full sm:w-auto overflow-x-auto">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Search approvals..."
              className="pl-9 w-[200px] lg:w-[250px] bg-slate-50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800"
            />
          </div>
          
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[140px] bg-slate-50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="Draft">Draft</SelectItem>
              <SelectItem value="Internal Review">Internal Review</SelectItem>
              <SelectItem value="Sent to Client">Sent to Client</SelectItem>
              <SelectItem value="Changes Requested">Changes Requested</SelectItem>
              <SelectItem value="Approved">Approved</SelectItem>
            </SelectContent>
          </Select>
          
          <Button variant="ghost" className="text-sm text-slate-500 dark:text-slate-400 h-9">More Filters</Button>
        </div>

        <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-lg">
          <button 
            onClick={() => setViewMode("kanban")}
            className={`p-1.5 rounded-md flex items-center justify-center transition-all ${viewMode === 'kanban' ? 'bg-white dark:bg-[#0F172A] shadow-sm text-blue-600 dark:text-blue-400' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:text-slate-200'}`}
          >
            <KanbanSquare className="w-4 h-4" />
          </button>
          <button 
            onClick={() => setViewMode("list")}
            className={`p-1.5 rounded-md flex items-center justify-center transition-all ${viewMode === 'list' ? 'bg-white dark:bg-[#0F172A] shadow-sm text-blue-600 dark:text-blue-400' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:text-slate-200'}`}
          >
            <ListIcon className="w-4 h-4" />
          </button>
          <button 
            onClick={() => setViewMode("grid")}
            className={`p-1.5 rounded-md flex items-center justify-center transition-all ${viewMode === 'grid' ? 'bg-white dark:bg-[#0F172A] shadow-sm text-blue-600 dark:text-blue-400' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:text-slate-200'}`}
          >
            <LayoutGrid className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-auto bg-slate-50/50 dark:bg-[#0F172A] border border-slate-100 dark:border-slate-800 rounded-xl p-4">
        {isLoading ? (
          <div className="flex items-center justify-center h-full text-slate-400">Loading approvals...</div>
        ) : (
          <>
            {viewMode === "kanban" && (
              <div className="flex gap-4 h-full overflow-x-auto pb-4">
                {['Draft', 'Internal Review', 'Sent to Client', 'Changes Requested', 'Approved'].map(col => {
                  const columnApprovals = approvals?.filter(a => a.status === col) || [];
                  return (
                    <div key={col} className="w-80 flex-shrink-0 bg-slate-100/50 dark:bg-slate-800/50 rounded-lg flex flex-col">
                      <div className="p-3 border-b border-slate-200 dark:border-slate-800/50 flex justify-between items-center bg-slate-100/80 dark:bg-slate-800/80 rounded-t-lg">
                        <h3 className="font-semibold text-sm text-slate-700 dark:text-slate-200">{col === 'Changes Requested' ? 'Changes Req' : col}</h3>
                        <span className="bg-slate-200 text-slate-600 dark:text-slate-300 text-xs px-2 py-0.5 rounded-full font-medium">{columnApprovals.length}</span>
                      </div>
                      <div className="flex-1 p-3 flex flex-col gap-3 overflow-y-auto">
                         {columnApprovals.length === 0 ? (
                           <p className="text-xs text-slate-400 text-center py-4">No approvals here</p>
                         ) : (
                           columnApprovals.map(a => (
                             <Link key={a.id} href={`/approvals/${a.id}`}>
                               <div className="bg-white dark:bg-[#0F172A] p-3 rounded-lg border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow cursor-pointer hover:border-blue-300">
                                 <h4 className="font-semibold text-sm text-slate-900 dark:text-slate-50 mb-1 line-clamp-2">{a.title}</h4>
                                 <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">{a.client?.name}</p>
                                 <div className="flex justify-between items-center text-[10px] text-slate-400 font-medium">
                                    <span className="bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">{a.type}</span>
                                    <span>{new Date(a.created_at!).toLocaleDateString()}</span>
                                 </div>
                               </div>
                             </Link>
                           ))
                         )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
            
            {viewMode === "list" && (
              <div className="bg-white dark:bg-[#0F172A] rounded-xl border border-slate-200 dark:border-slate-800 overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 dark:bg-slate-900/50 text-slate-500 dark:text-slate-400 uppercase text-xs font-semibold border-b border-slate-200 dark:border-slate-800">
                    <tr>
                      <th className="px-6 py-4">Title</th>
                      <th className="px-6 py-4">Client</th>
                      <th className="px-6 py-4">Type</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4">Date</th>
                      <th className="px-6 py-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {approvals?.length === 0 && (
                      <tr><td colSpan={6} className="px-6 py-8 text-center text-slate-500 dark:text-slate-400">No approvals found</td></tr>
                    )}
                    {approvals?.map(a => (
                      <tr key={a.id} className="hover:bg-slate-50 dark:hover:bg-[#1E293B]/50 dark:bg-[#0F172A]">
                        <td className="px-6 py-4 font-medium text-slate-900 dark:text-slate-50">{a.title}</td>
                        <td className="px-6 py-4 text-slate-500 dark:text-slate-400">{a.client?.name}</td>
                        <td className="px-6 py-4 text-slate-500 dark:text-slate-400">{a.type}</td>
                        <td className="px-6 py-4">
                           <span className="bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 rounded-full text-xs font-medium text-slate-700 dark:text-slate-200">{a.status}</span>
                        </td>
                        <td className="px-6 py-4 text-slate-500 dark:text-slate-400">{new Date(a.created_at!).toLocaleDateString()}</td>
                        <td className="px-6 py-4 text-right">
                          <Link href={`/approvals/${a.id}`} className="text-blue-600 dark:text-blue-400 font-medium hover:underline">
                            View
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            
            {viewMode === "grid" && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                 {approvals?.length === 0 && (
                   <div className="col-span-full py-10 text-center text-slate-500 dark:text-slate-400">No approvals found</div>
                 )}
                 {approvals?.map(a => (
                   <Link key={a.id} href={`/approvals/${a.id}`}>
                     <div className="bg-white dark:bg-[#0F172A] p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow cursor-pointer hover:border-blue-300 flex flex-col h-full">
                       <div className="flex justify-between items-start mb-3">
                         <span className="bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded text-xs font-medium text-slate-600 dark:text-slate-300">{a.type}</span>
                         <span className="bg-blue-50 dark:bg-blue-900/20 text-blue-700 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase">{a.status}</span>
                       </div>
                       <h4 className="font-bold text-slate-900 dark:text-slate-50 mb-1 line-clamp-2">{a.title}</h4>
                       <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">{a.client?.name}</p>
                       <div className="mt-auto pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center text-xs text-slate-400">
                          <span>{new Date(a.created_at!).toLocaleDateString()}</span>
                          <span className="text-blue-600 dark:text-blue-400 font-medium">View &rarr;</span>
                       </div>
                     </div>
                   </Link>
                 ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
