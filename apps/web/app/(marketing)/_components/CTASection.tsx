"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, MessageCircle } from "lucide-react";

export default function CTASection() {
  return (
    <section className="py-28 relative overflow-hidden mesh-bg noise-overlay">
      {/* Orbs */}
      <motion.div
        animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.6, 0.3] }}
        transition={{ repeat: Infinity, duration: 8, ease: "easeInOut" }}
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[400px] bg-brand-cyan/15 blur-[80px] rounded-full pointer-events-none"
      />
      <motion.div
        animate={{ scale: [1, 1.15, 1], opacity: [0.2, 0.4, 0.2] }}
        transition={{ repeat: Infinity, duration: 10, ease: "easeInOut", delay: 2 }}
        className="absolute bottom-0 left-1/4 w-[400px] h-[300px] bg-brand-blue/20 blur-[80px] rounded-full pointer-events-none"
      />

      <div className="max-w-4xl mx-auto px-6 text-center relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="inline-block text-brand-cyan font-black tracking-widest text-xs uppercase mb-6 bg-brand-cyan/10 border border-brand-cyan/20 px-4 py-2 rounded-full">
            Get Started Today
          </span>
          <h2 className="text-4xl md:text-6xl font-black text-white mb-6 tracking-tight leading-tight">
            Ready to run your agency
            <br className="hidden md:block" />
            <span className="gradient-text"> like a real business?</span>
          </h2>
          <p className="text-xl text-blue-100 mb-12 font-medium max-w-2xl mx-auto leading-relaxed">
            Join the exclusive beta for Indian agencies. Free 14-day trial, no credit card needed.
          </p>

          <div className="flex flex-col sm:flex-row justify-center items-center gap-4 mb-10">
            <motion.div whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.95 }}>
              <Link
                href="/sign-up"
                className="bg-white hover:bg-slate-50 text-brand-blue font-black px-10 py-4 rounded-2xl transition-all w-full sm:w-auto text-lg shadow-2xl shadow-black/20 flex items-center justify-center gap-2 group"
              >
                Start Free Trial
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </motion.div>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <button className="bg-[#25D366]/10 hover:bg-[#25D366]/20 border border-[#25D366]/40 text-[#25D366] font-bold px-8 py-4 rounded-2xl transition-all w-full sm:w-auto text-lg flex items-center justify-center gap-2 backdrop-blur-sm">
                <MessageCircle className="w-5 h-5" />
                Talk to Us on WhatsApp
              </button>
            </motion.div>
          </div>

          <p className="text-sm text-blue-200/70 font-medium tracking-wide">
            14-day free trial · No credit card · Cancel anytime · ₹ INR pricing
          </p>
        </motion.div>
      </div>
    </section>
  );
}
