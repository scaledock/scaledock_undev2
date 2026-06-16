"use client";

import React from 'react';
import { motion } from 'framer-motion';

export default function DashboardMockup() {
  return (
    <motion.div 
      whileHover={{ scale: 1.01 }} 
      transition={{ type: "spring" }}
      className="w-full max-w-5xl mx-auto mt-16 rounded-xl overflow-hidden shadow-2xl border border-slate-700/50 bg-[#1E293B] transform perspective-1000 rotateX-2 scale-95 md:scale-100 origin-top"
    >
      {/* Chrome bar */}
      <div className="h-10 bg-[#0F172A] border-b border-slate-700/50 flex items-center px-4 gap-4">
        <div className="flex gap-1.5">
          <div className="w-3 h-3 rounded-full bg-red-500/80"></div>
          <div className="w-3 h-3 rounded-full bg-yellow-500/80"></div>
          <div className="w-3 h-3 rounded-full bg-green-500/80"></div>
        </div>
        <div className="flex-1 max-w-md mx-auto bg-slate-800/50 rounded-md h-6 flex items-center px-3 justify-center text-[10px] text-slate-400 font-mono relative">
          <div className="absolute left-3 w-2 h-2 rounded-full bg-emerald-400 animate-pulse mr-2" />
          <span className="ml-4">app.scaledock.in/dashboard</span>
        </div>
        <div className="w-12"></div>
      </div>

      {/* App Layout */}
      <div className="flex h-[500px]">
        {/* Sidebar */}
        <div className="w-48 bg-[#0F172A] border-r border-slate-700/50 flex flex-col py-4 px-3 gap-1.5 shrink-0">
          <div className="px-3 py-2 bg-brand-blue/10 text-brand-blue rounded-md text-xs font-medium flex items-center gap-2">
            Dashboard
          </div>
          {['Clients', 'Projects', 'Approvals', 'Reports', 'Leads', 'AI Insights', 'Settings'].map((item) => (
            <div key={item} className="px-3 py-2 text-slate-400 hover:text-slate-200 rounded-md text-xs font-medium flex items-center gap-2">
              {item}
            </div>
          ))}
        </div>

        {/* Main Content */}
        <div className="flex-1 p-6 overflow-hidden flex flex-col gap-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold text-white">Good morning, Rahul 👋</h2>
            <button className="bg-brand-blue text-white text-xs px-3 py-1.5 rounded-md font-medium">
              + New Report
            </button>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-4 gap-4">
            {[
              { label: 'Active Clients', value: '24' },
              { label: 'Open Tasks', value: '87' },
              { label: 'Pending Approvals', value: '6' },
              { label: 'Monthly Revenue', value: '₹4.2L' }
            ].map((stat, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 1 + i * 0.1, duration: 0.4, ease: "easeOut" }}
                className="bg-slate-800/50 border border-slate-700/50 rounded-lg p-4"
              >
                <p className="text-[10px] text-slate-400 font-medium uppercase">{stat.label}</p>
                <p className="text-2xl font-bold text-white mt-1">{stat.value}</p>
              </motion.div>
            ))}
          </div>

          {/* 2-column grid */}
          <div className="grid grid-cols-2 gap-4 flex-1">
            <div className="bg-slate-800/50 border border-slate-700/50 rounded-lg p-5">
              <h3 className="text-sm font-semibold text-white mb-4">Client Performance</h3>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-xs mb-1"><span className="text-slate-300">Zomato</span><span className="text-brand-blue font-bold">85%</span></div>
                  <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: "85%" }}
                      transition={{ delay: 1.5, duration: 1, ease: "easeOut" }}
                      className="h-full bg-brand-blue"
                    />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-xs mb-1"><span className="text-slate-300">Nykaa</span><span className="text-brand-cyan font-bold">72%</span></div>
                  <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: "72%" }}
                      transition={{ delay: 1.5, duration: 1, ease: "easeOut" }}
                      className="h-full bg-brand-cyan"
                    />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-xs mb-1"><span className="text-slate-300">Meesho</span><span className="text-brand-emerald font-bold">61%</span></div>
                  <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: "61%" }}
                      transition={{ delay: 1.5, duration: 1, ease: "easeOut" }}
                      className="h-full bg-brand-emerald"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-slate-800/50 border border-slate-700/50 rounded-lg p-5">
              <h3 className="text-sm font-semibold text-white mb-4">Recent Approvals</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center p-2 rounded bg-slate-700/30 border border-slate-700">
                  <span className="text-xs text-slate-300 font-medium">Diwali Campaign Ad</span>
                  <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full font-semibold">Approved</span>
                </div>
                <div className="flex justify-between items-center p-2 rounded bg-slate-700/30 border border-slate-700">
                  <span className="text-xs text-slate-300 font-medium">Social Media Kit</span>
                  <span className="text-[10px] bg-yellow-500/20 text-yellow-400 px-2 py-0.5 rounded-full font-semibold">Pending</span>
                </div>
                <div className="flex justify-between items-center p-2 rounded bg-slate-700/30 border border-slate-700">
                  <span className="text-xs text-slate-300 font-medium">Monthly Report</span>
                  <span className="text-[10px] bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded-full font-semibold">In Review</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
