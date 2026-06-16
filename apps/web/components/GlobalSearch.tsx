"use client";

import { useState, useEffect } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Search, Loader2, Users, FolderKanban, CheckSquare, ArrowRight } from "lucide-react";
import { trpc } from "@/lib/trpc/client";
import { useRouter } from "next/navigation";

export function GlobalSearch({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const [query, setQuery] = useState("");
  const router = useRouter();
  
  const { data: clients, isLoading: isLoadingClients } = trpc.clients.list.useQuery(undefined, { enabled: open });
  const { data: projects, isLoading: isLoadingProjects } = trpc.projects.list.useQuery(undefined, { enabled: open });

  // Handle Cmd+K shortcut
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        onOpenChange(true);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, [onOpenChange]);

  const isLoading = isLoadingClients || isLoadingProjects;

  const filteredClients = clients?.filter(c => c.name.toLowerCase().includes(query.toLowerCase())) || [];
  const filteredProjects = projects?.filter(p => p.name.toLowerCase().includes(query.toLowerCase())) || [];

  const navigateTo = (url: string) => {
    onOpenChange(false);
    router.push(url);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[550px] p-0 gap-0 overflow-hidden bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 shadow-2xl rounded-xl">
        <div className="flex items-center border-b border-slate-200 dark:border-slate-800 px-4 py-3 bg-white dark:bg-slate-900">
          <Search className="w-5 h-5 text-slate-400 mr-3 shrink-0" />
          <Input 
            value={query}
            onChange={e => setQuery(e.target.value)}
            className="flex-1 border-0 focus-visible:ring-0 shadow-none px-0 text-base bg-transparent text-slate-900 dark:text-slate-50 h-8"
            placeholder="Search clients, projects... (Cmd+K)" 
            autoFocus
          />
          {isLoading && <Loader2 className="w-4 h-4 animate-spin text-slate-400 ml-2" />}
        </div>
        
        <div className="max-h-[350px] overflow-y-auto p-2">
          {!query && !isLoading && (
            <div className="px-4 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
              Type to start searching...
            </div>
          )}
          
          {query && !isLoading && filteredClients.length === 0 && filteredProjects.length === 0 && (
            <div className="px-4 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
              No results found for "{query}"
            </div>
          )}

          {query && filteredClients.length > 0 && (
            <div className="mb-4">
              <div className="px-2 py-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Clients
              </div>
              <div className="space-y-1">
                {filteredClients.map(client => (
                  <button
                    key={client.id}
                    onClick={() => navigateTo(`/clients/${client.id}`)}
                    className="w-full flex items-center justify-between px-2 py-2 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800/50 transition-colors text-left"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                        <Users className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-sm font-medium text-slate-900 dark:text-slate-100">{client.name}</div>
                        <div className="text-xs text-slate-500">{client.type}</div>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-300" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {query && filteredProjects.length > 0 && (
            <div>
              <div className="px-2 py-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Projects
              </div>
              <div className="space-y-1">
                {filteredProjects.map(project => (
                  <button
                    key={project.id}
                    onClick={() => navigateTo(`/projects/${project.id}`)}
                    className="w-full flex items-center justify-between px-2 py-2 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800/50 transition-colors text-left"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                        <FolderKanban className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-sm font-medium text-slate-900 dark:text-slate-100">{project.name}</div>
                        <div className="text-xs text-slate-500">{project.clientName}</div>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-300" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
