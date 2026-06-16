"use client";

import { CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";

function FloatingOrb({ className, style }: { className: string; style?: React.CSSProperties }) {
  return (
    <motion.div
      animate={{ 
        y: [0, -30, 0],
        scale: [1, 1.05, 1],
        opacity: [0.4, 0.7, 0.4]
      }}
      transition={{ repeat: Infinity, duration: 8, ease: "easeInOut", delay: Math.random() * 3 }}
      className={`absolute rounded-full blur-3xl pointer-events-none ${className}`}
      style={style}
    />
  );
}

export default function AIInsightsSection() {
  return (
    <section id="ai" className="py-24 scroll-mt-16 overflow-hidden noise-overlay" style={{ background: 'linear-gradient(160deg, #0F172A 0%, #0f1f3d 50%, #0F172A 100%)' }}>
      <div className="max-w-7xl mx-auto px-6 relative">
        
        {/* Ambient orbs */}
        <FloatingOrb className="w-[500px] h-[500px] bg-brand-cyan/10 top-0 -left-20" />
        <FloatingOrb className="w-[400px] h-[400px] bg-brand-blue/15 bottom-0 right-0" style={{ animationDelay: "2s" }} />

        <div className="grid lg:grid-cols-2 gap-16 items-center relative z-10">
          
          {/* Left Column */}
          <motion.div 
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="text-white"
          >
            <span className="text-brand-cyan font-bold tracking-wider text-sm mb-4 block">AI INSIGHTS</span>
            <h2 className="text-3xl md:text-5xl font-bold mb-6 tracking-tight leading-tight">
              Your agency's data, <br className="hidden md:block"/> explained in plain English
            </h2>
            <p className="text-lg text-slate-300 mb-10 leading-relaxed max-w-lg">
              ScaleDock uses AI to turn raw performance numbers into clear, actionable recommendations — automatically.
            </p>

            <div className="space-y-5">
              {[
                "Weekly AI performance summaries for every client",
                "Anomaly detection — get alerted before clients notice drops",
                "Smart recommendations with specific next steps",
                "AI-written client digest emails, ready to send"
              ].map((item, i) => (
                <motion.div 
                  key={i} 
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  whileHover={{ x: 4 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: 0.3 + (i * 0.1) }}
                  className="flex items-start gap-4"
                >
                  <div className="mt-1 w-6 h-6 rounded-full bg-emerald-500/20 flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  </div>
                  <p className="text-slate-200 font-medium text-lg">{item}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Right Column - Mock */}
          <motion.div 
            initial={{ opacity: 0, x: 50, rotateY: 20 }}
            whileInView={{ opacity: 1, x: 0, rotateY: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
            style={{ perspective: 1000 }}
          >
            <motion.div 
              animate={{ y: [0, -14, 0], rotate: [1, 0.5, 1] }}
              transition={{ repeat: Infinity, duration: 7, ease: "easeInOut" }}
              whileHover={{ rotate: 0, scale: 1.02 }}
              className="bg-[#1E293B] rounded-2xl border border-slate-700/50 shadow-[0_20px_50px_rgba(0,0,0,0.5)] overflow-hidden transform lg:rotate-1 transition-transform duration-500"
            >
              <div className="p-5 border-b border-slate-700/50 bg-[#0F172A]/50 flex items-center gap-3">
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></div>
                <h3 className="text-white font-bold text-sm tracking-wide">AI Weekly Insight — Zomato Campaign</h3>
              </div>
              
              <div className="p-6 space-y-6">
                
                <div className="bg-[#0F172A] p-5 rounded-xl border border-slate-700/50">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold text-brand-cyan tracking-wider uppercase">📉 ANOMALY DETECTED</span>
                    <span className="bg-red-500/10 text-red-400 text-xs font-bold px-2.5 py-1 rounded-md border border-red-500/20">-23% CTR</span>
                  </div>
                  <p className="text-sm text-slate-300 leading-relaxed mb-3">
                    CTR dropped 23% this week compared to your 7-day average. This is likely due to creative fatigue on the carousel ads.
                  </p>
                  <div className="bg-slate-800/50 rounded p-2 text-xs text-slate-400 font-mono inline-block border border-slate-700">
                    1.2% &rarr; 0.9%
                  </div>
                </div>

                <div className="bg-[#0F172A] p-5 rounded-xl border border-slate-700/50">
                  <div className="mb-3">
                    <span className="text-xs font-bold text-brand-cyan tracking-wider uppercase">💡 RECOMMENDATION</span>
                  </div>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    Rotate in 2-3 new creatives focused on the new menu launch. Video reels are outperforming static for this audience by 40% this month.
                  </p>
                </div>

                <div className="bg-[#0F172A] p-5 rounded-xl border border-brand-blue/30 shadow-[0_0_15px_rgba(37,99,235,0.1)]">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold text-brand-cyan tracking-wider uppercase">📧 CLIENT DIGEST READY</span>
                  </div>
                  <p className="text-sm text-slate-300 leading-relaxed mb-4">
                    AI has drafted this week's client email.
                  </p>
                  <button className="bg-brand-blue hover:bg-brand-blue-dark text-white text-sm font-semibold px-4 py-2 rounded-lg w-full transition-colors hover:scale-[1.02] active:scale-[0.98]">
                    Review &amp; Send &rarr;
                  </button>
                </div>

              </div>
            </motion.div>
          </motion.div>

        </div>
      </div>
    </section>
  );
}
