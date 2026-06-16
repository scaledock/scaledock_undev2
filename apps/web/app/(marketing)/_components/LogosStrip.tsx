"use client";

import { motion } from "framer-motion";

export default function LogosStrip() {
  const logos = [
    "SEO Agencies", "Design Studios", "Digital Marketing", "Social Media",
    "PR Firms", "Web Development", "Content Creators", "Ad Agencies",
    "Performance Marketing", "Creative Boutiques"
  ];
  // Duplicate for seamless loop
  const doubled = [...logos, ...logos];

  return (
    <section className="bg-[#F8FAFC] py-14 border-y border-slate-200 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 mb-8 text-center">
        <p className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em]">
          Built for every type of agency
        </p>
      </div>
      <div className="relative flex overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
        <motion.div
          animate={{ x: ["0%", "-50%"] }}
          transition={{ repeat: Infinity, duration: 25, ease: "linear" }}
          className="flex gap-4 shrink-0"
        >
          {doubled.map((logo, i) => (
            <div
              key={i}
              className="px-7 py-3 bg-white rounded-full shadow-sm border border-slate-100 text-slate-500 font-bold text-sm whitespace-nowrap hover:border-brand-blue/30 hover:text-brand-blue hover:shadow-md transition-all duration-300 cursor-default shrink-0"
            >
              {logo}
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
