"use client";

import { motion } from "framer-motion";
import { fadeUp, staggerContainer } from "@/lib/animations";
import { Star } from "lucide-react";

const testimonials = [
  {
    quote: "Finally one place for everything. Client approvals used to take 3 days. Now they happen same day.",
    name: "Rahul M.",
    agency: "Digital Marketing Agency, Bangalore",
    role: "Founder",
  },
  {
    quote: "The AI Insights feature saves us 2 hours every Monday. Just plug your Groq key and it generates the whole report.",
    name: "Priya S.",
    agency: "Social Media Agency, Mumbai",
    role: "Account Manager",
  },
  {
    quote: "Setting up took 5 minutes. Our clients love the portal — they can see exactly what we're working on.",
    name: "Arjun K.",
    agency: "Performance Marketing Agency, Hyderabad",
    role: "Director",
  }
];

export function Testimonials() {
  return (
    <section className="py-24 bg-[#0a0a0a] border-t border-white/5">
      <div className="max-w-7xl mx-auto px-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="font-display text-4xl md:text-5xl font-bold text-white mb-4">
            Agencies building smarter with ScaleDock.
          </h2>
        </motion.div>

        <motion.div 
          variants={staggerContainer}
          initial="initial"
          whileInView="animate"
          viewport={{ once: true }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          {testimonials.map((t, i) => (
            <motion.div 
              key={i}
              variants={fadeUp}
              className="bg-[#111] border border-white/8 rounded-2xl p-6 relative"
            >
              <div className="absolute top-0 right-6 -translate-y-1/2 bg-violet-500/10 border border-violet-500/20 text-violet-300 text-[10px] font-mono px-2 py-1 rounded-full">
                Early Beta User
              </div>
              
              <div className="flex gap-1 mb-4">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star key={s} className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                ))}
              </div>
              
              <p className="text-white/70 text-sm italic leading-relaxed mb-6">
                "{t.quote}"
              </p>
              
              <div className="mt-auto">
                <div className="text-white font-semibold text-sm">{t.name}</div>
                <div className="text-white/30 text-xs mt-1">{t.agency}</div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

export function CTA() {
  return (
    <section className="py-32 bg-[#0a0a0a] relative overflow-hidden">
      <div 
        className="absolute inset-0 z-0 pointer-events-none"
        style={{
          background: "radial-gradient(ellipse 60% 60% at 50% 50%, rgba(124,58,237,0.2) 0%, transparent 70%)"
        }}
      />
      
      <motion.div 
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="max-w-4xl mx-auto px-6 text-center relative z-10"
      >
        <h2 className="font-display text-5xl md:text-6xl font-extrabold text-white mb-4 leading-tight">
          Your agency deserves better tools.
        </h2>
        
        <p className="text-white/40 text-base mt-4 font-mono mb-10">
          Start free. No credit card. Cancel anytime.
        </p>

        <a
          href="https://app.scaledock.in/sign-up"
          className="inline-block bg-violet-600 hover:bg-violet-500 text-white font-semibold text-lg px-10 py-5 rounded-2xl transition-all hover:scale-105 hover:shadow-[0_0_50px_rgba(124,58,237,0.6)]"
        >
          Start Free Trial — It's Free During Beta &rarr;
        </a>

        <p className="text-white/20 text-xs mt-6 font-mono">
          No setup fees &middot; No credit card &middot; Cancel anytime
        </p>
      </motion.div>
    </section>
  );
}
