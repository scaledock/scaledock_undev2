"use client";

import { useState } from "react";
import { trpc } from "@/lib/trpc/client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Plus, Trash2, CheckCircle2, ShieldAlert } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";

export function AgencyServicesManager() {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isCustomServiceMode, setIsCustomServiceMode] = useState(false);
  const [customServiceName, setCustomServiceName] = useState("");
  const [customServiceCategory, setCustomServiceCategory] = useState("Custom");
  const [selectedMasterServices, setSelectedMasterServices] = useState<string[]>([]);

  const { data: agencyServices, refetch: refetchAgencyServices } = trpc.services.getAgencyServices.useQuery();
  const { data: masterServices } = trpc.services.getMasterList.useQuery();

  const addAgencyServiceMutation = trpc.services.addAgencyService.useMutation({
    onSuccess: () => refetchAgencyServices(),
  });

  const addCustomServiceMutation = trpc.services.addCustomService.useMutation({
    onSuccess: () => {
      refetchAgencyServices();
      setCustomServiceName("");
      setIsCustomServiceMode(false);
    },
  });

  const removeAgencyServiceMutation = trpc.services.removeAgencyService.useMutation({
    onSuccess: () => refetchAgencyServices(),
    onError: (err) => alert(err.message),
  });

  const activeServiceIds = new Set(agencyServices?.map((s) => s.id) || []);
  const availableMasterServices = masterServices?.filter(s => !activeServiceIds.has(s.id)) || [];

  const handleAddSelected = async () => {
    for (const serviceId of selectedMasterServices) {
      await addAgencyServiceMutation.mutateAsync({ serviceId });
    }
    setSelectedMasterServices([]);
    setIsAddModalOpen(false);
  };

  const handleAddCustom = async () => {
    if (!customServiceName.trim()) return;
    await addCustomServiceMutation.mutateAsync({
      name: customServiceName,
      category: customServiceCategory,
    });
    setIsAddModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <Card className="shadow-sm border-slate-200">
        <CardHeader className="flex flex-row items-center justify-between pb-4 border-b border-slate-100 bg-slate-50/50">
          <div>
            <CardTitle className="text-lg">Active Services</CardTitle>
            <CardDescription>The services your agency currently offers to clients.</CardDescription>
          </div>
          <Button onClick={() => setIsAddModalOpen(true)} className="bg-blue-600 hover:bg-blue-700 text-white gap-2">
            <Plus className="w-4 h-4" />
            Add Service
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          {agencyServices?.length === 0 ? (
            <div className="p-8 text-center text-slate-500">
              <p>No services configured yet.</p>
              <Button variant="link" onClick={() => setIsAddModalOpen(true)} className="mt-2 text-blue-600">
                Add your first service
              </Button>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {agencyServices?.map((service) => (
                <li key={service.id} className="flex items-center justify-between p-4 hover:bg-slate-50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="bg-blue-100 text-blue-600 p-2 rounded-md">
                      <CheckCircle2 className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900">{service.name}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                          {service.category}
                        </span>
                        {service.is_custom && (
                          <span className="text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">
                            Custom
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="text-red-500 hover:text-red-700 hover:bg-red-50"
                    onClick={() => {
                      if (confirm(`Remove ${service.name} from your agency's services?`)) {
                        removeAgencyServiceMutation.mutate({ serviceId: service.id });
                      }
                    }}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>Add Services</DialogTitle>
          </DialogHeader>

          <div className="flex gap-2 border-b border-slate-100 pb-4 mb-4">
            <Button 
              variant={!isCustomServiceMode ? "default" : "ghost"} 
              className={!isCustomServiceMode ? "bg-slate-900 text-white" : "text-slate-600"}
              onClick={() => setIsCustomServiceMode(false)}
            >
              From Master List
            </Button>
            <Button 
              variant={isCustomServiceMode ? "default" : "ghost"} 
              className={isCustomServiceMode ? "bg-slate-900 text-white" : "text-slate-600"}
              onClick={() => setIsCustomServiceMode(true)}
            >
              Create Custom Service
            </Button>
          </div>

          {!isCustomServiceMode ? (
            <div className="space-y-4">
              <div className="max-h-[300px] overflow-y-auto border border-slate-100 rounded-md p-2 space-y-1">
                {availableMasterServices.length === 0 ? (
                  <p className="text-slate-500 p-4 text-center text-sm">All master services are already added.</p>
                ) : (
                  availableMasterServices.map((service) => (
                    <label key={service.id} className="flex items-center gap-3 p-3 rounded-md hover:bg-slate-50 cursor-pointer border border-transparent hover:border-slate-100 transition-colors">
                      <Checkbox 
                        checked={selectedMasterServices.includes(service.id)}
                        onCheckedChange={(checked) => {
                          if (checked) setSelectedMasterServices(prev => [...prev, service.id]);
                          else setSelectedMasterServices(prev => prev.filter(id => id !== service.id));
                        }}
                      />
                      <div>
                        <p className="font-medium text-slate-900 text-sm">{service.name}</p>
                        <p className="text-xs text-slate-500">{service.category}</p>
                      </div>
                    </label>
                  ))
                )}
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsAddModalOpen(false)}>Cancel</Button>
                <Button 
                  onClick={handleAddSelected} 
                  disabled={selectedMasterServices.length === 0 || addAgencyServiceMutation.isPending}
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                >
                  {addAgencyServiceMutation.isPending ? "Adding..." : `Add ${selectedMasterServices.length} Selected`}
                </Button>
              </DialogFooter>
            </div>
          ) : (
            <div className="space-y-4 py-2">
              <div className="bg-blue-50 border border-blue-100 rounded-lg p-4 flex gap-3 text-blue-800 text-sm mb-4">
                <ShieldAlert className="w-5 h-5 shrink-0" />
                <p>Custom services are unique to your agency. Make sure this service isn't already available in the master list before creating a new one.</p>
              </div>
              <div className="space-y-2">
                <Label>Service Name</Label>
                <Input 
                  placeholder="e.g. Specialized LinkedIn Outreach" 
                  value={customServiceName}
                  onChange={(e) => setCustomServiceName(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Category</Label>
                <Input 
                  placeholder="e.g. Social Media, SEO, Web Dev" 
                  value={customServiceCategory}
                  onChange={(e) => setCustomServiceCategory(e.target.value)}
                />
              </div>
              <DialogFooter className="mt-6">
                <Button variant="outline" onClick={() => setIsAddModalOpen(false)}>Cancel</Button>
                <Button 
                  onClick={handleAddCustom}
                  disabled={!customServiceName.trim() || addCustomServiceMutation.isPending}
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                >
                  {addCustomServiceMutation.isPending ? "Creating..." : "Create & Add Service"}
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
