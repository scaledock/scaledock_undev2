"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";

const steps = [
  {
    num: "01",
    title: "Sign up",
    desc: "Create your agency account. No credit card. 14-day trial starts immediately."
  },
  {
    num: "02",
    title: "Add your clients",
    desc: "Add your clients, invite them to their portal. They get a branded link."
  },
  {
    num: "03",
    title: "Set up your first task",
    desc: "Create tasks, assign to team members, link to clients."
  },
  {
    num: "04",
    title: "Send for approval",
    desc: "Upload a deliverable and share the approval link with your client."
  },
  {
    num: "05",
    title: "Deliver & Delight",
    desc: "Share final assets and weekly AI-generated performance reports directly in their portal."
  }
];

export function HowItWorks() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start center", "end center"]
  });

  return (
    <section id="how-it-works" className="py-20 sm:py-32 bg-[#0a0a0a]" ref={containerRef}>
      <div className="max-w-7xl mx-auto px-6 mb-12 sm:mb-16 text-center">
        <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-white">
          Up and running in 3 minutes.
        </h2>
      </div>

      <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row relative items-start">
        {/* Left Side: Steps */}
        <div className="w-full md:w-1/2 flex flex-col gap-16 sm:gap-24 md:gap-32 py-8 sm:py-16 md:py-32">
          {steps.map((step, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              className="relative"
            >
              <div className="font-display text-7xl sm:text-8xl font-extrabold text-white/5 absolute -top-6 sm:-top-8 -left-2 sm:-left-4 pointer-events-none select-none">
                {step.num}
              </div>
              <h3 className="font-display text-3xl font-bold text-white mb-4 relative z-10">
                {step.title}
              </h3>
              <p className="text-white/50 text-lg max-w-sm relative z-10 leading-relaxed">
                {step.desc}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Right Side: Sticky UI Mockups */}
        <div className="w-full md:w-1/2 md:sticky top-32 h-[500px] flex items-center justify-center hidden md:flex">
          <div className="w-full aspect-square max-w-md bg-[#111] rounded-3xl border border-white/10 shadow-[0_0_50px_rgba(124,58,237,0.1)] overflow-hidden relative flex flex-col">
             {/* Mock App Header */}
             <div className="h-12 border-b border-white/5 bg-white/[0.02] flex items-center px-4">
               <div className="w-20 h-4 bg-white/10 rounded"></div>
             </div>
             
             {/* Dynamic Content based on scroll */}
             <div className="flex-1 p-6 flex flex-col items-center justify-center relative">
               <motion.div 
                 className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center"
                 style={{ opacity: useTransform(scrollYProgress, [0, 0.15, 0.25], [1, 1, 0]) }}
               >
                 <div className="w-24 h-24 rounded-full bg-violet-600/20 flex items-center justify-center mb-6">
                   <div className="w-12 h-12 rounded-full bg-violet-500"></div>
                 </div>
                 <div className="w-48 h-6 bg-white/20 rounded mb-4"></div>
                 <div className="w-32 h-4 bg-white/10 rounded"></div>
               </motion.div>
               
               <motion.div 
                 className="absolute inset-0 flex flex-col items-center justify-center p-8"
                 style={{ opacity: useTransform(scrollYProgress, [0.2, 0.35, 0.45], [0, 1, 0]) }}
               >
                 <div className="w-full flex justify-between mb-8">
                   <div className="w-32 h-8 bg-white/10 rounded"></div>
                   <div className="w-24 h-8 bg-violet-600/50 rounded"></div>
                 </div>
                 {[1, 2, 3].map(i => (
                   <div key={i} className="w-full h-16 border border-white/10 rounded-lg mb-3 flex items-center px-4">
                     <div className="w-10 h-10 rounded-full bg-white/10 mr-4"></div>
                     <div className="w-32 h-4 bg-white/20 rounded"></div>
                   </div>
                 ))}
               </motion.div>

               <motion.div 
                 className="absolute inset-0 flex flex-col items-center justify-center p-8"
                 style={{ opacity: useTransform(scrollYProgress, [0.4, 0.55, 0.65], [0, 1, 0]) }}
               >
                  <div className="w-full h-full border border-white/10 rounded-xl flex flex-col overflow-hidden">
                    <div className="h-10 bg-white/5 border-b border-white/10"></div>
                    <div className="flex-1 p-4 flex flex-col gap-4">
                      <div className="w-3/4 h-6 bg-white/20 rounded"></div>
                      <div className="w-1/2 h-4 bg-white/10 rounded"></div>
                      <div className="mt-auto self-end w-24 h-8 bg-violet-600 rounded"></div>
                    </div>
                  </div>
               </motion.div>

               <motion.div 
                 className="absolute inset-0 flex flex-col items-center justify-center p-8"
                 style={{ opacity: useTransform(scrollYProgress, [0.6, 0.75, 0.85], [0, 1, 0]) }}
               >
                 <div className="w-full h-64 bg-[#1a1a1a] rounded-2xl border border-white/10 p-6 flex flex-col justify-between shadow-[0_0_30px_rgba(16,185,129,0.1)]">
                   <div className="w-24 h-6 bg-green-500/20 rounded text-green-400 text-xs flex items-center justify-center font-mono">Approved</div>
                   <div className="flex gap-4">
                     <div className="w-12 h-12 bg-white/10 rounded-lg"></div>
                     <div className="flex-1">
                       <div className="w-full h-4 bg-white/20 rounded mb-2"></div>
                       <div className="w-1/2 h-3 bg-white/10 rounded"></div>
                     </div>
                   </div>
                 </div>
               </motion.div>

               <motion.div 
                 className="absolute inset-0 flex flex-col items-center justify-center p-8"
                 style={{ opacity: useTransform(scrollYProgress, [0.8, 0.95], [0, 1]) }}
               >
                  <div className="w-full h-full flex items-center justify-center">
                    <div className="w-64 h-48 bg-gradient-to-br from-[#111] to-[#1a1a1a] rounded-2xl border border-white/20 p-5 flex flex-col shadow-xl">
                      <div className="flex items-center gap-3 mb-4 border-b border-white/10 pb-3">
                        <div className="w-8 h-8 bg-violet-500/20 text-violet-400 rounded-lg flex items-center justify-center">
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                        </div>
                        <div>
                          <div className="text-white font-semibold text-sm">Weekly Report</div>
                          <div className="text-white/40 text-[10px] font-mono">AI Generated</div>
                        </div>
                      </div>
                      <div className="flex flex-col gap-2">
                        <div className="w-full h-3 bg-white/20 rounded"></div>
                        <div className="w-5/6 h-3 bg-white/10 rounded"></div>
                        <div className="w-4/6 h-3 bg-white/10 rounded"></div>
                      </div>
                    </div>
                  </div>
               </motion.div>
             </div>
          </div>
        </div>
      </div>
    </section>
  );
}
