"use client";

import { useState, useEffect } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter } from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc/client";
import { toast } from "@/hooks/use-toast";
import { Checkbox } from "@/components/ui/checkbox";
import { Trash2 } from "lucide-react";

interface TeamMemberDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  memberId: string | null;
}

export function TeamMemberDrawer({ open, onOpenChange, memberId }: TeamMemberDrawerProps) {
  const { data: member, isLoading: isLoadingMember } = trpc.team.getOne.useQuery(
    { id: memberId! },
    { enabled: !!memberId }
  );
  
  const { data: salary, isLoading: isLoadingSalary } = trpc.team.getSalary.useQuery(
    { userId: memberId! },
    { enabled: !!memberId && !!member }
  );

  const { data: departments } = trpc.departments.getAll.useQuery();
  const utils = trpc.useUtils();

  // Personal & Work State
  const [name, setName] = useState("");
  const [personalEmail, setPersonalEmail] = useState("");
  const [personalPhone, setPersonalPhone] = useState("");
  const [gender, setGender] = useState("");
  const [personalAddress, setPersonalAddress] = useState("");
  const [emergencyContactName, setEmergencyContactName] = useState("");
  const [emergencyContactPhone, setEmergencyContactPhone] = useState("");
  const [role, setRole] = useState<string>("");
  const [departmentId, setDepartmentId] = useState("");
  const [employmentType, setEmploymentType] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [internalNotes, setInternalNotes] = useState("");

  // Salary State
  const [salaryType, setSalaryType] = useState("Monthly Fixed");
  const [monthlyAmount, setMonthlyAmount] = useState<number | "">("");
  const [hourlyRate, setHourlyRate] = useState<number | "">("");
  const [projectRate, setProjectRate] = useState<number | "">("");
  const [paymentMode, setPaymentMode] = useState("Bank Transfer");
  const [bankAccount, setBankAccount] = useState("");
  const [ifscCode, setIfscCode] = useState("");
  const [panNumber, setPanNumber] = useState("");
  const [tdsApplicable, setTdsApplicable] = useState(false);

  useEffect(() => {
    if (member?.user) {
      setName(member.user.name || "");
      setPersonalEmail(member.user.personal_email || "");
      setPersonalPhone(member.user.personal_phone || "");
      setGender(member.user.gender || "");
      setPersonalAddress(member.user.personal_address || "");
      setEmergencyContactName(member.user.emergency_contact_name || "");
      setEmergencyContactPhone(member.user.emergency_contact_phone || "");
      setRole(member.user.role || "");
      setDepartmentId(member.user.department_id || "");
      setEmploymentType(member.user.employment_type || "");
      setJobTitle(member.user.job_title || "");
      setInternalNotes(member.user.internal_notes || "");
    }
  }, [member]);

  useEffect(() => {
    if (salary) {
      setSalaryType(salary.salary_type || "Monthly Fixed");
      setMonthlyAmount(salary.monthly_amount || "");
      setHourlyRate(salary.hourly_rate || "");
      setProjectRate(salary.project_rate || "");
      setPaymentMode(salary.payment_mode || "Bank Transfer");
      setBankAccount(salary.bank_account_number_encrypted || "");
      setIfscCode(salary.ifsc_code || "");
      setPanNumber(salary.pan_number_encrypted || "");
      setTdsApplicable(salary.tds_applicable || false);
    }
  }, [salary]);

  const updateProfileMutation = trpc.team.updateProfile.useMutation({
    onSuccess: () => {
      toast({ title: "Profile updated", description: "Team member details saved." });
      utils.team.getAll.invalidate();
      utils.team.getOne.invalidate();
    },
    onError: (err) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  });

  const updateSalaryMutation = trpc.team.updateSalary.useMutation({
    onSuccess: () => {
      toast({ title: "Salary updated", description: "New salary record created securely." });
      utils.team.getSalary.invalidate();
    },
    onError: (err) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  });

  const deleteMemberMutation = trpc.team.deleteMember.useMutation({
    onSuccess: () => {
      toast({ title: "Member deleted", description: "Team member has been removed." });
      utils.team.getAll.invalidate();
      onOpenChange(false);
    },
    onError: (err) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  });

  const handleSaveProfile = () => {
    if (!memberId) return;
    updateProfileMutation.mutate({
      id: memberId,
      name,
      personal_email: personalEmail,
      personal_phone: personalPhone,
      gender,
      personal_address: personalAddress,
      emergency_contact_name: emergencyContactName,
      emergency_contact_phone: emergencyContactPhone,
      role: (role as any) || undefined,
      department_id: departmentId || undefined,
      employment_type: employmentType,
      job_title: jobTitle,
      internal_notes: internalNotes,
    });
  };

  const handleSaveSalary = () => {
    if (!memberId) return;
    updateSalaryMutation.mutate({
      userId: memberId,
      salary_type: salaryType,
      monthly_amount: monthlyAmount ? Number(monthlyAmount) : null,
      hourly_rate: hourlyRate ? Number(hourlyRate) : null,
      project_rate: projectRate ? Number(projectRate) : null,
      payment_mode: paymentMode,
      bank_account_number: bankAccount,
      ifsc_code: ifscCode,
      pan_number: panNumber,
      upi_id: null,
      tds_applicable: tdsApplicable,
    });
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-[600px] overflow-y-auto">
        <SheetHeader className="mb-6 flex flex-row items-start justify-between">
          <div>
            <SheetTitle>Edit Team Member</SheetTitle>
            <SheetDescription>
              {member?.user.name} ({member?.user.email})
            </SheetDescription>
          </div>
          <Button 
            variant="destructive" 
            size="icon"
            disabled={deleteMemberMutation.isPending}
            onClick={() => {
              if (confirm("Are you sure you want to delete this team member? This action cannot be undone.")) {
                if (memberId) deleteMemberMutation.mutate({ id: memberId });
              }
            }}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </SheetHeader>

        {isLoadingMember ? (
          <div>Loading...</div>
        ) : (
          <Tabs defaultValue="personal" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="personal">Personal</TabsTrigger>
              <TabsTrigger value="work">Work</TabsTrigger>
              <TabsTrigger value="salary">Salary</TabsTrigger>
              <TabsTrigger value="notes">Notes</TabsTrigger>
            </TabsList>

            <TabsContent value="personal" className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2 col-span-2">
                  <Label>Full Name</Label>
                  <Input value={name} onChange={e => setName(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Personal Phone</Label>
                  <Input value={personalPhone} onChange={e => setPersonalPhone(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Personal Email</Label>
                  <Input type="email" value={personalEmail} onChange={e => setPersonalEmail(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Gender</Label>
                  <Select value={gender} onValueChange={setGender}>
                    <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Male">Male</SelectItem>
                      <SelectItem value="Female">Female</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2 col-span-2">
                  <Label>Personal Address</Label>
                  <Textarea value={personalAddress} onChange={e => setPersonalAddress(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Emergency Contact Name</Label>
                  <Input value={emergencyContactName} onChange={e => setEmergencyContactName(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Emergency Contact Phone</Label>
                  <Input value={emergencyContactPhone} onChange={e => setEmergencyContactPhone(e.target.value)} />
                </div>
              </div>
              <Button className="w-full mt-4" onClick={handleSaveProfile} disabled={updateProfileMutation.isPending}>
                Save Personal Info
              </Button>
            </TabsContent>

            <TabsContent value="work" className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Role</Label>
                  <Select value={role} onValueChange={setRole}>
                    <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="owner">Owner</SelectItem>
                      <SelectItem value="admin">Admin</SelectItem>
                      <SelectItem value="project_manager">Project Manager</SelectItem>
                      <SelectItem value="team_member">Team Member</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Department</Label>
                  <Select value={departmentId} onValueChange={setDepartmentId}>
                    <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                    <SelectContent>
                      {departments?.map(d => (
                        <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Employment Type</Label>
                  <Select value={employmentType} onValueChange={setEmploymentType}>
                    <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Full Time">Full Time</SelectItem>
                      <SelectItem value="Part Time">Part Time</SelectItem>
                      <SelectItem value="Freelancer">Freelancer</SelectItem>
                      <SelectItem value="Intern">Intern</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Job Title</Label>
                  <Input value={jobTitle} onChange={e => setJobTitle(e.target.value)} />
                </div>
              </div>
              <Button className="w-full mt-4" onClick={handleSaveProfile} disabled={updateProfileMutation.isPending}>
                Save Work Info
              </Button>
            </TabsContent>

            <TabsContent value="salary" className="space-y-4 mt-4">
              {salaryType ? (
                <>
                  <div className="bg-slate-50 p-4 border rounded-md mb-4 text-sm text-slate-600">
                    <strong>Note:</strong> Editing these fields will not overwrite history. A new immutable record will be inserted effective immediately for accounting accuracy.
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2 col-span-2">
                      <Label>Salary Type</Label>
                      <Select value={salaryType} onValueChange={setSalaryType}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Monthly Fixed">Monthly Fixed</SelectItem>
                          <SelectItem value="Hourly">Hourly</SelectItem>
                          <SelectItem value="Project Based">Project Based</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {salaryType === "Monthly Fixed" && (
                      <div className="space-y-2">
                        <Label>Monthly Amount (INR)</Label>
                        <Input type="number" value={monthlyAmount} onChange={e => setMonthlyAmount(e.target.value ? Number(e.target.value) : "")} />
                      </div>
                    )}
                    
                    {salaryType === "Hourly" && (
                      <div className="space-y-2">
                        <Label>Hourly Rate (INR)</Label>
                        <Input type="number" value={hourlyRate} onChange={e => setHourlyRate(e.target.value ? Number(e.target.value) : "")} />
                      </div>
                    )}
                    
                    {salaryType === "Project Based" && (
                      <div className="space-y-2">
                        <Label>Project Rate (INR)</Label>
                        <Input type="number" value={projectRate} onChange={e => setProjectRate(e.target.value ? Number(e.target.value) : "")} />
                      </div>
                    )}

                    <div className="space-y-2">
                      <Label>Payment Mode</Label>
                      <Select value={paymentMode} onValueChange={setPaymentMode}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Bank Transfer">Bank Transfer</SelectItem>
                          <SelectItem value="UPI">UPI</SelectItem>
                          <SelectItem value="Cash">Cash</SelectItem>
                          <SelectItem value="Cheque">Cheque</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2 col-span-2 border-t pt-4">
                      <Label className="text-blue-600 font-semibold">Encrypted Bank Details</Label>
                      <p className="text-xs text-slate-400">These details are AES-256 encrypted at rest.</p>
                    </div>

                    <div className="space-y-2 col-span-2">
                      <Label>Bank Account Number</Label>
                      <Input type="text" value={bankAccount} onChange={e => setBankAccount(e.target.value)} placeholder="000000000000" />
                    </div>
                    
                    <div className="space-y-2">
                      <Label>IFSC Code</Label>
                      <Input type="text" value={ifscCode} onChange={e => setIfscCode(e.target.value)} />
                    </div>
                    
                    <div className="space-y-2">
                      <Label>PAN Number (Encrypted)</Label>
                      <Input type="text" value={panNumber} onChange={e => setPanNumber(e.target.value)} />
                    </div>

                    <div className="flex items-center space-x-2 py-4">
                      <Checkbox id="tds" checked={tdsApplicable} onCheckedChange={(c) => setTdsApplicable(!!c)} />
                      <Label htmlFor="tds">TDS Applicable</Label>
                    </div>
                  </div>
                  <Button className="w-full mt-4 bg-slate-900" onClick={handleSaveSalary} disabled={updateSalaryMutation.isPending}>
                    Save Salary Record
                  </Button>
                </>
              ) : (
                <div className="py-8 text-center text-slate-500">You do not have permission to view or edit salary information.</div>
              )}
            </TabsContent>

            <TabsContent value="notes" className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label>Internal Notes (Visible to Admins/Owners only)</Label>
                <Textarea 
                  className="min-h-[200px]" 
                  value={internalNotes} 
                  onChange={e => setInternalNotes(e.target.value)} 
                  placeholder="Private performance notes, review history, etc."
                />
              </div>
              <Button className="w-full mt-4" onClick={handleSaveProfile} disabled={updateProfileMutation.isPending}>
                Save Notes
              </Button>
            </TabsContent>

          </Tabs>
        )}
      </SheetContent>
    </Sheet>
  );
}
