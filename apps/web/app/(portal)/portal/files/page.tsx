"use client";

import { useState } from "react";
import { trpc } from "@/lib/trpc/client";
import { Card } from "@/components/ui/card";
import { Folder, Plus, Loader2, FolderOpen } from "lucide-react";
import Link from "next/link";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";

export default function FilesPage() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [folderName, setFolderName] = useState("");

  const utils = trpc.useUtils();
  const { data: folders, isLoading } = trpc.portal.getFolders.useQuery();
  const { data: portalData } = trpc.portal.getClientDashboard.useQuery();
  const primaryColor = portalData?.agency?.primary_color || "#3b82f6";

  const createFolder = trpc.portal.createFolder.useMutation({
    onSuccess: () => {
      utils.portal.getFolders.invalidate();
      setIsDialogOpen(false);
      setFolderName("");
    }
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!folderName.trim()) return;
    createFolder.mutate({ name: folderName });
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">Files & Media</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Manage and organize your project assets.</p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <button 
              className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-white font-medium text-sm transition-all hover:opacity-90 shadow-sm"
              style={{ backgroundColor: primaryColor }}
            >
              <Plus className="w-4 h-4" />
              New Folder
            </button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Create New Folder</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-6 pt-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-200">Folder Name</label>
                <input
                  type="text"
                  placeholder="e.g. Q3 Social Media Assets"
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-md focus:outline-none focus:ring-2"
                  style={{ '--tw-ring-color': primaryColor } as React.CSSProperties}
                  value={folderName}
                  onChange={(e) => setFolderName(e.target.value)}
                  autoFocus
                />
              </div>
              <DialogFooter>
                <button
                  type="button"
                  onClick={() => setIsDialogOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 rounded-md transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createFolder.isPending || !folderName.trim()}
                  className="px-4 py-2 text-sm font-medium text-white rounded-md transition-colors disabled:opacity-50 flex items-center gap-2"
                  style={{ backgroundColor: primaryColor }}
                >
                  {createFolder.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
                  Create Folder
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
      ) : folders && folders.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {folders.map((folder: any) => (
            <Link key={folder.id} href={`/portal/files/${folder.id}`}>
              <Card className="dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all group cursor-pointer h-full">
                <div className="p-5 flex flex-col items-center text-center gap-3">
                  <div className="w-14 h-14 rounded-2xl bg-blue-50 dark:bg-blue-900/20 text-blue-500 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Folder className="w-7 h-7" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100 line-clamp-2">{folder.name}</h3>
                    <p className="text-[10px] text-slate-400 mt-1 uppercase tracking-wider">
                      {new Date(folder.created_at).toLocaleDateString()}
                    </p>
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
              Create a folder to start uploading and organizing your project files and media.
            </p>
            <button 
              onClick={() => setIsDialogOpen(true)}
              className="px-4 py-2 text-sm font-medium text-white rounded-lg transition-opacity hover:opacity-90 shadow-sm"
              style={{ backgroundColor: primaryColor }}
            >
              Create First Folder
            </button>
          </div>
        </Card>
      )}
    </div>
  );
}
