"use client";

import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { trpc } from "@/lib/trpc/client";

interface AgencySettingsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AgencySettingsModal({ open, onOpenChange }: AgencySettingsModalProps) {
  const { data: agency, isLoading, refetch } = trpc.agency.get.useQuery(undefined, { enabled: open });
  const updateMutation = trpc.agency.update.useMutation({
    onSuccess: () => {
      refetch();
      onOpenChange(false);
    }
  });

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    updateMutation.mutate({
      name: formData.get("name") as string,
      primaryColor: formData.get("primaryColor") as string,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Agency Settings</DialogTitle>
        </DialogHeader>
        {isLoading ? (
          <div className="py-8 text-center text-slate-500">Loading...</div>
        ) : (
          <form onSubmit={onSubmit} className="space-y-4 pt-4">
            <div className="space-y-2">
              <Label htmlFor="name">Agency Name</Label>
              <Input id="name" name="name" defaultValue={agency?.name} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="primaryColor">Brand Color</Label>
              <div className="flex gap-4 items-center">
                <Input id="primaryColor" name="primaryColor" type="color" defaultValue={agency?.primary_color || "#2563EB"} className="w-16 h-12 p-1" />
                <span className="text-sm text-slate-500">Used for client portals</span>
              </div>
            </div>
            <Button type="submit" className="w-full bg-brand-blue" disabled={updateMutation.isPending}>
              {updateMutation.isPending ? "Saving..." : "Save Changes"}
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
