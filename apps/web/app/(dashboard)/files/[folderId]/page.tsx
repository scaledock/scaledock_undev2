"use client";

import { useState } from "react";
import { trpc } from "@/lib/trpc/client";
import { Card } from "@/components/ui/card";
import { Folder, Upload, Loader2, ArrowLeft, File as FileIcon, FileVideo, FileImage, FileText, Download, User } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { EmptyState } from "@/components/ui/empty-state";

export default function AgencyFolderViewPage() {
  const params = useParams();
  const folderId = params.folderId as string;
  const [isUploading, setIsUploading] = useState(false);

  const utils = trpc.useUtils();
  const { data: folder, isLoading: isLoadingFolder } = trpc.agency.getFolder.useQuery({ id: folderId });
  const { data: files, isLoading: isLoadingFiles } = trpc.agency.getFiles.useQuery({ folderId });

  const handleSimulatedUpload = () => {
    alert("File upload requires a storage bucket (S3, R2, Uploadthing) which is not configured yet.");
  };

  const getFileIcon = (type: string) => {
    if (type.includes("video")) return <FileVideo className="w-8 h-8" />;
    if (type.includes("image")) return <FileImage className="w-8 h-8" />;
    if (type.includes("pdf") || type.includes("doc")) return <FileText className="w-8 h-8" />;
    return <FileIcon className="w-8 h-8" />;
  };

  const isLoading = isLoadingFolder || isLoadingFiles;

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      
      <div className="flex items-center gap-4">
        <Link 
          href="/files"
          className="w-10 h-10 rounded-full bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:text-slate-50 hover:bg-slate-50 dark:hover:bg-[#1E293B] transition-colors shadow-sm"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-50 flex items-center gap-2">
            <Folder className="w-5 h-5 text-slate-400" />
            {folder?.name || "Loading..."}
          </h1>
          {folder && (
            <div className="flex items-center gap-1.5 mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
              <User className="w-3.5 h-3.5" />
              Client: {folder.client_name}
            </div>
          )}
        </div>
        <div className="ml-auto">
          <button 
            onClick={handleSimulatedUpload}
            disabled={isUploading || !folder}
            className="flex items-center gap-2 bg-brand-blue px-4 py-2.5 rounded-lg text-white font-medium text-sm transition-all hover:bg-brand-blue/90 shadow-sm disabled:opacity-70"
          >
            {isUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
            {isUploading ? "Uploading..." : "Upload File to Client"}
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-slate-300" />
        </div>
      ) : files && files.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {files.map((file: any) => (
            <Card key={file.id} className="border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all group overflow-hidden">
              <div className="h-32 bg-slate-50 dark:bg-slate-900/50 flex items-center justify-center text-slate-300 border-b border-slate-100 dark:border-slate-800 group-hover:bg-slate-100 dark:bg-slate-800 transition-colors">
                {getFileIcon(file.type)}
              </div>
              <div className="p-4 bg-white dark:bg-[#0F172A] relative">
                <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100 truncate pr-8" title={file.name}>
                  {file.name}
                </h3>
                <div className="flex items-center justify-between mt-2">
                  <p className="text-[11px] text-slate-400 font-medium">
                    {file.size} • {new Date(file.created_at).toLocaleDateString()}
                  </p>
                </div>
                <a 
                  href="#"
                  onClick={(e) => e.preventDefault()} 
                  className="absolute right-4 top-4 w-8 h-8 rounded-full bg-slate-50 dark:bg-slate-900/50 flex items-center justify-center text-slate-400 hover:text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:bg-slate-800 transition-colors"
                >
                  <Download className="w-4 h-4" />
                </a>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Folder}
          heading="No files uploaded"
          subtext="Upload assets, deliverables, and reports to share with clients."
          buttonText="Upload File"
          onButtonClick={handleSimulatedUpload}
        />
      )}
    </div>
  );
}
