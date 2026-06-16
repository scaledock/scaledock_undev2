"use client";

import { trpc } from "@/lib/trpc/client";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Clock, Send, Trash2, CalendarDays, Plus, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function AutomatedReportsSettings({ clientId, clientContacts }: { clientId: string, clientContacts: any[] }) {
  const { toast } = useToast();
  const { data: schedule, isLoading, refetch } = trpc.reports.getReportSchedule.useQuery({ clientId });
  
  const [isActive, setIsActive] = useState(true);
  const [frequency, setFrequency] = useState<"weekly" | "monthly">("weekly");
  const [dayOfWeek, setDayOfWeek] = useState<string>("1"); // 1 = Monday
  const [dayOfMonth, setDayOfMonth] = useState<string>("1");
  const [emails, setEmails] = useState<string[]>([]);
  const [newEmail, setNewEmail] = useState("");

  useEffect(() => {
    if (schedule) {
      setIsActive(schedule.isActive);
      setFrequency(schedule.frequency as any);
      if (schedule.dayOfWeek) setDayOfWeek(schedule.dayOfWeek.toString());
      if (schedule.dayOfMonth) setDayOfMonth(schedule.dayOfMonth.toString());
      if (schedule.sendToEmails) setEmails(schedule.sendToEmails);
    } else if (clientContacts && clientContacts.length > 0 && emails.length === 0) {
      const contactEmails = clientContacts.filter(c => c.email).map(c => c.email);
      setEmails(contactEmails);
    }
  }, [schedule, clientContacts]);

  const upsertMutation = trpc.reports.upsertReportSchedule.useMutation({
    onSuccess: () => {
      toast({ title: "Success", description: "Report schedule saved!" });
      refetch();
    },
    onError: (err) => {
      toast({ title: "Error", description: err.message || "Failed to save schedule", variant: "destructive" });
    }
  });

  const deleteMutation = trpc.reports.deleteReportSchedule.useMutation({
    onSuccess: () => {
      toast({ title: "Success", description: "Schedule removed." });
      refetch();
    }
  });

  const sendNowMutation = trpc.reports.sendReportNow.useMutation({
    onSuccess: () => {
      toast({ title: "Success", description: "Report sent to clients!" });
      refetch();
    },
    onError: (err) => {
      toast({ title: "Error", description: err.message || "Failed to send report", variant: "destructive" });
    }
  });

  const handleSave = () => {
    if (emails.length === 0) {
      toast({ title: "Error", description: "Please add at least one email recipient", variant: "destructive" });
      return;
    }
    upsertMutation.mutate({
      clientId,
      frequency,
      dayOfWeek: frequency === "weekly" ? parseInt(dayOfWeek) : null,
      dayOfMonth: frequency === "monthly" ? parseInt(dayOfMonth) : null,
      sendToEmails: emails,
      isActive,
    });
  };

  const handleAddEmail = (e: React.KeyboardEvent | React.MouseEvent) => {
    if ((e.type === 'keydown' && (e as React.KeyboardEvent).key === 'Enter') || e.type === 'click') {
      e.preventDefault();
      if (newEmail && newEmail.includes('@') && !emails.includes(newEmail)) {
        setEmails([...emails, newEmail]);
        setNewEmail("");
      }
    }
  };

  const removeEmail = (email: string) => {
    setEmails(emails.filter(e => e !== email));
  };

  if (isLoading) return <div className="p-4 text-center text-sm text-slate-500">Loading schedule...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
        <div>
          <h3 className="font-bold text-slate-900 dark:text-slate-50 text-base">Automated Reports</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">Schedule automatic performance reports for this client.</p>
        </div>
        <div className="flex items-center gap-3">
          <Label htmlFor="active-toggle" className="text-sm font-medium text-slate-700 dark:text-slate-300">
            {isActive ? "Active" : "Paused"}
          </Label>
          <Switch id="active-toggle" checked={isActive} onCheckedChange={setIsActive} />
        </div>
      </div>

      <div className={`space-y-6 ${!isActive ? 'opacity-50 pointer-events-none' : ''}`}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-3">
            <Label>Frequency</Label>
            <Select value={frequency} onValueChange={(v: any) => setFrequency(v)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="weekly">Weekly</SelectItem>
                <SelectItem value="monthly">Monthly</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="space-y-3">
            <Label>{frequency === 'weekly' ? 'Day of Week' : 'Day of Month'}</Label>
            {frequency === 'weekly' ? (
              <Select value={dayOfWeek} onValueChange={setDayOfWeek}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">Monday</SelectItem>
                  <SelectItem value="2">Tuesday</SelectItem>
                  <SelectItem value="3">Wednesday</SelectItem>
                  <SelectItem value="4">Thursday</SelectItem>
                  <SelectItem value="5">Friday</SelectItem>
                </SelectContent>
              </Select>
            ) : (
              <Select value={dayOfMonth} onValueChange={setDayOfMonth}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[1, 5, 10, 15, 20, 25, 28].map(day => (
                    <SelectItem key={day} value={day.toString()}>
                      {day}{day === 1 ? 'st' : day === 2 ? 'nd' : day === 3 ? 'rd' : 'th'} of month
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>
        </div>

        <div className="space-y-3">
          <Label>Recipients</Label>
          <div className="flex gap-2">
            <Input 
              placeholder="client@company.com" 
              value={newEmail} 
              onChange={e => setNewEmail(e.target.value)}
              onKeyDown={handleAddEmail}
            />
            <Button type="button" variant="outline" onClick={handleAddEmail}>
              <Plus className="w-4 h-4" />
            </Button>
          </div>
          <div className="flex flex-wrap gap-2 mt-3">
            {emails.map(email => (
              <div key={email} className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-medium px-2.5 py-1.5 rounded-md">
                {email}
                <button onClick={() => removeEmail(email)} className="text-slate-400 hover:text-red-500">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
            {emails.length === 0 && <span className="text-xs text-red-500">At least one recipient required</span>}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <Button onClick={handleSave} disabled={upsertMutation.isPending} className="bg-blue-600 hover:bg-blue-700 text-white">
            {upsertMutation.isPending ? "Saving..." : "Save Schedule"}
          </Button>
          {schedule && (
            <Button 
              variant="outline" 
              onClick={() => deleteMutation.mutate({ clientId })}
              disabled={deleteMutation.isPending}
              className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          )}
        </div>
        
        {schedule && (
          <div className="flex items-center gap-3">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1">
              <CalendarDays className="w-3.5 h-3.5" /> 
              Next: {schedule.nextSendAt ? new Date(schedule.nextSendAt).toLocaleDateString() : 'N/A'}
            </span>
            <Button 
              variant="secondary"
              size="sm"
              onClick={() => sendNowMutation.mutate({ clientId })}
              disabled={sendNowMutation.isPending}
              className="gap-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              {sendNowMutation.isPending ? "Sending..." : "Send Now"}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
