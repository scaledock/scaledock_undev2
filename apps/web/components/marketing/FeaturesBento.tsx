"use client";

import { motion } from "framer-motion";
import { fadeUp, staggerContainer } from "@/lib/animations";
import { Users, Sparkles, CheckSquare, GitPullRequest, TrendingUp, FolderOpen, UserCheck } from "lucide-react";

export function FeaturesBento() {
  const cards = [
    {
      id: 1,
      title: "Client Management",
      desc: 'A dedicated portal for every client. They see only what you share — tasks, approvals, reports. No more "bhai kya hua?" messages.',
      icon: <Users className="w-6 h-6 text-violet-400" />,
      colSpan: "md:col-span-2",
      showMock: true
    },
    {
      id: 2,
      title: "AI-Powered Insights",
      desc: "Generate performance reports, campaign summaries, and growth recommendations in seconds using your own Groq API key.",
      icon: <Sparkles className="w-6 h-6 text-violet-400" />,
      colSpan: "md:col-span-1",
      badge: "BYOK — Bring Your Own Key"
    },
    {
      id: 3,
      title: "Task Management",
      desc: "Assign tasks to team members with deadlines, priorities, and client tags. Know exactly who's doing what.",
      icon: <CheckSquare className="w-6 h-6 text-violet-400" />,
      colSpan: "md:col-span-1"
    },
    {
      id: 4,
      title: "Approval Workflows",
      desc: "Send creatives, reports, or any deliverable for client approval with one link. Get feedback without endless back-and-forth.",
      icon: <GitPullRequest className="w-6 h-6 text-violet-400" />,
      colSpan: "md:col-span-2",
      showMock: true
    },
    {
      id: 5,
      title: "Lead Pipeline",
      desc: "Track every prospective client from first contact to signed deal. Never let a hot lead go cold again.",
      icon: <TrendingUp className="w-6 h-6 text-violet-400" />,
      colSpan: "md:col-span-1"
    },
    {
      id: 6,
      title: "Asset Management",
      desc: "Store client logos, brand guidelines, and campaign assets securely. No more digging through Google Drive links.",
      icon: <FolderOpen className="w-6 h-6 text-violet-400" />,
      colSpan: "md:col-span-1"
    },
    {
      id: 7,
      title: "Team & Roles",
      desc: "Add your team members, assign roles, and control what each person can see and do inside the platform.",
      icon: <UserCheck className="w-6 h-6 text-violet-400" />,
      colSpan: "md:col-span-1"
    }
  ];

  return (
    <section id="features" className="py-24 bg-[#0a0a0a]">
      <div className="max-w-7xl mx-auto px-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="font-display text-4xl md:text-5xl font-bold text-white mb-4">
            Everything your agency needs.<br />In one place.
          </h2>
        </motion.div>

        <motion.div 
          variants={staggerContainer}
          initial="initial"
          whileInView="animate"
          viewport={{ once: true }}
          className="grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          {cards.map((card) => (
            <motion.div
              key={card.id}
              variants={fadeUp}
              className={`bg-[#111] border border-white/8 rounded-2xl p-6 overflow-hidden hover:border-violet-500/30 hover:bg-[#141414] transition-all duration-300 group relative flex flex-col justify-between ${card.colSpan}`}
            >
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl bg-violet-500/10 flex items-center justify-center">
                    {card.icon}
                  </div>
                  {card.badge && (
                    <span className="text-[10px] font-mono bg-violet-500/10 text-violet-300 border border-violet-500/20 rounded-full px-2 py-1 shadow-[0_0_10px_rgba(124,58,237,0.2)]">
                      {card.badge}
                    </span>
                  )}
                </div>
                <h3 className="font-display font-semibold text-white text-xl mb-2">
                  {card.title}
                </h3>
                <p className="text-white/50 text-sm leading-relaxed max-w-sm">
                  {card.desc}
                </p>
              </div>


              {/* Hover Glow */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none shadow-[inset_0_0_50px_rgba(124,58,237,0.1)]" />
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
