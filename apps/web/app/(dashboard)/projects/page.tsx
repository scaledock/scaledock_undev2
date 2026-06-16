"use client";

import { trpc } from "@/lib/trpc/client";
import { Button } from "@/components/ui/button";
import { Plus, FolderKanban, CheckSquare, Clock, User } from "lucide-react";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { FolderOpen } from "lucide-react";

export default function ProjectsPage() {
  const { data: projects, isLoading: isLoadingProjects, refetch } = trpc.projects.list.useQuery();
  const { data: clients } = trpc.clients.list.useQuery();
  const { data: teamMembers } = trpc.projects.getTeamMembers.useQuery();
  
  const [open, setOpen] = useState(false);
  const [selectedClient, setSelectedClient] = useState("");
  const [selectedOwner, setSelectedOwner] = useState("");
  
  const createMutation = trpc.projects.create.useMutation({
    onSuccess: () => {
      refetch();
      setOpen(false);
      setSelectedClient("");
      setSelectedOwner("");
    }
  });

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    createMutation.mutate({
      name: formData.get("name") as string,
      clientId: selectedClient,
      ownerId: selectedOwner || undefined,
      startDate: formData.get("startDate") as string || undefined,
      dueDate: formData.get("dueDate") as string || undefined,
    });
  };

  // Group projects by client
  const projectsByClient = projects?.reduce((acc, project) => {
    const clientName = project.clientName || "Unknown Client";
    if (!acc[clientName]) acc[clientName] = [];
    acc[clientName].push(project);
    return acc;
  }, {} as Record<string, any[]>) || {};

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">Projects & Campaigns</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Manage active projects and deliverables across your clients.</p>
        </div>
        
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="bg-brand-blue hover:bg-brand-blue/90 gap-2">
              <Plus className="w-4 h-4" />
              New Project
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Create New Project</DialogTitle>
            </DialogHeader>
            <form onSubmit={onSubmit} className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label htmlFor="name">Project Name</Label>
                <Input id="name" name="name" required placeholder="e.g. Website Redesign" className="focus-visible:ring-brand-blue" />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Client</Label>
                  <Select value={selectedClient} onValueChange={setSelectedClient} required>
                    <SelectTrigger className="focus:ring-brand-blue">
                      <SelectValue placeholder="Select a client..." />
                    </SelectTrigger>
                    <SelectContent>
                      {clients?.map(c => (
                        <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Project Owner</Label>
                  <Select value={selectedOwner} onValueChange={setSelectedOwner}>
                    <SelectTrigger className="focus:ring-brand-blue">
                      <SelectValue placeholder="Assign owner..." />
                    </SelectTrigger>
                    <SelectContent>
                      {teamMembers?.map(member => (
                        <SelectItem key={member.id} value={member.id}>{member.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="startDate">Start Date</Label>
                  <Input id="startDate" name="startDate" type="date" className="focus-visible:ring-brand-blue" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="dueDate">Due Date</Label>
                  <Input id="dueDate" name="dueDate" type="date" className="focus-visible:ring-brand-blue" />
                </div>
              </div>
              
              <Button type="submit" className="w-full bg-brand-blue hover:bg-brand-blue/90 mt-2" disabled={createMutation.isPending || !selectedClient}>
                {createMutation.isPending ? "Creating..." : "Create Project"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoadingProjects ? (
        <div className="text-center py-12 text-slate-500 dark:text-slate-400">Loading projects...</div>
      ) : projects?.length === 0 ? (
        <EmptyState
          icon={FolderOpen}
          heading="No projects yet"
          subtext="Create your first project and start tracking tasks, deadlines and progress."
          buttonText="Create Project"
          onButtonClick={() => setOpen(true)}
        />
      ) : (
        <div className="space-y-8">
          {Object.entries(projectsByClient).map(([clientName, clientProjects]) => (
            <div key={clientName} className="space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
                <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">{clientName}</h2>
                <Badge variant="secondary" className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-none rounded-full">
                  {clientProjects.length} {clientProjects.length === 1 ? 'Project' : 'Projects'}
                </Badge>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {clientProjects.map(project => (
                  <Link href={`/projects/${project.id}`} key={project.id} className="block group">
                    <Card className="dark:bg-[#0F172A] hover:shadow-md transition-all border-slate-200 dark:border-slate-800 h-full flex flex-col hover:border-brand-blue/30 group-hover:-translate-y-1">
                      <CardHeader className="pb-3 pt-5 px-5 flex-none">
                        <div className="flex justify-between items-start mb-2">
                          <Badge variant={project.status === 'Active' ? 'default' : 'secondary'} 
                            className={project.status === 'Active' ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-100 dark:bg-emerald-900/40 border-emerald-200 shadow-sm' : ''}>
                            {project.status}
                          </Badge>
                          {project.ownerName && (
                            <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-full flex items-center gap-1">
                              <User className="w-3 h-3" />
                              {project.ownerName}
                            </span>
                          )}
                        </div>
                        <CardTitle className="text-lg font-bold text-slate-900 dark:text-slate-50 leading-tight group-hover:text-brand-blue transition-colors">
                          {project.name}
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="px-5 pb-5 pt-0 flex-1 flex flex-col justify-end">
                        
                        <div className="flex items-center justify-between text-sm text-slate-500 dark:text-slate-400 mb-4">
                          <div className="flex items-center gap-1.5 font-medium">
                            <CheckSquare className="w-4 h-4 text-slate-400" />
                            {project.taskCount || 0} Tasks
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Clock className="w-4 h-4 text-slate-400" />
                            {project.due_date ? new Date(project.due_date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : 'No date'}
                          </div>
                        </div>

                        {/* Assignee Avatars */}
                        <div className="flex -space-x-2 overflow-hidden mt-auto border-t border-slate-100 dark:border-slate-800 pt-3">
                          {project.assignees && project.assignees.length > 0 ? (
                            project.assignees.slice(0, 4).map((assignee: any) => (
                              <div key={assignee.user_id} className="inline-block h-7 w-7 rounded-full ring-2 ring-white bg-gradient-to-br from-brand-blue to-indigo-500 flex items-center justify-center text-[10px] font-bold text-white shadow-sm" title={assignee.name}>
                                {assignee.name.substring(0, 2).toUpperCase()}
                              </div>
                            ))
                          ) : (
                            <div className="text-xs text-slate-400 italic">No assigned team</div>
                          )}
                          {project.assignees && project.assignees.length > 4 && (
                            <div className="inline-block h-7 w-7 rounded-full ring-2 ring-white bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-[10px] font-bold text-slate-600 dark:text-slate-300 shadow-sm">
                              +{project.assignees.length - 4}
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
