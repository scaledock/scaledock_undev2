"use client";

import { useState, useEffect } from "react";
import { trpc } from "@/lib/trpc/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/lib/supabase";
import { Loader2, Upload, Building2, Globe, Clock, FileText, Mail, Eye } from "lucide-react";

export default function BrandingPage() {
  const { data: agency, isLoading } = trpc.agency.get.useQuery();
  const updateMutation = trpc.agency.update.useMutation();

  const [formData, setFormData] = useState({
    name: "",
    legalEntity: "",
    address: "",
    website: "",
    supportEmail: "",
    timezone: "UTC",
    gstNumber: "",
    primaryColor: "#0f172a",
    secondaryColor: "#3b82f6",
    logoUrl: "",
  });

  const [isUploading, setIsUploading] = useState(false);
  const [revealedGST, setRevealedGST] = useState<string | null>(null);
  const revealGST = trpc.agency.revealTaxIdentifiers.useQuery(undefined, { enabled: false });

  useEffect(() => {
    if (agency) {
      setFormData({
        name: agency.name || "",
        legalEntity: agency.legal_entity || "",
        address: agency.address || "",
        website: agency.website || "",
        supportEmail: agency.support_email || "",
        timezone: agency.timezone || "UTC",
        gstNumber: agency.gst_number || "",
        primaryColor: agency.primary_color || "#0f172a",
        secondaryColor: agency.secondary_color || "#3b82f6",
        logoUrl: agency.logo_url || "",
      });
    }
  }, [agency]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const getUploadUrl = trpc.agency.getUploadUrl.useMutation();

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const fileExt = file.name.split('.').pop() || 'png';
      
      const { uploadUrl, storagePath } = await getUploadUrl.mutateAsync({
        fileName: 'logo',
        fileExtension: fileExt
      });

      const response = await fetch(uploadUrl, {
        method: 'PUT',
        body: file,
        headers: {
          'Content-Type': file.type || 'image/png',
        },
      });

      if (!response.ok) {
        throw new Error('Upload to storage failed');
      }

      setFormData(prev => ({ ...prev, logoUrl: storagePath }));
    } catch (error: any) {
      console.error("Upload failed", error);
      alert("Failed to upload logo.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateMutation.mutateAsync(formData);
      alert("Branding settings saved successfully!");
    } catch (error: any) {
      alert("Error saving branding settings: " + error.message);
    }
  };

  if (isLoading) return <div className="p-8">Loading...</div>;

  return (
    <div className="p-8 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-50">Branding & Identity</h1>
        <p className="text-slate-500 dark:text-slate-400">Manage your agency's public profile and visual identity.</p>
      </div>

      <form onSubmit={handleSave} className="space-y-8">
        
        {/* Visual Identity Section */}
        <div className="bg-white dark:bg-[#0F172A] rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50 mb-6">Visual Identity</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <Label>Agency Logo</Label>
              <div className="flex items-start space-x-6">
                <div className="w-24 h-24 rounded-lg border-2 border-dashed border-slate-300 dark:border-slate-700 flex items-center justify-center bg-slate-50 dark:bg-slate-900/50 overflow-hidden relative">
                  {formData.logoUrl ? (
                    <img src={formData.logoUrl} alt="Logo" className="w-full h-full object-contain" />
                  ) : (
                    <Building2 className="w-8 h-8 text-slate-400" />
                  )}
                </div>
                <div className="flex-1 space-y-2">
                  <Label htmlFor="logo-upload" className="cursor-pointer inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none ring-offset-background bg-secondary text-secondary-foreground hover:bg-secondary/80 h-10 py-2 px-4 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-900 dark:text-slate-50">
                    {isUploading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Upload className="w-4 h-4 mr-2" />}
                    Upload Logo
                  </Label>
                  <Input 
                    id="logo-upload" 
                    type="file" 
                    accept="image/*" 
                    className="hidden" 
                    onChange={handleLogoUpload}
                    disabled={isUploading}
                  />
                  <p className="text-xs text-slate-500 dark:text-slate-400">Recommended: 512x512px, transparent PNG</p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <Label>Brand Colors</Label>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">These colors will be applied to your client portal.</p>
              </div>
              <div className="flex items-center space-x-4">
                <div className="space-y-1.5 flex-1">
                  <Label className="text-xs font-medium text-slate-700 dark:text-slate-200">Primary Color</Label>
                  <div className="flex items-center space-x-2">
                    <input 
                      type="color" 
                      name="primaryColor"
                      value={formData.primaryColor}
                      onChange={handleInputChange}
                      className="w-8 h-8 rounded cursor-pointer border-0 p-0"
                    />
                    <Input 
                      name="primaryColor" 
                      value={formData.primaryColor} 
                      onChange={handleInputChange}
                      className="h-8 font-mono text-xs uppercase"
                    />
                  </div>
                </div>
                <div className="space-y-1.5 flex-1">
                  <Label className="text-xs font-medium text-slate-700 dark:text-slate-200">Secondary Color</Label>
                  <div className="flex items-center space-x-2">
                    <input 
                      type="color" 
                      name="secondaryColor"
                      value={formData.secondaryColor}
                      onChange={handleInputChange}
                      className="w-8 h-8 rounded cursor-pointer border-0 p-0"
                    />
                    <Input 
                      name="secondaryColor" 
                      value={formData.secondaryColor} 
                      onChange={handleInputChange}
                      className="h-8 font-mono text-xs uppercase"
                    />
                  </div>
                </div>
              </div>

              {/* Live Preview */}
              <div className="pt-2">
                <Label className="text-xs font-medium text-slate-700 dark:text-slate-200 block mb-2">Live Preview (Portal Button)</Label>
                <div 
                  className="inline-flex h-9 items-center justify-center rounded-md px-4 py-2 text-sm font-medium text-white shadow transition-colors focus-visible:outline-none"
                  style={{ backgroundColor: formData.primaryColor }}
                >
                  Confirm Delivery
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Agency Details Section */}
        <div className="bg-white dark:bg-[#0F172A] rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50 mb-6">Agency Details</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="name">Agency Name</Label>
              <div className="relative">
                <Building2 className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <Input id="name" name="name" value={formData.name} onChange={handleInputChange} className="pl-9" required />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="website">Website URL</Label>
              <div className="relative">
                <Globe className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <Input id="website" name="website" value={formData.website} onChange={handleInputChange} className="pl-9" placeholder="https://youragency.com" />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="supportEmail">Support Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <Input id="supportEmail" name="supportEmail" type="email" value={formData.supportEmail} onChange={handleInputChange} className="pl-9" placeholder="support@youragency.com" />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="timezone">Default Timezone</Label>
              <div className="relative">
                <Clock className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <select 
                  id="timezone"
                  name="timezone"
                  value={formData.timezone}
                  onChange={handleInputChange}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 pl-9"
                >
                  <option value="UTC">UTC</option>
                  <option value="Asia/Kolkata">India Standard Time (IST)</option>
                  <option value="America/New_York">Eastern Time (ET)</option>
                  <option value="Europe/London">Greenwich Mean Time (GMT)</option>
                </select>
              </div>
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="legalEntity">Legal Entity Name</Label>
              <Input id="legalEntity" name="legalEntity" value={formData.legalEntity} onChange={handleInputChange} placeholder="e.g. ScaleDock Private Limited" />
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="address">Registered Address</Label>
              <Input id="address" name="address" value={formData.address} onChange={handleInputChange} placeholder="123 Business Park, City, Country" />
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="gstNumber">Tax / GST Number</Label>
              <div className="relative flex gap-2">
                <div className="relative flex-1">
                  <FileText className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <Input id="gstNumber" name="gstNumber" value={revealedGST !== null ? revealedGST : formData.gstNumber} onChange={e => {
                    if (revealedGST !== null) setRevealedGST(e.target.value);
                    handleInputChange(e);
                  }} className="pl-9" placeholder="22AAAAA0000A1Z5" />
                </div>
                {formData.gstNumber?.includes('****') && revealedGST === null && (
                   <Button type="button" variant="outline" onClick={async () => {
                     const res = await revealGST.refetch();
                     if (res.data?.gstNumber) {
                        setRevealedGST(res.data.gstNumber);
                        setFormData(prev => ({ ...prev, gstNumber: res.data.gstNumber ?? "" }));
                     }
                   }} disabled={revealGST.isFetching}>
                     {revealGST.isFetching ? <Loader2 className="w-4 h-4 mr-2 animate-spin"/> : <Eye className="w-4 h-4 mr-2"/>}
                     Show
                   </Button>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <Button type="submit" disabled={updateMutation.isPending} className="bg-blue-600 hover:bg-blue-700 text-white">
            {updateMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            Save Changes
          </Button>
        </div>
      </form>
    </div>
  );
}
