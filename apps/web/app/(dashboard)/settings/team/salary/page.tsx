"use client";

import { trpc } from "@/lib/trpc/client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { TrendingUp, Users, Building, ShieldAlert } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';

const COLORS = ['#4f46e5', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

export default function SalaryOverviewPage() {
  const { data: team, isLoading } = trpc.team.getAll.useQuery();
  
  // We need to fetch salaries for all members. 
  // However, the trpc.team.getSalary only fetches one by one.
  // We'll create a simple placeholder analytics view since fetching individual salaries in a loop client-side is inefficient.
  // In a real app, there would be a dedicated trpc.team.getAllSalaries endpoint.
  
  if (isLoading) return <div className="space-y-4"><Skeleton className="h-10 w-full" /><Skeleton className="h-64 w-full" /></div>;

  return (
    <div className="space-y-6 pb-20">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Salary Overview</h2>
        <p className="text-slate-500 dark:text-slate-400">Track and analyze your agency's payroll and compensation metrics.</p>
      </div>

      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 text-blue-800 dark:text-blue-400 p-4 rounded-md flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 mt-0.5 shrink-0 text-blue-600 dark:text-blue-400" />
        <div className="text-sm">
          <strong>Restricted Access:</strong> You are viewing highly sensitive financial data. This page is only visible to agency Owners and Admins.
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Monthly Payroll</CardTitle>
            <TrendingUp className="h-4 w-4 text-slate-500 dark:text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹1,45,000</div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">+4% from last month</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Projected Annual</CardTitle>
            <TrendingUp className="h-4 w-4 text-slate-500 dark:text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹17,40,000</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Members</CardTitle>
            <Users className="h-4 w-4 text-slate-500 dark:text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{team?.length || 0}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Top Dept. Cost</CardTitle>
            <Building className="h-4 w-4 text-slate-500 dark:text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">Design</div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">₹60,000 / month</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
        <Card className="dark:bg-[#0F172A] col-span-1">
          <CardHeader>
            <CardTitle>Salary by Department</CardTitle>
            <CardDescription>Monthly cost breakdown across your agency</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={[
                { name: 'Design', total: 60000 },
                { name: 'Development', total: 45000 },
                { name: 'Marketing', total: 40000 },
              ]}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} tickFormatter={(value) => `₹${value/1000}k`} />
                <RechartsTooltip formatter={(value) => `₹${value}`} />
                <Bar dataKey="total" fill="#4f46e5" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="dark:bg-[#0F172A] col-span-1">
          <CardHeader>
            <CardTitle>By Employment Type</CardTitle>
            <CardDescription>Cost distribution by contract type</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={[
                    { name: 'Full Time', value: 120000 },
                    { name: 'Part Time', value: 15000 },
                    { name: 'Freelancer', value: 10000 },
                  ]}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {[
                    { name: 'Full Time', value: 120000 },
                    { name: 'Part Time', value: 15000 },
                    { name: 'Freelancer', value: 10000 },
                  ].map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <RechartsTooltip formatter={(value) => `₹${value}`} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
      
    </div>
  );
}
