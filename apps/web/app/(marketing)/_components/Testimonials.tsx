"use client";

import { motion } from "framer-motion";
import { Quote } from "lucide-react";

const testimonials = [
  {
    name: "Rahul Kapoor",
    role: "Founder, PixelFlow Agency · Mumbai",
    quote: "ScaleDock replaced our entire reporting setup. What used to take 3 days every month now takes 20 minutes.",
    initials: "RK",
    bg: "from-brand-blue to-brand-cyan",
  },
  {
    name: "Sneha Mehta",
    role: "Co-founder, GrowthLab · Bangalore",
    quote: "The approval module alone saved us from losing a major client. Everything is tracked, nothing gets lost.",
    initials: "SM",
    bg: "from-purple-500 to-pink-500",
  },
  {
    name: "Arjun Pillai",
    role: "Director, AdVantage Media · Delhi",
    quote: "The profitability module was an eye-opener. We realized 2 of our biggest clients were actually our least profitable.",
    initials: "AP",
    bg: "from-emerald-500 to-teal-500",
  },
];

export default function Testimonials() {
  return (
    <section className="bg-[#F8FAFC] py-28 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="inline-block text-brand-emerald font-black tracking-widest text-xs uppercase mb-4 bg-emerald-50 border border-emerald-100 px-4 py-2 rounded-full">
            Loved by Agencies
          </span>
          <h2 className="text-3xl md:text-5xl font-black text-slate-900 tracking-tight">
            What agency owners are saying
          </h2>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-7">
          {testimonials.map((t, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.6, delay: i * 0.12, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ y: -8, scale: 1.01 }}
              className="bg-white rounded-2xl p-8 border border-slate-100 flex flex-col shadow-sm hover:shadow-2xl hover:shadow-slate-200/60 hover:border-slate-200 transition-all duration-300"
            >
              {/* Quote icon */}
              <Quote className="w-8 h-8 text-brand-blue/20 mb-4" />

              {/* Stars */}
              <div className="flex gap-1 mb-5">
                {[...Array(5)].map((_, idx) => (
                  <motion.svg
                    key={idx}
                    initial={{ opacity: 0, scale: 0 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.3 + i * 0.1 + idx * 0.05 }}
                    className="w-4 h-4 text-yellow-400 fill-current"
                    viewBox="0 0 20 20"
                  >
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </motion.svg>
                ))}
              </div>

              <p className="text-slate-700 leading-relaxed flex-1 mb-8 font-medium text-[15px]">
                "{t.quote}"
              </p>

              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-full bg-gradient-to-br ${t.bg} flex items-center justify-center text-white font-bold text-sm shadow-lg`}>
                  {t.initials}
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">{t.name}</h4>
                  <p className="text-xs text-slate-400 font-medium mt-0.5">{t.role}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
