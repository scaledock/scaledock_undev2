"use client";

import { motion } from "framer-motion";
import { fadeUp, fadeIn } from "@/lib/animations";

export function Hero() {
  return (
    <section className="relative min-h-screen bg-[#0a0a0a] flex flex-col items-center justify-center pt-20 pb-16 overflow-hidden">
      {/* Background Glow & Grid */}
      <div 
        className="absolute inset-0 z-0 pointer-events-none"
        style={{
          background: "radial-gradient(ellipse 80% 50% at 50% -10%, rgba(124, 58, 237, 0.3) 0%, transparent 70%)"
        }}
      />
      <div 
        className="absolute inset-0 z-0 pointer-events-none opacity-50"
        style={{
          backgroundImage: "linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)",
          backgroundSize: "50px 50px"
        }}
      />

      <div className="relative z-10 w-full max-w-4xl mx-auto px-6 text-center flex flex-col items-center">
        
        {/* Announcement Pill */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 text-xs font-mono bg-white/5 border border-white/10 text-white/70 rounded-full px-4 py-2 mb-8"
        >
          ✦ Now in Beta — Free for first 10 agencies
        </motion.div>

        {/* Main Headline */}
        <motion.h1
          variants={fadeUp}
          initial="initial"
          animate="animate"
          className="font-display text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-white leading-[1.1] tracking-tight w-full px-4"
        >
          Run Your <span className="gradient-text">Agency.</span><br />
          Not Your <span className="line-through text-white/30 inline-block">Spreadsheets.</span>
        </motion.h1>

        {/* Sub-headline */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="text-base sm:text-lg md:text-xl text-white/50 max-w-2xl mx-auto mt-6 leading-relaxed px-4"
        >
          ScaleDock gives Indian digital marketing agencies one place to manage clients,
          tasks, approvals, AI insights, and billing — without the chaos.
        </motion.p>

        {/* CTA Buttons */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="flex flex-col sm:flex-row items-center gap-4 mt-10 w-full sm:w-auto px-6 sm:px-0"
        >
          <a
            href="https://app.scaledock.in/sign-up"
            className="w-full sm:w-auto bg-violet-600 hover:bg-violet-500 text-white font-semibold text-base px-8 py-4 rounded-xl transition-all hover:scale-105 hover:shadow-[0_0_30px_rgba(124,58,237,0.5)] flex justify-center"
          >
            Start Free Trial — No card required &rarr;
          </a>
          <a href="#how-it-works" className="text-white/50 hover:text-white text-sm underline underline-offset-4 transition-colors">
            See how it works &darr;
          </a>
        </motion.div>

        {/* Social Proof Line */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.5 }}
          className="text-xs text-white/30 mt-8 font-mono tracking-wider"
        >
          Trusted by 10+ agencies during beta &middot; Built in India &middot; No credit card needed
        </motion.div>


      </div>
    </section>
  );
}
