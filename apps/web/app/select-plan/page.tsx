"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Check, PhoneCall, ShieldCheck, Zap } from "lucide-react";
import { trpc } from "@/lib/trpc/client";
import { toast } from "@/hooks/use-toast";
import { PLANS } from "@/lib/planLimits";
import { AuthFooter } from "@/components/AuthFooter";

export default function SelectPlanPage() {
  const router = useRouter();
  const [clickedPlan, setClickedPlan] = useState<string | null>(null);
  const [couponCode, setCouponCode] = useState("");
  const [couponPassword, setCouponPassword] = useState("");
  
  const { data: userStatus, isLoading } = trpc.onboarding.checkUserStatus.useQuery();
  const { data: invite } = trpc.onboarding.checkInvitation.useQuery(undefined, {
    enabled: !isLoading && !userStatus?.onboarded,
  });

  useEffect(() => {
    if (userStatus?.onboarded) {
      router.push(userStatus.role === 'client' ? '/portal' : '/dashboard');
    } else if (invite && !('error' in invite)) {
      router.push('/onboarding');
    }
  }, [userStatus, invite, router]);

  const validateCouponMutation = trpc.onboarding.validateCoupon.useMutation({
    onSuccess: (data) => {
      toast({ title: "Success!", description: `Coupon applied successfully! You unlocked the ${data.plan} plan.` });
      // Redirect to onboarding with params
      router.push(`/onboarding?plan=${data.plan}&coupon=${encodeURIComponent(couponCode)}&pass=${encodeURIComponent(couponPassword)}`);
    },
    onError: (err) => {
      toast({ title: "Invalid Coupon", description: err.message, variant: "destructive" });
    }
  });

  if (userStatus?.onboarded) {
    return <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center">Redirecting...</div>;
  }

  // If there's an active invitation, skip plan selection and go straight to onboarding
  if (invite && !('error' in invite)) {
    return <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center">Redirecting to invitation...</div>;
  }

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCode || !couponPassword) {
      toast({ title: "Error", description: "Please enter both code and password", variant: "destructive" });
      return;
    }
    validateCouponMutation.mutate({ code: couponCode, password: couponPassword });
  };

  const handleTrial = () => {
    router.push(`/onboarding?plan=trial`);
  };

  const planList: any[] = [
    {
      ...PLANS.starter,
      icon: <ShieldCheck className="w-6 h-6 text-blue-500 mb-2" />
    },
    {
      ...PLANS.growth,
      icon: <Zap className="w-6 h-6 text-brand-blue mb-2" />,
      popular: true
    },
    {
      ...PLANS.pro,
      icon: <Check className="w-6 h-6 text-purple-500 mb-2" />
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-brand-dark flex flex-col items-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-5xl text-center mb-12">
        <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white mb-4 tracking-tight">Choose Your Growth Plan</h1>
        <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
          ScaleDock is currently in Beta. Select a plan to continue, start a free trial, or enter your special access code below.
        </p>
      </div>

      <div className="w-full max-w-6xl grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
        {planList.map((plan) => (
          <div key={plan.id} className="relative group">
            <Card 
              className={`h-full flex flex-col relative overflow-hidden transition-all duration-300 shadow-sm hover:shadow-xl border-slate-200 dark:border-slate-800 dark:bg-slate-900 cursor-pointer
                ${plan.popular ? 'border-brand-blue ring-1 ring-brand-blue/50 scale-105 z-10' : ''}
              `}
              onClick={() => setClickedPlan(plan.id)}
            >
              {plan.popular && (
                <div className="absolute top-0 right-0 bg-brand-blue text-white text-xs font-bold px-3 py-1 rounded-bl-lg z-20">
                  Most Popular
                </div>
              )}
              
              <div className={`p-8 flex-1 flex flex-col transition-all duration-300 group-hover:blur-md group-hover:opacity-40 group-hover:grayscale ${clickedPlan === plan.id ? 'blur-md opacity-40 grayscale pointer-events-none' : ''}`}>
                {plan.icon}
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white">{plan.name}</h3>
                <div className="mt-4 flex items-baseline text-slate-900 dark:text-white">
                  <span className="text-5xl font-extrabold tracking-tight blur-[6px] select-none text-slate-300 dark:text-slate-700">₹9999</span>
                  <span className="ml-1 text-xl font-medium text-slate-500 dark:text-slate-400">/mo</span>
                </div>
                
                <ul className="mt-8 space-y-4 flex-1">
                  {plan.features.map((feature: any, i: number) => (
                    <li key={i} className="flex items-start">
                      <div className="flex-shrink-0">
                        <Check className="h-5 w-5 text-green-500" />
                      </div>
                      <p className="ml-3 text-sm text-slate-700 dark:text-slate-300">{feature}</p>
                    </li>
                  ))}
                </ul>

                <Button className="mt-8 w-full bg-slate-900 hover:bg-slate-800 text-white" onClick={(e) => {
                  e.stopPropagation();
                  setClickedPlan(plan.id);
                }}>
                  Select Plan
                </Button>
              </div>

              {/* Hover effect contact info */}
              <div className={`absolute inset-0 z-30 flex flex-col items-center justify-center p-6 bg-white/40 dark:bg-slate-950/60 backdrop-blur-sm text-center transition-opacity duration-300 ${clickedPlan === plan.id ? 'opacity-100 pointer-events-auto' : 'opacity-0 group-hover:opacity-100 pointer-events-none group-hover:pointer-events-auto'}`}>
                <PhoneCall className="w-12 h-12 text-brand-blue mb-4 animate-bounce" />
                <h4 className="text-2xl font-bold text-slate-900 dark:text-white mb-2 drop-shadow-sm">Contact Us</h4>
                <p className="text-slate-800 dark:text-slate-200 font-medium mb-6 bg-white/80 dark:bg-slate-900/80 p-3 rounded-lg shadow-sm border border-slate-100 dark:border-slate-800">
                  To get this plan or know the price, please contact:<br/>
                  <a href="tel:+916363439304" className="text-xl font-bold text-brand-blue dark:text-blue-400 mt-2 inline-block">+91 6363439304</a>
                </p>
                {clickedPlan === plan.id && (
                  <Button variant="outline" className="bg-white" onClick={(e) => {
                    e.stopPropagation();
                    setClickedPlan(null);
                  }}>Go Back</Button>
                )}
              </div>
            </Card>
          </div>
        ))}
      </div>

      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
        <Card className="border-slate-200 dark:border-slate-800 shadow-sm bg-white dark:bg-slate-900 overflow-hidden">
          <div className="h-2 bg-slate-200 dark:bg-slate-700 w-full" />
          <CardHeader>
            <CardTitle className="text-slate-900 dark:text-white">Start Free Trial</CardTitle>
            <CardDescription className="text-slate-600 dark:text-slate-400">Get full access for 14 days without any commitment.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">
              Experience the power of ScaleDock with our trial plan. Perfect for testing the waters and seeing if our platform fits your agency's needs.
            </p>
            <Button onClick={handleTrial} variant="outline" className="w-full border-slate-300 text-slate-700 dark:border-slate-700 dark:text-slate-300 hover:bg-slate-900 hover:text-white dark:hover:bg-slate-100 dark:hover:text-slate-900 transition-colors">
              Continue with Trial
            </Button>
          </CardContent>
        </Card>

        <Card className="border-brand-blue/30 shadow-sm bg-brand-blue/5 dark:bg-slate-900 overflow-hidden">
          <div className="h-2 bg-brand-blue w-full" />
          <CardHeader>
            <CardTitle className="text-slate-900 dark:text-white">Have a Special Code?</CardTitle>
            <CardDescription className="text-slate-600 dark:text-slate-400">Enter your agency access credentials here.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleApplyCoupon} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="code" className="text-slate-900 dark:text-slate-200">Access Code</Label>
                <Input 
                  id="code" 
                  value={couponCode} 
                  onChange={e => setCouponCode(e.target.value)} 
                  className="bg-white dark:bg-slate-950 dark:border-slate-800"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password" className="text-slate-900 dark:text-slate-200">Access Password</Label>
                <Input 
                  id="password" 
                  type="password"
                  value={couponPassword} 
                  onChange={e => setCouponPassword(e.target.value)} 
                  className="bg-white dark:bg-slate-950 dark:border-slate-800"
                />
              </div>
              <Button type="submit" className="w-full bg-brand-blue hover:bg-brand-blue/90" disabled={validateCouponMutation.isPending}>
                {validateCouponMutation.isPending ? "Verifying..." : "Claim Access"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
      
      <div className="w-full mt-auto border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-brand-dark/50 backdrop-blur-sm">
        <AuthFooter />
      </div>
    </div>
  );
}
