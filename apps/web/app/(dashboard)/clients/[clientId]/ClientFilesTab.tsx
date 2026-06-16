"use client";

import { useState, useRef } from "react";
import { trpc } from "@/lib/trpc/client";
import { Card } from "@/components/ui/card";
import { Folder, Plus, Loader2, ArrowLeft, Upload, File as FileIcon, FileVideo, FileImage, FileText, Download, Trash2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

export default function ClientFilesTab({ clientId }: { clientId: string }) {
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
  
  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {selectedFolderId ? (
        <FolderContentsView 
          clientId={clientId} 
          folderId={selectedFolderId} 
          onBack={() => setSelectedFolderId(null)} 
        />
      ) : (
        <FoldersListView 
          clientId={clientId} 
          onSelectFolder={setSelectedFolderId} 
        />
      )}
    </div>
  );
}

function FoldersListView({ clientId, onSelectFolder }: { clientId: string, onSelectFolder: (id: string) => void }) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [folderName, setFolderName] = useState("");

  const utils = trpc.useUtils();
  const { data: folders, isLoading } = trpc.clients.getFolders.useQuery({ clientId });

  const createFolder = trpc.clients.createFolder.useMutation({
    onSuccess: () => {
      utils.clients.getFolders.invalidate({ clientId });
      setIsDialogOpen(false);
      setFolderName("");
    }
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!folderName.trim()) return;
    createFolder.mutate({ clientId, name: folderName });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-50">Client Files</h2>
          <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm">Manage and organize assets for this client.</p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2">
              <Plus className="w-4 h-4" />
              New Folder
            </Button>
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
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
                  value={folderName}
                  onChange={(e) => setFolderName(e.target.value)}
                  autoFocus
                />
              </div>
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={createFolder.isPending || !folderName.trim()}
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                >
                  {createFolder.isPending && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                  Create Folder
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="flex h-32 items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-slate-300" />
        </div>
      ) : folders && folders.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {folders.map((folder: any) => (
            <Card 
              key={folder.id} 
              onClick={() => onSelectFolder(folder.id)}
              className="dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all group cursor-pointer h-full"
            >
              <div className="p-5 flex flex-col items-center text-center gap-3">
                <div className="w-12 h-12 rounded-full bg-slate-50 dark:bg-slate-900/50 flex items-center justify-center group-hover:bg-blue-50 dark:group-hover:bg-blue-900/20 transition-colors">
                  <Folder className="w-6 h-6 text-slate-400 group-hover:text-blue-500 transition-colors" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">{folder.name}</h3>
                  <p className="text-[11px] text-slate-400 font-medium mt-1">
                    {new Date(folder.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="border-dashed border-2 border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-[#0F172A] shadow-none">
          <div className="flex flex-col items-center justify-center py-20 text-center px-4">
            <div className="w-16 h-16 bg-white dark:bg-[#0F172A] rounded-full flex items-center justify-center mb-4 text-slate-300 shadow-sm">
              <Folder className="w-8 h-8" />
            </div>
            <h2 className="text-lg font-bold text-slate-700 dark:text-slate-200 mb-1">No folders yet</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mb-6">
              Create a folder to start organizing files and assets for this client.
            </p>
            <Button onClick={() => setIsDialogOpen(true)} className="bg-blue-600 hover:bg-blue-700 text-white">
              Create First Folder
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}

function FolderContentsView({ clientId, folderId, onBack }: { clientId: string, folderId: string, onBack: () => void }) {
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const utils = trpc.useUtils();
  const { data: files, isLoading } = trpc.clients.getFiles.useQuery({ folderId });

  const uploadFile = trpc.clients.uploadFile.useMutation({
    onSuccess: () => {
      utils.clients.getFiles.invalidate({ folderId });
      setIsUploading(false);
    },
    onError: (err) => {
      console.error(err);
      setIsUploading(false);
      alert("Failed to save file record.");
    }
  });

  const deleteFile = trpc.clients.deleteFile.useMutation({
    onSuccess: () => {
      utils.clients.getFiles.invalidate({ folderId });
    }
  });

  const getUploadUrl = trpc.clients.getUploadUrl.useMutation();

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    
    try {
      const ext = file.name.split('.').pop() || '';
      // 1. Get signed upload URL
      const { uploadUrl, storagePath } = await getUploadUrl.mutateAsync({
        clientId,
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
        clientId,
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
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <button 
          onClick={onBack}
          className="w-10 h-10 rounded-full bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:text-slate-50 hover:bg-slate-50 dark:hover:bg-[#1E293B] transition-colors shadow-sm"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-50 flex items-center gap-2">
            <Folder className="w-5 h-5 text-slate-400" />
            Folder Contents
          </h2>
        </div>
        <div className="ml-auto flex gap-2">
          <input 
            type="file" 
            className="hidden" 
            ref={fileInputRef} 
            onChange={handleFileUpload} 
          />
          <Button 
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            {isUploading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Upload className="w-4 h-4 mr-2" />}
            {isUploading ? "Uploading..." : "Upload File"}
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex h-32 items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-slate-300" />
        </div>
      ) : files && files.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {files.map((file: any) => (
            <Card key={file.id} className="border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all group overflow-hidden">
              <div className="h-32 bg-slate-50 dark:bg-slate-900/50 flex items-center justify-center text-slate-300 border-b border-slate-100 dark:border-slate-800 group-hover:bg-slate-100 dark:bg-slate-800 transition-colors">
                {getFileIcon(file.type)}
              </div>
              <div className="p-4 bg-white dark:bg-[#0F172A] relative group/card">
                <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100 truncate pr-8" title={file.name}>
                  {file.name}
                </h3>
                <div className="flex items-center justify-between mt-2">
                  <p className="text-[11px] text-slate-400 font-medium">
                    {file.size} • {new Date(file.created_at).toLocaleDateString()}
                  </p>
                </div>
                
                {/* Actions overlay */}
                <div className="absolute right-2 top-2 flex flex-col gap-2 opacity-0 group-hover/card:opacity-100 transition-opacity">
                  <a 
                    href={file.url || "#"}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-8 h-8 rounded-full bg-slate-50 dark:bg-slate-900/50 flex items-center justify-center text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                  >
                    <Download className="w-4 h-4" />
                  </a>
                  <button 
                    onClick={(e) => {
                      e.preventDefault();
                      if (confirm("Are you sure you want to delete this file?")) {
                        deleteFile.mutate({ id: file.id });
                      }
                    }}
                    className="w-8 h-8 rounded-full bg-slate-50 dark:bg-slate-900/50 flex items-center justify-center text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="border-dashed border-2 border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-[#0F172A] shadow-none">
          <div className="flex flex-col items-center justify-center py-20 text-center px-4">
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
