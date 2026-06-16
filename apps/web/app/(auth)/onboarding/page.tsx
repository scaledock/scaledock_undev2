"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { trpc } from "@/lib/trpc/client";
import { supabase } from "@/lib/supabase";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "@/hooks/use-toast";

// Form Schema
const onboardingSchema = z.object({
  // Step 1: Agency Profile
  agencyName: z.string().min(2, "Agency name must be at least 2 characters"),
  primaryColor: z.string(),
  secondaryColor: z.string().optional(),
  website: z.string().optional(),
  supportEmail: z.string().email("Invalid email").optional().or(z.literal("")),
  timezone: z.string().optional(),
  gstNumber: z.string().optional(),

  // Step 2: Services
  // We'll manage this manually in a custom state to easily handle complex UI, 
  // but we can also use RHF if preferred. Let's just use manual state for services to make custom additions easier.
  
  // Step 3: First Client
  clientName: z.string().optional(),
  clientType: z.string().optional(),
  monthlyBudget: z.string().optional(),
  clientContactName: z.string().optional(),
  clientContactEmail: z.string().optional().or(z.literal("")),
  clientContactPhone: z.string().optional(),
  // clientServices handled manually

  // Step 4: Team
  // handled manually
});

type OnboardingFormValues = z.infer<typeof onboardingSchema>;

type ServiceItem = { id?: string; name: string; category: string; isCustom: boolean; selected: boolean };
type TeamMember = { email: string; role: string };

function OnboardingContent() {
  const [step, setStep] = useState(1);
  const router = useRouter();
  const searchParams = useSearchParams();
  const selectedPlan = searchParams.get('plan') || undefined;
  const couponCode = searchParams.get('coupon') || undefined;
  const couponPassword = searchParams.get('pass') || undefined;
  
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoUploading, setLogoUploading] = useState(false);

  const { data: masterServices, isLoading: servicesLoading } = trpc.services.getMasterList.useQuery();
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [masterInitialized, setMasterInitialized] = useState(false);
  const [customServiceName, setCustomServiceName] = useState("");
  
  // First Client Services State
  const [clientServices, setClientServices] = useState<string[]>([]); // names of selected services
  
  // Team Members State
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([{ email: "", role: "Manager" }]);

  const form = useForm<OnboardingFormValues>({
    resolver: zodResolver(onboardingSchema),
    defaultValues: {
      agencyName: "",
      primaryColor: "#2563EB",
      secondaryColor: "#1E40AF",
      website: "",
      supportEmail: "",
      timezone: "Asia/Kolkata",
      gstNumber: "",
      clientName: "",
      clientType: "",
      monthlyBudget: "",
      clientContactName: "",
      clientContactEmail: "",
      clientContactPhone: "",
    },
  });

  // Initialize services when loaded
  useEffect(() => {
    if (masterServices && masterServices.length > 0 && !masterInitialized) {
      setServices(prev => {
        // Only add master services that aren't already in the list
        const existingNames = new Set(prev.map(p => p.name));
        const newMasterServices = masterServices
          .filter(s => !existingNames.has(s.name))
          .map(s => ({ ...s, isCustom: false, selected: false }));
        return [...newMasterServices, ...prev];
      });
      setMasterInitialized(true);
    }
  }, [masterServices, masterInitialized]);

  const completeMutation = trpc.onboarding.complete.useMutation({
    onSuccess: () => {
      router.push("/dashboard");
    },
    onError: (error) => {
      console.error("Failed to complete setup:", error);
    }
  });

  const getUploadUrl = trpc.agency.getUploadUrl.useMutation();

  const handleLogoUpload = async (): Promise<string | undefined> => {
    if (!logoFile) return undefined;
    setLogoUploading(true);
    try {
      const fileExt = logoFile.name.split('.').pop() || 'png';
      
      const { uploadUrl, storagePath } = await getUploadUrl.mutateAsync({
        fileName: 'onboarding-logo',
        fileExtension: fileExt
      });
      
      const response = await fetch(uploadUrl, {
        method: 'PUT',
        body: logoFile,
        headers: {
          'Content-Type': logoFile.type || 'image/png',
        },
      });

      if (!response.ok) {
        console.error("Upload error");
        return undefined; 
      }

      return storagePath;
    } catch (e) {
      console.error("Upload failed", e);
      return undefined;
    } finally {
      setLogoUploading(false);
    }
  };

  const onSubmit = async (data: OnboardingFormValues) => {
    // Collect all data
    const selectedServices = services.filter(s => s.selected);
    if (selectedServices.length === 0) {
      alert("Please select at least one service.");
      setStep(2);
      return;
    }

    const uploadedLogoUrl = await handleLogoUpload();

    const validTeamMembers = teamMembers.filter(t => t.email.trim() !== "");

    completeMutation.mutate({
      ...data,
      agencyLogoUrl: uploadedLogoUrl,
      services: selectedServices.map(s => ({
        id: s.id,
        name: s.name,
        category: s.category || "Custom",
        isCustom: s.isCustom
      })),
      clientName: data.clientName || "",
      clientType: data.clientType || "",
      clientServices: clientServices,
      teamEmails: validTeamMembers,
      selectedPlan,
      couponCode,
      couponPassword,
    });
  };

  const nextStep = () => setStep((prev) => prev + 1);
  const prevStep = () => setStep((prev) => prev - 1);

  const { data: userStatus, isLoading: statusLoading } = trpc.onboarding.checkUserStatus.useQuery();
  const { data: invite, isLoading: inviteLoading } = trpc.onboarding.checkInvitation.useQuery(undefined, {
    enabled: !statusLoading && !userStatus?.onboarded,
  });
  
  const acceptClientInviteMutation = trpc.onboarding.acceptClientInvitation.useMutation({
    onSuccess: () => router.push("/portal"),
    onError: (err) => toast({ title: "Error", description: err.message, variant: "destructive" })
  });

  const acceptTeamInviteMutation = trpc.onboarding.acceptTeamInvitation.useMutation({
    onSuccess: () => router.push("/dashboard"),
    onError: (err) => toast({ title: "Error", description: err.message, variant: "destructive" })
  });

  useEffect(() => {
    if (userStatus?.onboarded) {
      if (userStatus.role === 'client') router.push('/portal');
      else router.push('/dashboard');
    }
  }, [userStatus, router]);

  if (statusLoading || (inviteLoading && !userStatus?.onboarded)) {
    return <div className="text-center py-20 text-slate-500">Loading...</div>;
  }

  if (userStatus?.onboarded) return <div className="text-center py-20 text-slate-500">Redirecting...</div>;

  if (invite && (invite as any).error) {
    return (
      <div className="min-h-[100dvh] bg-slate-50 flex flex-col items-center justify-center p-4">
        <Card className="w-full max-w-md shadow-xl border-none p-6 text-center text-red-500 font-medium">
          Error checking invitation: {(invite as any).error}
        </Card>
      </div>
    );
  }

  if (invite) {
    const isClient = (invite as any).inviteType === 'client';
    const isPending = isClient ? acceptClientInviteMutation.isPending : acceptTeamInviteMutation.isPending;
    
    const handleAccept = () => {
      if (isClient) {
        acceptClientInviteMutation.mutate({ inviteId: (invite as any).inviteId });
      } else {
        acceptTeamInviteMutation.mutate({ inviteId: (invite as any).inviteId });
      }
    };

    return (
      <div className="w-full max-w-md">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl text-center">You've been invited!</CardTitle>
            <CardDescription className="text-center">
              {(invite as any).agencyName} has invited you to join their {isClient ? 'Client Portal' : 'Agency Team'}.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center py-6">
            <Button className="bg-blue-600 w-full" onClick={handleAccept} disabled={isPending}>
              {isPending ? "Accepting..." : `Accept Invitation & Go to ${isClient ? 'Portal' : 'Dashboard'}`}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Helper for services grouping
  const groupedServices = services.reduce((acc, service) => {
    const cat = service.category || "Custom";
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(service);
    return acc;
  }, {} as Record<string, ServiceItem[]>);

  const handleServiceToggle = (serviceName: string) => {
    setServices(prev => prev.map(s => s.name === serviceName ? { ...s, selected: !s.selected } : s));
  };

  const handleAddCustomService = () => {
    if (!customServiceName.trim()) return;
    setServices(prev => [...prev, { name: customServiceName.trim(), category: "Custom", isCustom: true, selected: true }]);
    setCustomServiceName("");
  };

  return (
    <div className="w-full max-w-2xl py-8">
      <div className="mb-8 flex justify-between items-center px-2">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className={`h-2 flex-1 mx-1 rounded-full transition-colors ${step >= i ? 'bg-blue-600' : 'bg-slate-200'}`} />
        ))}
      </div>

      <Card className="shadow-lg border-0">
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardHeader className="bg-slate-50/50 border-b border-slate-100 pb-6">
            <CardTitle className="text-2xl text-slate-900">
              {step === 1 && "Agency Profile"}
              {step === 2 && "Services Selection"}
              {step === 3 && "Add First Client"}
              {step === 4 && "Invite Team Members"}
              {step === 5 && "Integrations Preview"}
            </CardTitle>
            <CardDescription className="text-base mt-2">
              {step === 1 && "Let's set up your agency branding and details."}
              {step === 2 && "Select the services your agency offers."}
              {step === 3 && "Add your first client to start managing their projects."}
              {step === 4 && "Invite your team members to collaborate."}
              {step === 5 && "Connect your tools (Coming Soon)."}
            </CardDescription>
          </CardHeader>
          
          <CardContent className="p-6">
            
            {/* STEP 1: AGENCY PROFILE */}
            <div className={step === 1 ? "space-y-6" : "hidden"}>
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2 col-span-2 md:col-span-1">
                  <Label htmlFor="agencyName">Agency Name *</Label>
                  <Input id="agencyName" placeholder="Acme Media" {...form.register("agencyName")} required />
                </div>
                <div className="space-y-2 col-span-2 md:col-span-1">
                  <Label htmlFor="website">Website URL</Label>
                  <Input id="website" placeholder="https://acme.com" {...form.register("website")} />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="logo">Agency Logo (PNG/SVG)</Label>
                <Input id="logo" type="file" accept="image/png, image/svg+xml, image/jpeg" onChange={(e) => setLogoFile(e.target.files?.[0] || null)} />
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="primaryColor">Primary Brand Color</Label>
                  <div className="flex gap-4 items-center">
                    <Input id="primaryColor" type="color" className="w-14 h-12 p-1 cursor-pointer" {...form.register("primaryColor")} />
                    <Input className="flex-1 font-mono" value={form.watch("primaryColor")} readOnly />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="secondaryColor">Secondary/Accent Color</Label>
                  <div className="flex gap-4 items-center">
                    <Input id="secondaryColor" type="color" className="w-14 h-12 p-1 cursor-pointer" {...form.register("secondaryColor")} />
                    <Input className="flex-1 font-mono" value={form.watch("secondaryColor")} readOnly />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="supportEmail">Support/Contact Email</Label>
                  <Input id="supportEmail" type="email" placeholder="support@acme.com" {...form.register("supportEmail")} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="timezone">Timezone</Label>
                  <Select onValueChange={(v) => form.setValue("timezone", v)} defaultValue={form.getValues("timezone")}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select Timezone" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Asia/Kolkata">Asia/Kolkata (IST)</SelectItem>
                      <SelectItem value="America/New_York">America/New_York (EST)</SelectItem>
                      <SelectItem value="Europe/London">Europe/London (GMT)</SelectItem>
                      <SelectItem value="Australia/Sydney">Australia/Sydney (AEST)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="gstNumber">GST Number (Optional)</Label>
                <Input id="gstNumber" placeholder="22AAAAA0000A1Z5" {...form.register("gstNumber")} />
              </div>
            </div>

            {/* STEP 2: SERVICES SELECTION */}
            <div className={step === 2 ? "space-y-6" : "hidden"}>
              {servicesLoading ? (
                <p>Loading services...</p>
              ) : (
                <div className="max-h-[400px] overflow-y-auto pr-2 space-y-6">
                  {Object.entries(groupedServices).map(([category, svcs]) => (
                    <div key={category} className="space-y-3">
                      <h4 className="font-semibold text-slate-800 border-b pb-2">{category}</h4>
                      <div className="grid grid-cols-2 gap-3">
                        {svcs.map(svc => (
                          <div key={svc.name} className="flex items-start space-x-3 p-2 rounded-md hover:bg-slate-50 transition-colors">
                            <Checkbox 
                              id={`svc-${svc.name}`} 
                              checked={svc.selected}
                              onCheckedChange={() => handleServiceToggle(svc.name)}
                            />
                            <Label htmlFor={`svc-${svc.name}`} className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer">
                              {svc.name}
                            </Label>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="pt-4 border-t border-slate-100 flex gap-3 items-end">
                <div className="flex-1 space-y-2">
                  <Label htmlFor="customService">Can't find a service?</Label>
                  <Input 
                    id="customService" 
                    placeholder="E.g. Billboard Advertising" 
                    value={customServiceName} 
                    onChange={e => setCustomServiceName(e.target.value)} 
                    onKeyDown={(e) => { if(e.key==='Enter'){ e.preventDefault(); handleAddCustomService(); } }}
                  />
                </div>
                <Button type="button" variant="secondary" onClick={handleAddCustomService}>
                  <Plus className="w-4 h-4 mr-2" /> Add Custom
                </Button>
              </div>
            </div>

            {/* STEP 3: ADD FIRST CLIENT */}
            <div className={step === 3 ? "space-y-6" : "hidden"}>
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="clientName">Client Name</Label>
                  <Input id="clientName" placeholder="Globex Corp" {...form.register("clientName")} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="clientType">Client Type</Label>
                  <Select onValueChange={(v) => form.setValue("clientType", v)}>
                    <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="D2C">D2C</SelectItem>
                      <SelectItem value="E-commerce">E-commerce</SelectItem>
                      <SelectItem value="Local Business">Local Business</SelectItem>
                      <SelectItem value="B2B SaaS">B2B SaaS</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Services Provided to Client</Label>
                <div className="grid grid-cols-2 gap-3 max-h-[150px] overflow-y-auto border p-3 rounded-md bg-slate-50">
                  {services.filter(s => s.selected).length === 0 && <p className="text-sm text-slate-500">No services selected in Step 2.</p>}
                  {Array.from(new Map(services.filter(s => s.selected).map(s => [s.name, s])).values()).map(svc => (
                    <div key={`c-svc-${svc.name}`} className="flex items-center space-x-2">
                      <Checkbox 
                        id={`c-svc-${svc.name}`}
                        checked={clientServices.includes(svc.name)}
                        onCheckedChange={(checked) => {
                          if (checked) setClientServices(p => [...p, svc.name]);
                          else setClientServices(p => p.filter(n => n !== svc.name));
                        }}
                      />
                      <Label htmlFor={`c-svc-${svc.name}`} className="text-sm cursor-pointer">{svc.name}</Label>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2 col-span-2">
                  <Label htmlFor="monthlyBudget">Monthly Budget (₹)</Label>
                  <Input id="monthlyBudget" type="number" placeholder="50000" {...form.register("monthlyBudget")} />
                </div>
              </div>

              <div className="border-t pt-4 grid grid-cols-2 gap-4">
                <div className="space-y-2 col-span-2">
                  <h4 className="font-semibold text-slate-800 text-sm">Primary Contact</h4>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="clientContactName">Name</Label>
                  <Input id="clientContactName" placeholder="Jane Doe" {...form.register("clientContactName")} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="clientContactEmail">Email</Label>
                  <Input id="clientContactEmail" type="email" placeholder="jane@globex.com" {...form.register("clientContactEmail")} />
                </div>
                <div className="space-y-2 col-span-2 md:col-span-1">
                  <Label htmlFor="clientContactPhone">Phone</Label>
                  <Input id="clientContactPhone" placeholder="+91 9876543210" {...form.register("clientContactPhone")} />
                </div>
              </div>
            </div>

            {/* STEP 4: INVITE TEAM MEMBERS */}
            <div className={step === 4 ? "space-y-6" : "hidden"}>
              <div className="space-y-4">
                {teamMembers.map((member, index) => (
                  <div key={index} className="flex gap-4 items-end">
                    <div className="flex-1 space-y-2">
                      <Label>Email Address</Label>
                      <Input 
                        type="email" 
                        placeholder="colleague@agency.com" 
                        value={member.email}
                        onChange={(e) => {
                          const newMembers = [...teamMembers];
                          newMembers[index].email = e.target.value;
                          setTeamMembers(newMembers);
                        }}
                      />
                    </div>
                    <div className="w-[150px] space-y-2">
                      <Label>Role</Label>
                      <Select 
                        value={member.role}
                        onValueChange={(val) => {
                          const newMembers = [...teamMembers];
                          newMembers[index].role = val;
                          setTeamMembers(newMembers);
                        }}
                      >
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Admin">Admin</SelectItem>
                          <SelectItem value="Manager">Manager</SelectItem>
                          <SelectItem value="Specialist">Specialist</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    {teamMembers.length > 1 && (
                      <Button type="button" variant="ghost" size="icon" className="text-red-500 hover:text-red-700 hover:bg-red-50 mb-0.5" 
                        onClick={() => setTeamMembers(teamMembers.filter((_, i) => i !== index))}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                ))}
                
                <Button type="button" variant="outline" className="w-full border-dashed" onClick={() => setTeamMembers([...teamMembers, { email: "", role: "Manager" }])}>
                  <Plus className="w-4 h-4 mr-2" /> Add Another Member
                </Button>
              </div>
            </div>

            {/* STEP 5: INTEGRATIONS PREVIEW */}
            <div className={step === 5 ? "space-y-6" : "hidden"}>
              <p className="text-slate-600 mb-6 text-center leading-relaxed">
                ScaleDock connects with your favorite platforms to automate reporting and pull live insights. 
                <br />These integrations are <strong className="text-blue-600">coming soon</strong>!
              </p>
              
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {['Meta Ads', 'Google Ads', 'HubSpot', 'Zoho', 'WhatsApp'].map((integration) => (
                  <div key={integration} className="border border-slate-200 rounded-xl p-6 flex flex-col items-center justify-center opacity-70 bg-gradient-to-b from-white to-slate-50 shadow-sm relative overflow-hidden group">
                    <span className="font-bold text-slate-800 text-lg mb-2">{integration}</span>
                    <span className="text-xs font-semibold text-blue-600 bg-blue-100 px-3 py-1 rounded-full uppercase tracking-wider">Coming Soon</span>
                  </div>
                ))}
              </div>
            </div>

          </CardContent>
          <CardFooter className="flex flex-col gap-4 p-6 bg-slate-50/50 border-t border-slate-100 rounded-b-xl">
            {form.formState.errors && Object.keys(form.formState.errors).length > 0 && (
              <div className="w-full text-sm text-red-500 bg-red-50 p-3 rounded-lg border border-red-200 font-medium">
                Please check the form for validation errors.
              </div>
            )}
            
            {completeMutation.error && (
              <div className="w-full text-sm text-red-500 bg-red-50 p-3 rounded-lg border border-red-200 font-medium">
                Error saving profile: {completeMutation.error.message}
              </div>
            )}

            <div className="flex justify-between w-full">
              {step > 1 ? (
                <Button type="button" variant="outline" onClick={prevStep} className="px-6 font-medium">Back</Button>
              ) : <div></div>}

              {step < 5 ? (
                <Button type="button" className="bg-blue-600 hover:bg-blue-700 text-white px-8 font-medium shadow-md transition-all" onClick={nextStep}>
                  Next Step
                </Button>
              ) : (
                <Button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-8 font-medium shadow-md transition-all" disabled={form.formState.isSubmitting || completeMutation.isPending || logoUploading}>
                  {completeMutation.isPending || logoUploading ? "Finishing Setup..." : "Complete Setup"}
                </Button>
              )}
            </div>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}

import { Suspense } from 'react';

export default function OnboardingPage() {
  return (
    <Suspense fallback={<div className="text-center py-20 text-slate-500">Loading Onboarding...</div>}>
      <OnboardingContent />
    </Suspense>
  );
}
