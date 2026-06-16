"use client";

import Link from "next/link";
import DashboardMockup from "./DashboardMockup";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Play } from "lucide-react";

// Animated counter
function AnimatedCounter({ target, suffix = "" }: { target: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const hasAnimated = useRef(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated.current) {
          hasAnimated.current = true;
          let start = 0;
          const duration = 1800;
          const step = (timestamp: number) => {
            if (!start) start = timestamp;
            const progress = Math.min((timestamp - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setCount(Math.floor(eased * target));
            if (progress < 1) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
        }
      },
      { threshold: 0.5 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [target]);

  return <span ref={ref}>{count}{suffix}</span>;
}

// Floating orb component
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

export default function HeroSection() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.12 } }
  };

  const itemVariants: any = {
    hidden: { opacity: 0, y: 30, filter: "blur(8px)" },
    visible: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } }
  };

  const stats = [
    { value: 7, suffix: "+", label: "Tools Replaced" },
    { value: 14, suffix: " Days", label: "Free Trial" },
    { value: 100, suffix: "%", label: "Data Isolation" },
    { value: 24, suffix: "/7", label: "Support" },
  ];

  return (
    <section className="pt-32 pb-20 relative overflow-hidden mesh-bg noise-overlay min-h-screen flex items-center">
      
      {/* Ambient orbs */}
      <FloatingOrb className="w-[600px] h-[600px] bg-brand-blue/20 -top-40 -left-40" />
      <FloatingOrb className="w-[400px] h-[400px] bg-brand-cyan/15 top-20 right-0" style={{ animationDelay: "2s" }} />
      <FloatingOrb className="w-[300px] h-[300px] bg-brand-emerald/10 bottom-0 left-1/3" style={{ animationDelay: "4s" }} />

      {/* Grid overlay */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.04]"
        style={{
          backgroundImage: `linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)`,
          backgroundSize: "60px 60px",
        }}
      />

      <div className="max-w-7xl mx-auto px-6 relative z-10 w-full">
        <motion.div
          className="flex flex-col items-center text-center"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {/* Badge */}
          <motion.div
            variants={itemVariants}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-blue/10 border border-brand-blue/25 mb-8 backdrop-blur-sm"
          >
            <motion.span
              animate={{ scale: [1, 1.4, 1], opacity: [1, 0.6, 1] }}
              transition={{ repeat: Infinity, duration: 2 }}
              className="w-2 h-2 rounded-full bg-brand-cyan"
            />
            <span className="text-xs font-bold text-brand-cyan tracking-widest uppercase">
              ScaleDock Beta is Live
            </span>
          </motion.div>

          {/* H1 */}
          <motion.h1
            variants={itemVariants}
            className="text-5xl md:text-[72px] leading-[1.08] font-black text-white mb-6 max-w-5xl tracking-tight"
          >
            The Agency OS That{" "}
            <span className="gradient-text">Replaces 7 Tools</span>
            <br className="hidden md:block" />
            With One Platform
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            variants={itemVariants}
            className="text-lg md:text-xl text-slate-300 mb-10 max-w-2xl leading-relaxed font-medium"
          >
            Manage clients, campaigns, approvals, reports, and team — all from one intelligent workspace. 
            Stop juggling WhatsApp, spreadsheets, and scattered PDFs.
          </motion.p>

          {/* CTAs */}
          <motion.div
            variants={itemVariants}
            className="flex flex-col sm:flex-row items-center gap-4 mb-16"
          >
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Link
                href="/sign-up"
                className="bg-brand-blue text-white font-bold px-8 py-4 rounded-2xl transition-all shadow-2xl shadow-brand-blue/40 w-full sm:w-auto text-lg flex items-center justify-center gap-2 btn-glow group"
              >
                Start Free Trial
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-200" />
              </Link>
            </motion.div>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <button className="bg-white/5 hover:bg-white/10 border border-white/15 text-white font-semibold px-8 py-4 rounded-2xl transition-all backdrop-blur-sm w-full sm:w-auto text-lg flex items-center justify-center gap-3">
                <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                  <Play className="w-3.5 h-3.5 fill-white text-white ml-0.5" />
                </div>
                Watch 2-min Demo
              </button>
            </motion.div>
          </motion.div>

          {/* Trust Row - Removed for Beta Launch */}

          {/* Stats Row */}
          <motion.div
            variants={itemVariants}
            className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12 w-full max-w-4xl border-y border-white/10 py-8 mb-12"
          >
            {stats.map((stat, i) => (
              <div key={i} className="flex flex-col items-center">
                <span className="text-2xl md:text-3xl font-black text-white mb-1 tabular-nums">
                  <AnimatedCounter target={typeof stat.value === 'number' ? stat.value : parseFloat(stat.value as any)} suffix={stat.suffix} />
                </span>
                <span className="text-xs text-slate-400 uppercase tracking-wider font-bold">
                  {stat.label}
                </span>
              </div>
            ))}
          </motion.div>
        </motion.div>

        {/* Dashboard Mockup */}
        <motion.div
          initial={{ opacity: 0, y: 80, rotateX: 15, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
          transition={{ duration: 1, delay: 0.6, ease: [0.22, 1, 0.36, 1] }}
          style={{ perspective: 1200 }}
          className="relative"
        >
          {/* Glow under mockup */}
          <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 w-3/4 h-20 bg-brand-blue/30 blur-3xl rounded-full" />
          <DashboardMockup />
        </motion.div>
      </div>
    </section>
  );
}
