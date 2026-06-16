"use client";

import { useState, useEffect } from "react";
import { trpc } from "@/lib/trpc/client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { UserCircle } from "lucide-react";

export default function MyProfilePage() {
  const { data: profile, isLoading } = trpc.team.getMe.useQuery();
  const utils = trpc.useUtils();

  const [personalPhone, setPersonalPhone] = useState("");
  const [personalAddress, setPersonalAddress] = useState("");
  const [emergencyContactName, setEmergencyContactName] = useState("");
  const [emergencyContactPhone, setEmergencyContactPhone] = useState("");

  useEffect(() => {
    if (profile) {
      setPersonalPhone(profile.personal_phone || "");
      setPersonalAddress(profile.personal_address || "");
      setEmergencyContactName(profile.emergency_contact_name || "");
      setEmergencyContactPhone(profile.emergency_contact_phone || "");
    }
  }, [profile]);

  const updateMutation = trpc.team.updateProfile.useMutation({
    onSuccess: () => {
      toast({ title: "Profile updated", description: "Your personal details have been saved." });
      utils.team.getMe.invalidate();
    },
    onError: (err) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  });

  const handleSave = () => {
    if (!profile) return;
    updateMutation.mutate({
      id: profile.id,
      personal_phone: personalPhone,
      personal_address: personalAddress,
      emergency_contact_name: emergencyContactName,
      emergency_contact_phone: emergencyContactPhone,
    });
  };

  if (isLoading) return <div className="space-y-4 max-w-3xl mx-auto"><Skeleton className="h-10 w-full" /><Skeleton className="h-64 w-full" /></div>;

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20 p-4 sm:p-8">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">My Profile</h2>
        <p className="text-slate-500 dark:text-slate-400">Manage your personal settings and view your work profile.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-1 space-y-6">
          <Card>
            <CardContent className="pt-6 flex flex-col items-center text-center">
              <div className="w-24 h-24 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center text-slate-400 mb-4">
                <UserCircle className="w-16 h-16" />
              </div>
              <h3 className="font-bold text-lg">{profile?.name}</h3>
              <p className="text-slate-500 dark:text-slate-400">{profile?.job_title || "Team Member"}</p>
              
              <div className="w-full border-t mt-6 pt-4 space-y-3 text-sm text-left">
                <div>
                  <span className="text-slate-500 dark:text-slate-400 block mb-1">Work Email</span>
                  <span className="font-medium">{profile?.email}</span>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-slate-400 block mb-1">Employment Type</span>
                  <span className="font-medium">{profile?.employment_type || "Full Time"}</span>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-slate-400 block mb-1">Date Joined</span>
                  <span className="font-medium">{profile?.date_of_joining ? new Date(profile.date_of_joining).toLocaleDateString() : "-"}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="md:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Personal Information</CardTitle>
              <CardDescription>Update your contact details and emergency contacts.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2 col-span-2 md:col-span-1">
                  <Label>Personal Phone</Label>
                  <Input value={personalPhone} onChange={e => setPersonalPhone(e.target.value)} />
                </div>
                <div className="space-y-2 col-span-2">
                  <Label>Residential Address</Label>
                  <Textarea value={personalAddress} onChange={e => setPersonalAddress(e.target.value)} />
                </div>
              </div>

              <div className="border-t pt-4 mt-4">
                <h4 className="text-sm font-semibold mb-4">Emergency Contact</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2 col-span-2 md:col-span-1">
                    <Label>Contact Name</Label>
                    <Input value={emergencyContactName} onChange={e => setEmergencyContactName(e.target.value)} />
                  </div>
                  <div className="space-y-2 col-span-2 md:col-span-1">
                    <Label>Contact Phone</Label>
                    <Input value={emergencyContactPhone} onChange={e => setEmergencyContactPhone(e.target.value)} />
                  </div>
                </div>
              </div>

              <div className="pt-4 flex justify-end">
                <Button onClick={handleSave} disabled={updateMutation.isPending}>
                  {updateMutation.isPending ? "Saving..." : "Save Changes"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
