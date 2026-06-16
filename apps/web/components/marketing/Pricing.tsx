"use client";

import { motion } from "framer-motion";
import { Check, X } from "lucide-react";
import { fadeUp, staggerContainer } from "@/lib/animations";

export function Pricing() {
  return (
    <section id="pricing" className="py-24 bg-[#0a0a0a]">
      <div className="max-w-7xl mx-auto px-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="font-display text-4xl md:text-5xl font-bold text-white mb-4">
            Simple pricing. No surprises.
          </h2>
          <p className="text-white/50 text-lg">
            Start free. Upgrade when you're ready.
          </p>
        </motion.div>

        {/* Beta Notice Banner */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
          className="max-w-3xl mx-auto bg-violet-500/10 border border-violet-500/30 text-violet-300 text-sm text-center py-3 rounded-xl mb-10 font-mono shadow-[0_0_20px_rgba(124,58,237,0.1)]"
        >
          🚀 Beta Pricing — Early adopters get 50% off forever when we launch paid plans.
        </motion.div>

        <motion.div 
          variants={staggerContainer}
          initial="initial"
          whileInView="animate"
          viewport={{ once: true }}
          className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8"
        >
          {/* Card 1: Starter */}
          <motion.div 
            variants={fadeUp}
            className="bg-[#111] border border-white/10 rounded-3xl p-8 flex flex-col"
          >
            <div className="mb-8">
              <span className="inline-block text-[10px] font-mono bg-white/10 text-white/70 border border-white/20 rounded-full px-3 py-1 mb-4">
                BETA — FREE
              </span>
              <div className="flex items-end gap-2 mb-2">
                <h3 className="font-display text-4xl font-bold text-white">₹0</h3>
                <span className="text-white/40 mb-1">/ month</span>
              </div>
              <p className="text-white/40 text-sm">Free during beta. First 10 agencies.</p>
            </div>

            <ul className="flex flex-col gap-4 mb-8 flex-1">
              <li className="flex items-center gap-3 text-sm text-white/70">
                <Check className="w-5 h-5 text-green-500" /> Up to 5 clients
              </li>
              <li className="flex items-center gap-3 text-sm text-white/70">
                <Check className="w-5 h-5 text-green-500" /> Task management
              </li>
              <li className="flex items-center gap-3 text-sm text-white/70">
                <Check className="w-5 h-5 text-green-500" /> Approval workflows
              </li>
              <li className="flex items-center gap-3 text-sm text-white/70">
                <Check className="w-5 h-5 text-green-500" /> Basic billing
              </li>
              <li className="flex items-center gap-3 text-sm text-white/70">
                <Check className="w-5 h-5 text-green-500" /> Client portal
              </li>
              <li className="flex items-center gap-3 text-sm text-white/70">
                <Check className="w-5 h-5 text-green-500" /> 1 team member
              </li>
              <li className="flex items-center gap-3 text-sm text-white/30">
                <X className="w-5 h-5 text-red-500/50" /> AI Insights
              </li>
              <li className="flex items-center gap-3 text-sm text-white/30">
                <X className="w-5 h-5 text-red-500/50" /> Lead Pipeline
              </li>
            </ul>

            <a
              href="https://app.scaledock.in/sign-up"
              className="w-full py-3 rounded-xl border border-white/20 text-white text-center font-medium hover:bg-white/5 transition-colors"
            >
              Start Free &rarr;
            </a>
          </motion.div>

          {/* Card 2: Growth */}
          <motion.div 
            variants={fadeUp}
            className="bg-gradient-to-b from-violet-950/40 to-[#111] border border-violet-500/40 rounded-3xl p-8 flex flex-col relative overflow-hidden"
          >
            {/* Glow effect */}
            <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-violet-500 to-transparent opacity-50" />
            
            <div className="mb-8">
              <span className="inline-block text-[10px] font-mono bg-violet-500/20 text-violet-300 border border-violet-500/30 rounded-full px-3 py-1 mb-4">
                MOST POPULAR
              </span>
              <div className="flex flex-col mb-2">
                <span className="text-white/40 text-sm line-through decoration-red-500/50">₹2,999</span>
                <div className="flex items-end gap-2">
                  <h3 className="font-display text-4xl font-bold text-white">₹0</h3>
                  <span className="text-white/40 mb-1">/ month</span>
                </div>
              </div>
              <p className="text-violet-300/70 text-sm">(Beta price — free now)</p>
            </div>

            <ul className="flex flex-col gap-4 mb-8 flex-1">
              <li className="flex items-center gap-3 text-sm text-white/90">
                <Check className="w-5 h-5 text-violet-400" /> Unlimited clients
              </li>
              <li className="flex items-center gap-3 text-sm text-white/90">
                <Check className="w-5 h-5 text-violet-400" /> Full task management
              </li>
              <li className="flex items-center gap-3 text-sm text-white/90">
                <Check className="w-5 h-5 text-violet-400" /> Approval workflows
              </li>
              <li className="flex items-center gap-3 text-sm text-white/90">
                <Check className="w-5 h-5 text-violet-400" /> Full billing + Razorpay
              </li>
              <li className="flex items-center gap-3 text-sm text-white/90">
                <Check className="w-5 h-5 text-violet-400" /> Client portal (branded)
              </li>
              <li className="flex items-center gap-3 text-sm text-white/90">
                <Check className="w-5 h-5 text-violet-400" /> Up to 10 team members
              </li>
              <li className="flex items-center gap-3 text-sm text-white/90">
                <Check className="w-5 h-5 text-violet-400" /> AI Insights (BYOK)
              </li>
              <li className="flex items-center gap-3 text-sm text-white/90">
                <Check className="w-5 h-5 text-violet-400" /> Lead Pipeline
              </li>
              <li className="flex items-center gap-3 text-sm text-white/90">
                <Check className="w-5 h-5 text-violet-400" /> Priority support
              </li>
            </ul>

            <a
              href="https://app.scaledock.in/sign-up"
              className="w-full py-3 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-center font-semibold transition-all hover:shadow-[0_0_20px_rgba(124,58,237,0.4)]"
            >
              Start Free Trial &rarr;
            </a>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
