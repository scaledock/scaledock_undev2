"use client";

import { useState, useEffect } from "react";
import { trpc } from "@/lib/trpc/client";
import { supabase } from "@/lib/supabase";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MapPin } from "lucide-react";
import Image from "next/image";

export default function AgencyProfilePage() {
  const { data: agency, isLoading, refetch } = trpc.agency.get.useQuery();
  
  const [formData, setFormData] = useState({
    name: "",
    legalEntity: "",
    supportEmail: "",
    address: "",
  });

  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoUrlPreview, setLogoUrlPreview] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const updateMutation = trpc.agency.update.useMutation({
    onSuccess: () => {
      alert("Settings saved successfully!");
      refetch();
    },
    onError: (err) => {
      alert("Error saving settings: " + err.message);
    }
  });

  useEffect(() => {
    if (agency) {
      setFormData({
        name: agency.name || "",
        legalEntity: agency.legal_entity || "",
        supportEmail: agency.support_email || "",
        address: agency.address || "",
      });
      setLogoUrlPreview(agency.logo_url || null);
    }
  }, [agency]);

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setLogoFile(file);
      setLogoUrlPreview(URL.createObjectURL(file));
    }
  };

  const getUploadUrl = trpc.agency.getUploadUrl.useMutation();

  const uploadLogo = async (): Promise<string | undefined> => {
    if (!logoFile) return agency?.logo_url || undefined;
    setIsUploading(true);
    try {
      const fileExt = logoFile.name.split('.').pop() || 'png';
      
      const { uploadUrl, storagePath } = await getUploadUrl.mutateAsync({
        fileName: 'profile-logo',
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
        console.error("Upload failed");
        return agency?.logo_url || undefined; 
      }

      return storagePath;
    } catch (e) {
      console.error("Upload failed", e);
      return agency?.logo_url || undefined;
    } finally {
      setIsUploading(false);
    }
  };

  const handleSave = async () => {
    const newLogoUrl = await uploadLogo();
    updateMutation.mutate({
      ...formData,
      logoUrl: newLogoUrl,
    });
  };

  if (isLoading) return <div className="p-8 text-slate-500 dark:text-slate-400">Loading profile...</div>;

  return (
    <div className="space-y-6 pb-20">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-50 tracking-tight">Agency Profile</h2>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Manage your core agency information and branding assets.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* General Information Card */}
        <div className="lg:col-span-3">
          <Card className="dark:bg-[#0F172A] shadow-sm border-slate-200 dark:border-slate-800">
            <CardHeader className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-[#0F172A] flex flex-row items-center justify-between pb-4">
              <CardTitle className="text-lg">General Information</CardTitle>
              <Button 
                onClick={handleSave} 
                disabled={updateMutation.isPending || isUploading}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                {updateMutation.isPending || isUploading ? "Saving..." : "Save Changes"}
              </Button>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="name">Agency Name</Label>
                  <Input 
                    id="name" 
                    value={formData.name} 
                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="legalEntity">Legal Entity</Label>
                  <Input 
                    id="legalEntity" 
                    value={formData.legalEntity} 
                    onChange={e => setFormData({ ...formData, legalEntity: e.target.value })}
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="supportEmail">Support Email</Label>
                  <Input 
                    id="supportEmail" 
                    type="email"
                    value={formData.supportEmail} 
                    onChange={e => setFormData({ ...formData, supportEmail: e.target.value })}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Primary Logo Card */}
        <div className="lg:col-span-2">
          <Card className="dark:bg-[#0F172A] shadow-sm border-slate-200 dark:border-slate-800 h-full">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Primary Logo</CardTitle>
              <CardDescription>Used on invoices, client portals, and reports.</CardDescription>
            </CardHeader>
            <CardContent className="p-6">
              <div className="border-2 border-dashed border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 rounded-xl flex flex-col items-center justify-center p-8 relative hover:bg-slate-100 dark:bg-slate-800 transition-colors">
                <input 
                  type="file" 
                  accept="image/*" 
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" 
                  onChange={handleLogoChange}
                />
                {logoUrlPreview ? (
                  <div className="flex flex-col items-center gap-4">
                    <img src={logoUrlPreview} alt="Agency Logo" className="max-h-24 object-contain" />
                    <span className="text-sm font-medium text-blue-600 dark:text-blue-400">Click to replace</span>
                  </div>
                ) : (
                  <div className="text-center">
                    <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 rounded-full flex items-center justify-center mx-auto mb-3">
                      <span className="font-bold text-xl">{formData.name?.substring(0,2).toUpperCase() || "AG"}</span>
                    </div>
                    <span className="text-sm font-medium text-blue-600 dark:text-blue-400">Click to upload logo</span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* HQ Location Card */}
        <div className="lg:col-span-1">
          <Card className="dark:bg-[#0F172A] shadow-sm border-slate-200 dark:border-slate-800 h-full">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">HQ Location</CardTitle>
            </CardHeader>
            <CardContent className="p-6 flex flex-col h-full justify-between gap-4">
              <div className="space-y-2">
                <Label htmlFor="address">Address</Label>
                <textarea 
                  id="address" 
                  rows={4}
                  className="w-full flex rounded-md border border-slate-200 dark:border-slate-800 bg-transparent px-3 py-2 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  value={formData.address} 
                  onChange={e => setFormData({ ...formData, address: e.target.value })}
                />
              </div>
              
              <a 
                href={`https://maps.google.com/?q=${encodeURIComponent(formData.address || formData.name)}`} 
                target="_blank" 
                rel="noreferrer"
                className="flex items-center text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline mt-2"
              >
                <MapPin className="w-4 h-4 mr-1.5" />
                View on Map
              </a>
            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  );
}
