"use client";

import { motion } from "framer-motion";

export function ProblemSolution() {
  return (
    <>
      {/* Stats / Social Proof Bar */}
      <section className="border-y border-white/5 py-6 bg-[#0d0d0d] overflow-hidden">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center justify-center gap-4 text-white/40 text-sm font-mono text-center">
            <span>3 min setup</span>
            <span className="hidden md:inline text-violet-500">&bull;</span>
            <span>14-day free trial</span>
            <span className="hidden md:inline text-violet-500">&bull;</span>
            <span>No credit card</span>
            <span className="hidden md:inline text-violet-500">&bull;</span>
            <span>Cancel anytime</span>
            <span className="hidden md:inline text-violet-500">&bull;</span>
            <span>Built for Indian Agencies</span>
          </div>
        </div>
      </section>

      {/* Problem -> Solution Section */}
      <section className="py-24 bg-[#0a0a0a]">
        <div className="max-w-7xl mx-auto px-6">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="font-display text-4xl md:text-5xl font-bold text-white text-center mb-16"
          >
            You're running your agency on chaos.<br />
            We built the exit.
          </motion.h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Left Column - BEFORE */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="bg-red-950/20 border border-red-500/20 rounded-2xl p-8"
            >
              <h3 className="text-red-400 font-bold mb-6 font-display text-xl">Before ScaleDock</h3>
              <ul className="text-red-300/70 text-sm font-mono leading-loose space-y-4">
                <li>❌ 5 different WhatsApp groups per client</li>
                <li>❌ Approvals lost in email threads</li>
                <li>❌ Invoices made on Google Sheets</li>
                <li>❌ No idea which task is pending for who</li>
                <li>❌ Client keeps asking "what's the status?"</li>
                <li>❌ Reporting takes 2 hours every Monday</li>
              </ul>
            </motion.div>

            {/* Right Column - AFTER */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="bg-violet-950/20 border border-violet-500/20 rounded-2xl p-8 relative overflow-hidden"
            >
              {/* Subtle background glow */}
              <div className="absolute inset-0 bg-gradient-to-br from-violet-600/10 to-transparent pointer-events-none" />
              
              <h3 className="text-violet-400 font-bold mb-6 font-display text-xl relative z-10">After ScaleDock</h3>
              <ul className="text-violet-300/70 text-sm font-mono leading-loose space-y-4 relative z-10">
                <li>✅ One client portal per client — clean</li>
                <li>✅ Approvals tracked with one click</li>
                <li>✅ Auto-generated invoices, Razorpay integrated</li>
                <li>✅ Every task has an owner and deadline</li>
                <li>✅ Client portal shows real-time updates</li>
                <li>✅ AI Insights report in 10 seconds</li>
              </ul>
            </motion.div>
          </div>
        </div>
      </section>
    </>
  );
}
