"use client";

import * as React from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { motion } from "framer-motion";

export function ThemeToggle() {
  const [mounted, setMounted] = React.useState(false);
  const { theme, setTheme, systemTheme } = useTheme();

  // Avoid hydration mismatch
  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div className="w-[64px] h-[32px] rounded-full bg-slate-200 dark:bg-slate-800 animate-pulse" />;
  }

  const currentTheme = theme === "system" ? systemTheme : theme;
  const isDark = currentTheme === "dark";

  return (
    <button
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className={`relative w-[64px] h-[32px] rounded-full transition-colors duration-500 focus:outline-none shadow-inner flex items-center border ${
        isDark ? "bg-[#0F172A] border-slate-700" : "bg-slate-200 border-slate-300"
      }`}
      aria-label="Toggle Dark Mode"
    >
      {/* Thumb (Slides under the icons) */}
      <motion.div
        className={`w-6 h-6 rounded-full shadow-md relative z-10 ${
          isDark ? "bg-slate-700" : "bg-white"
        }`}
        animate={{
          x: isDark ? 36 : 4,
        }}
        transition={{ type: "spring", stiffness: 500, damping: 30 }}
      />

      {/* Overlay Icons (Fixed positions, change color based on active state) */}
      <div className="absolute inset-0 flex justify-between items-center px-2 pointer-events-none z-20">
        <Sun className={`w-4 h-4 transition-colors duration-300 ${!isDark ? 'text-amber-500' : 'text-slate-500'}`} />
        <Moon className={`w-4 h-4 transition-colors duration-300 ${isDark ? 'text-slate-100' : 'text-slate-400'}`} />
      </div>
    </button>
  );
}
