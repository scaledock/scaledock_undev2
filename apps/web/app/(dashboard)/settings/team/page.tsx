"use client";

import { useState } from "react";
import { trpc } from "@/lib/trpc/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, Plus, MoreHorizontal, LayoutGrid, List, Building2 } from "lucide-react";
import { TeamMemberDrawer } from "@/components/TeamMemberDrawer";
import { InviteMemberModal } from "@/components/InviteMemberModal";
import { DepartmentsManagerModal } from "@/components/DepartmentsManagerModal";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { usePermissions } from "@/components/providers/PermissionsProvider";
import { EmptyState } from "@/components/ui/empty-state";
import { Users } from "lucide-react";

export default function TeamPage() {
  const { roleName, isLoading: permsLoading, user } = usePermissions();
  const { data: team, isLoading: teamLoading } = trpc.team.getAll.useQuery();
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState<"card" | "table">("card");
  
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [deptModalOpen, setDeptModalOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);

  const canManageTeam = roleName === 'owner' || roleName === 'admin';

  const filteredTeam = team?.filter((t) => {
    if (!canManageTeam && t.user.id !== user?.id) return false;

    if (!search) return true;
    const s = search.toLowerCase();
    return (
      t.user.name.toLowerCase().includes(s) ||
      t.user.email.toLowerCase().includes(s) ||
      t.user.role.toLowerCase().includes(s)
    );
  }) || [];

  const handleEdit = (id: string) => {
    setSelectedMemberId(id);
    setDrawerOpen(true);
  };

  const isLoading = teamLoading || permsLoading;

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-12 w-1/3" />
        <Skeleton className="h-[400px] w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-20">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Team Members</h2>
          <p className="text-slate-500 dark:text-slate-400">Manage your agency's team, roles, and salaries.</p>
        </div>
        {canManageTeam && (
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setDeptModalOpen(true)} className="shrink-0 gap-2">
              <Building2 className="w-4 h-4" />
              Departments
            </Button>
            <Button onClick={() => setInviteModalOpen(true)} className="shrink-0 gap-2">
              <Plus className="w-4 h-4" />
              Invite Member
            </Button>
          </div>
        )}
      </div>

      {/* Summary Bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Total Members</p>
              <h3 className="text-2xl font-bold">{team?.length || 0}</h3>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Active</p>
              <h3 className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{team?.filter(t => t.user.status === 'Active').length || 0}</h3>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Inactive / Leave</p>
              <h3 className="text-2xl font-bold text-amber-600 dark:text-amber-400">{team?.filter(t => t.user.status !== 'Active').length || 0}</h3>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div className="relative w-full max-w-sm">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-500 dark:text-slate-400" />
          <Input 
            placeholder="Search by name, email, or role..." 
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        
        <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as any)} className="w-[120px]">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="card"><LayoutGrid className="w-4 h-4" /></TabsTrigger>
            <TabsTrigger value="table"><List className="w-4 h-4" /></TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {viewMode === "card" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTeam.map((member) => (
            <Card key={member.user.id} className="overflow-hidden hover:border-slate-300 dark:hover:border-slate-700 transition-colors">
              <CardContent className="p-0">
                <div 
                  className="p-5 flex items-start gap-4 cursor-pointer" 
                  onClick={() => handleEdit(member.user.id)}
                >
                  <div className="w-12 h-12 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-lg shrink-0">
                    {member.user.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start">
                      <h4 className="font-semibold text-slate-900 dark:text-slate-50 truncate">{member.user.name}</h4>
                      <div onClick={(e) => e.stopPropagation()}>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0"><MoreHorizontal className="w-4 h-4" /></Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleEdit(member.user.id)}>Edit Profile</DropdownMenuItem>
                            <DropdownMenuItem className="text-red-600 dark:text-red-400">Deactivate</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>
                    <p className="text-sm text-slate-500 dark:text-slate-400 truncate">{member.user.email}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Badge variant="secondary" className="bg-blue-50 dark:bg-blue-900/20 text-blue-700 border-blue-200">{member.user.role}</Badge>
                      {member.department && <Badge variant="outline">{member.department.name}</Badge>}
                      <Badge variant="outline" className={member.user.status === 'Active' ? 'text-emerald-600 dark:text-emerald-400 border-emerald-200' : 'text-amber-600 dark:text-amber-400 border-amber-200'}>
                        {member.user.status}
                      </Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="border rounded-md bg-white dark:bg-[#0F172A] overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredTeam.map((member: any) => (
                <TableRow key={member.user.id} className="cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50" onClick={() => handleEdit(member.user.id)}>
                  <TableCell>
                    <div className="font-medium">{member.user.name}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">{member.user.email}</div>
                  </TableCell>
                  <TableCell><Badge variant="secondary">{member.role?.name}</Badge></TableCell>
                  <TableCell>{member.department?.name || "-"}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${member.user.status === 'Active' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                      <span className="text-sm">{member.user.status}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                    {(canManageTeam || member.user.id === user?.id) && (
                      <Button variant="ghost" size="sm" onClick={() => handleEdit(member.user.id)}>Edit</Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {team?.length === 0 ? (
        <EmptyState
          icon={Users}
          heading="Build your team"
          subtext="Invite team members to collaborate on projects and manage clients."
          buttonText="Invite Member"
          onButtonClick={() => setInviteModalOpen(true)}
        />
      ) : filteredTeam.length === 0 ? (
        <div className="text-center py-12 text-slate-500 dark:text-slate-400 border rounded-lg border-dashed">
          No team members found matching your search.
        </div>
      ) : null}

      <InviteMemberModal open={inviteModalOpen} onOpenChange={setInviteModalOpen} />
      <DepartmentsManagerModal open={deptModalOpen} onOpenChange={setDeptModalOpen} />
      <TeamMemberDrawer open={drawerOpen} onOpenChange={setDrawerOpen} memberId={selectedMemberId} />
    </div>
  );
}
