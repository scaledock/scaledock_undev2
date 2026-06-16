"use client";

import { useState } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { motion } from "framer-motion";

export default function PricingSection() {
  const [isAnnual, setIsAnnual] = useState(true);

  const plans = [
    {
      name: "Starter",
      monthlyPrice: "2,999",
      annualPrice: "2,099",
      desc: "Perfect for small agencies just getting started.",
      features: [
        "Up to 5 clients",
        "2 team members",
        "Tasks & approvals",
        "Basic reports & PDF export",
        "5 GB file storage"
      ],
      ctaText: "Get Started Free",
      isPopular: false
    },
    {
      name: "Growth",
      monthlyPrice: "6,999",
      annualPrice: "4,899",
      desc: "Everything you need to scale your agency operations.",
      features: [
        "Up to 25 clients",
        "10 team members",
        "Everything in Starter",
        "AI Insights & digest emails",
        "White-label client portal",
        "Lead pipeline & attribution",
        "Profitability tracking",
        "50 GB storage"
      ],
      ctaText: "Start Free Trial",
      isPopular: true
    },
    {
      name: "Pro",
      monthlyPrice: "14,999",
      annualPrice: "10,499",
      desc: "For established agencies requiring maximum power.",
      features: [
        "Unlimited clients",
        "Unlimited team members",
        "Everything in Growth",
        "Custom domain portal",
        "Priority support & SLA",
        "GST-ready invoicing",
        "500 GB storage"
      ],
      ctaText: "Get Started Free",
      isPopular: false
    }
  ];

  return (
    <section id="pricing" className="bg-[#F8FAFC] py-24 scroll-mt-16 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-5xl font-bold text-slate-900 mb-6 tracking-tight">Simple, transparent pricing</h2>
          
          <div className="flex items-center justify-center gap-4 mt-10">
            <span className={`text-sm font-semibold ${!isAnnual ? 'text-slate-900' : 'text-slate-500'}`}>Monthly</span>
            
            <button 
              className="relative inline-flex h-8 w-16 items-center rounded-full bg-slate-200 transition-colors focus:outline-none hover:bg-slate-300"
              onClick={() => setIsAnnual(!isAnnual)}
            >
              <span className={`inline-block h-6 w-6 transform rounded-full bg-brand-blue transition-transform ${isAnnual ? 'translate-x-9' : 'translate-x-1'}`} />
            </button>
            
            <div className="flex items-center gap-2">
              <span className={`text-sm font-semibold ${isAnnual ? 'text-slate-900' : 'text-slate-500'}`}>Annually</span>
              <span className="bg-emerald-100 text-emerald-700 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider shadow-sm animate-pulse">Save 30%</span>
            </div>
          </div>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {plans.map((plan, i) => (
            <motion.div 
              key={i} 
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.6, delay: i * 0.15, ease: "easeOut" }}
              whileHover={{ y: -10 }}
              className={`bg-white rounded-2xl p-8 flex flex-col relative transition-shadow duration-300 hover:shadow-2xl overflow-hidden group ${
                plan.isPopular ? 'border-2 border-brand-blue shadow-xl scale-105 z-10' : 'border border-slate-200 shadow-sm mt-4 mb-4'
              }`}
            >
              {plan.isPopular && (
                <div className="absolute -top-4 left-0 right-0 flex justify-center">
                  <span className="bg-brand-blue text-white text-xs font-bold px-4 py-1.5 rounded-full uppercase tracking-wider shadow-sm">
                    Most Popular
                  </span>
                </div>
              )}
              
              <div className="transition-all duration-300 group-hover:blur-md group-hover:opacity-40 group-hover:grayscale">
                <h3 className="text-xl font-bold text-slate-900 mb-2">{plan.name}</h3>
                <p className="text-sm text-slate-500 mb-6 min-h-[40px]">{plan.desc}</p>
                
                <div className="mb-8">
                  <div className="flex items-end gap-1">
                    <span className="text-4xl font-bold text-slate-900 blur-sm select-none">₹{isAnnual ? plan.annualPrice : plan.monthlyPrice}</span>
                    <span className="text-slate-500 font-medium mb-1">/mo</span>
                  </div>
                  {isAnnual && (
                    <p className="text-xs text-emerald-600 font-medium mt-2">Billed annually</p>
                  )}
                </div>
                
                <div
                  className={`w-full text-center py-3 rounded-xl font-semibold transition-all mb-8 block ${
                    plan.isPopular 
                      ? 'bg-brand-blue text-white shadow-md' 
                      : 'bg-slate-100 text-slate-900'
                  }`}
                >
                  {plan.ctaText}
                </div>
                
                <div className="space-y-4 flex-1">
                  <p className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-4">What's included</p>
                  {plan.features.map((feat, idx) => (
                    <div key={idx} className="flex items-start gap-3">
                      <Check className="w-5 h-5 text-emerald-500 shrink-0" />
                      <span className="text-sm text-slate-600 font-medium">{feat}</span>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="absolute inset-0 z-30 flex flex-col items-center justify-center p-6 bg-white/40 backdrop-blur-sm text-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none group-hover:pointer-events-auto">
                  <h4 className="text-2xl font-bold text-slate-900 mb-2 drop-shadow-sm">Contact Us</h4>
                  <p className="text-slate-800 font-medium mb-6 bg-white/80 p-3 rounded-lg shadow-sm border border-slate-100">
                    To get this plan or know the price, please contact:<br/>
                    <a href="tel:+916363439304" className="text-xl font-bold text-brand-blue mt-2 inline-block pointer-events-auto">+91 6363439304</a>
                  </p>
              </div>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
}
