"use client";

import { motion } from "framer-motion";
import { Rocket, Users, Workflow, TrendingUp } from "lucide-react";

const steps = [
  { num: "1", icon: Rocket, title: "Create your workspace", desc: "Set up your agency profile, brand colors, and team in under 5 minutes." },
  { num: "2", icon: Users, title: "Add your clients", desc: "Import client details, set budgets, assign team members and start projects." },
  { num: "3", icon: Workflow, title: "Run your workflows", desc: "Manage tasks, send creatives for approval, and generate reports automatically." },
  { num: "4", icon: TrendingUp, title: "Grow with data", desc: "Use AI insights and profitability data to make smarter decisions every month." },
];

export default function HowItWorks() {
  return (
    <section className="bg-white py-28 relative overflow-hidden">
      {/* Subtle bg decoration */}
      <div className="absolute inset-0 bg-gradient-to-b from-slate-50/50 to-white pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-20"
        >
          <span className="inline-block text-brand-cyan font-black tracking-widest text-xs uppercase mb-4 bg-cyan-50 border border-cyan-100 px-4 py-2 rounded-full">
            How It Works
          </span>
          <h2 className="text-3xl md:text-5xl font-black text-slate-900 tracking-tight">
            Up and running in{" "}
            <span className="gradient-text-warm">minutes</span>
          </h2>
        </motion.div>

        <div className="relative">
          {/* Animated connecting line */}
          <motion.div
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1], delay: 0.3 }}
            className="hidden lg:block absolute top-8 left-[10%] right-[10%] h-[2px] origin-left"
            style={{ background: "linear-gradient(90deg, #2563EB, #06B6D4, #10B981)" }}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-8">
            {steps.map((step, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-30px" }}
                transition={{ duration: 0.7, delay: i * 0.15, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-col items-center text-center relative z-10"
              >
                <motion.div
                  whileHover={{ scale: 1.15, rotate: 5 }}
                  transition={{ type: "spring", stiffness: 400, damping: 15 }}
                  className="relative mb-8"
                >
                  {/* Outer ring */}
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-brand-blue to-brand-cyan flex items-center justify-center shadow-2xl shadow-brand-blue/30 border-4 border-white">
                    <step.icon className="w-7 h-7 text-white" />
                  </div>
                  {/* Step number badge */}
                  <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-slate-900 border-2 border-white flex items-center justify-center text-[10px] font-black text-white">
                    {step.num}
                  </div>
                </motion.div>
                <h3 className="text-lg font-bold text-slate-900 mb-3">{step.title}</h3>
                <p className="text-slate-500 font-medium leading-relaxed text-sm">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
