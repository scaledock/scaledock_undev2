"use client";

import { trpc } from "@/lib/trpc/client";
import { Card } from "@/components/ui/card";
import { Folder, Loader2, FolderOpen } from "lucide-react";
import Link from "next/link";

export default function AgencyFilesPage() {
  const { data: folders, isLoading } = trpc.agency.getFolders.useQuery();

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">Client Files</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">View and manage media across all your clients.</p>
        </div>
      </div>

      {isLoading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-slate-300" />
        </div>
      ) : folders && folders.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {folders.map((folder: any) => (
            <Link key={folder.id} href={`/files/${folder.id}`}>
              <Card className="dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all group cursor-pointer h-full">
                <div className="p-5 flex flex-col items-center text-center gap-3">
                  <div className="w-14 h-14 rounded-2xl bg-brand-blue/10 text-brand-blue flex items-center justify-center group-hover:scale-110 transition-transform relative">
                    <Folder className="w-7 h-7" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100 line-clamp-2">{folder.name}</h3>
                    <div className="mt-2 inline-flex items-center rounded-full border border-slate-200 dark:border-slate-800 px-2 py-0.5 text-[10px] font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-slate-950 focus:ring-offset-2 bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-50">
                      {folder.client.name}
                    </div>
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      ) : (
        <Card className="border-dashed border-2 border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-[#0F172A] shadow-none">
          <div className="flex flex-col items-center justify-center py-20 text-center px-4">
            <div className="w-16 h-16 bg-white dark:bg-[#0F172A] rounded-full flex items-center justify-center mb-4 text-slate-300 shadow-sm">
              <FolderOpen className="w-8 h-8" />
            </div>
            <h2 className="text-lg font-bold text-slate-700 dark:text-slate-200 mb-1">No folders yet</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mb-6">
              When clients create folders in their portal, they will appear here.
            </p>
          </div>
        </Card>
      )}
    </div>
  );
}
