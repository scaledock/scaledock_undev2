"use client";

import { useState, useRef } from "react";
import { trpc } from "@/lib/trpc/client";
import { Card } from "@/components/ui/card";
import { Folder, Upload, Loader2, ArrowLeft, File as FileIcon, FileVideo, FileImage, FileText, Download } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";

export default function FolderViewPage() {
  const params = useParams();
  const folderId = params.folderId as string;
  const [isUploading, setIsUploading] = useState(false);

  const utils = trpc.useUtils();
  const { data: files, isLoading } = trpc.portal.getFiles.useQuery({ folderId });
  const { data: portalData } = trpc.portal.getClientDashboard.useQuery();
  const primaryColor = portalData?.agency?.primary_color || "#3b82f6";
  const fileInputRef = useRef<HTMLInputElement>(null);

  const uploadFile = trpc.portal.uploadFile.useMutation({
    onSuccess: () => {
      utils.portal.getFiles.invalidate({ folderId });
      setIsUploading(false);
    },
    onError: (err) => {
      console.error(err);
      setIsUploading(false);
      alert("Failed to save file record.");
    }
  });

  const getUploadUrl = trpc.portal.getUploadUrl.useMutation();

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    
    try {
      const ext = file.name.split('.').pop() || '';
      // 1. Get signed upload URL
      const { uploadUrl, storagePath } = await getUploadUrl.mutateAsync({
        folderId,
        fileName: file.name.replace(`.${ext}`, ''),
        fileExtension: ext
      });

      // 2. Upload directly to Supabase Storage using PUT
      const response = await fetch(uploadUrl, {
        method: 'PUT',
        body: file,
        headers: {
          'Content-Type': file.type,
        },
      });

      if (!response.ok) {
        throw new Error('Upload to storage failed');
      }

      // 3. Save the storage path in the database
      uploadFile.mutate({
        folderId,
        name: file.name,
        size: file.size.toString(),
        type: file.type,
        storagePath: storagePath
      });
    } catch (err: any) {
      console.error("Upload error:", err);
      alert("Error uploading file: " + err.message);
      setIsUploading(false);
    }
  };

  const getFileIcon = (type: string) => {
    if (type.includes("video")) return <FileVideo className="w-8 h-8" />;
    if (type.includes("image")) return <FileImage className="w-8 h-8" />;
    if (type.includes("pdf") || type.includes("doc")) return <FileText className="w-8 h-8" />;
    return <FileIcon className="w-8 h-8" />;
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      
      {/* Top Header Row */}
      <div className="flex items-center gap-4">
        <Link 
          href="/portal/files"
          className="w-10 h-10 rounded-full bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:text-slate-50 hover:bg-slate-50 dark:hover:bg-[#1E293B] transition-colors shadow-sm"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-50 flex items-center gap-2">
            <Folder className="w-5 h-5 text-slate-400" />
            Folder Contents
          </h1>
        </div>
        <div className="ml-auto">
          <input 
            type="file" 
            className="hidden" 
            ref={fileInputRef} 
            onChange={handleFileUpload} 
          />
          <button 
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-white font-medium text-sm transition-all hover:opacity-90 shadow-sm disabled:opacity-70"
            style={{ backgroundColor: primaryColor }}
          >
            {isUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
            {isUploading ? "Uploading..." : "Upload Media"}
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
                  href={file.url || "#"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="absolute right-4 top-4 w-8 h-8 rounded-full bg-slate-50 dark:bg-slate-900/50 flex items-center justify-center text-slate-400 hover:text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:bg-slate-800 transition-colors"
                >
                  <Download className="w-4 h-4" />
                </a>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="border-dashed border-2 border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-[#0F172A] shadow-none">
          <div className="flex flex-col items-center justify-center py-24 text-center px-4">
            <div className="w-16 h-16 bg-white dark:bg-[#0F172A] rounded-full flex items-center justify-center mb-4 text-slate-300 shadow-sm">
              <Upload className="w-8 h-8" />
            </div>
            <h2 className="text-lg font-bold text-slate-700 dark:text-slate-200 mb-1">Folder is empty</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mb-6">
              Drop your files here or click the upload button to add videos, images, and documents.
            </p>
          </div>
        </Card>
      )}
    </div>
  );
}
