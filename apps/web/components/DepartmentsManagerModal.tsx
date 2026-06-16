import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { trpc } from "@/lib/trpc/client";
import { toast } from "@/hooks/use-toast";
import { Plus, Trash2, Building2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export function DepartmentsManagerModal({ open, onOpenChange }: { open: boolean, onOpenChange: (open: boolean) => void }) {
  const utils = trpc.useUtils();
  const { data: departments, isLoading } = trpc.departments.getAll.useQuery(undefined, { enabled: open });
  const [newDeptName, setNewDeptName] = useState("");

  const createMutation = trpc.departments.create.useMutation({
    onSuccess: () => {
      utils.departments.getAll.invalidate();
      setNewDeptName("");
      toast({ title: "Department created", description: "Successfully added a new department." });
    },
    onError: (err) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  });

  const deleteMutation = trpc.departments.delete.useMutation({
    onSuccess: () => {
      utils.departments.getAll.invalidate();
      toast({ title: "Department deleted" });
    },
    onError: (err) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDeptName.trim()) return;
    createMutation.mutate({ name: newDeptName.trim() });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Building2 className="w-5 h-5 text-blue-600" />
            Manage Departments
          </DialogTitle>
          <DialogDescription>
            Add or remove custom departments for your agency.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 pt-4">
          <form onSubmit={handleCreate} className="flex gap-2 items-end">
            <div className="flex-1 space-y-1">
              <Label htmlFor="deptName">New Department Name</Label>
              <Input
                id="deptName"
                placeholder="e.g. Design, Operations..."
                value={newDeptName}
                onChange={(e) => setNewDeptName(e.target.value)}
              />
            </div>
            <Button type="submit" disabled={!newDeptName.trim() || createMutation.isPending}>
              {createMutation.isPending ? "Adding..." : "Add"}
            </Button>
          </form>

          <div className="border rounded-md mt-4 max-h-[300px] overflow-y-auto">
            {isLoading ? (
              <div className="p-4 space-y-2">
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-8 w-full" />
              </div>
            ) : departments?.length === 0 ? (
              <div className="p-4 text-center text-slate-500 text-sm">
                No custom departments found. Add one above!
              </div>
            ) : (
              <ul className="divide-y">
                {departments?.map((dept) => (
                  <li key={dept.id} className="p-3 flex items-center justify-between hover:bg-slate-50">
                    <span className="font-medium text-sm">{dept.name}</span>
                    {dept.agency_id && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-red-500 hover:text-red-700 hover:bg-red-50 h-8 w-8"
                        onClick={() => {
                          if (confirm(`Delete department ${dept.name}?`)) {
                            deleteMutation.mutate({ id: dept.id });
                          }
                        }}
                        disabled={deleteMutation.isPending}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
