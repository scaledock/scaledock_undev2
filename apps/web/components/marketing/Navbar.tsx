"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Menu, X } from "lucide-react";

export function Navbar() {
  const { scrollY } = useScroll();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    return scrollY.onChange((latest) => {
      setIsScrolled(latest > 50);
    });
  }, [scrollY]);

  return (
    <motion.nav
      className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-300 ${
        isScrolled || isMobileMenuOpen ? "bg-black/90 backdrop-blur-md border-b border-white/5" : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Left: Logo */}
        <div className="flex items-center">
          <Link href="/" className="font-display font-bold text-xl text-white">
            ScaleDock
          </Link>
          <span className="text-[10px] font-mono bg-violet-500/20 text-violet-300 border border-violet-500/30 rounded-full px-2 py-0.5 ml-2">
            BETA
          </span>
        </div>

        {/* Center: Links (Desktop) */}
        <div className="hidden md:flex items-center gap-8">
          <Link href="/#features" className="text-sm text-white/60 hover:text-white transition-colors">
            Features
          </Link>
          <Link href="/pricing" className="text-sm text-white/60 hover:text-white transition-colors">
            Pricing
          </Link>
          <Link href="/about" className="text-sm text-white/60 hover:text-white transition-colors">
            About
          </Link>
        </div>

        {/* Right: CTA (Desktop) */}
        <div className="hidden md:flex items-center gap-4">
          <a
            href="https://app.scaledock.in/sign-in"
            className="text-sm text-white/70 hover:text-white transition-colors"
          >
            Log in
          </a>
          <a
            href="https://app.scaledock.in/sign-up"
            className="bg-violet-600 hover:bg-violet-500 text-white text-sm font-medium px-4 py-2 rounded-lg transition-all"
          >
            Start Free Trial &rarr;
          </a>
        </div>

        {/* Mobile Menu Toggle */}
        <button
          className="md:hidden text-white/70"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-black border-b border-white/10 px-6 py-4 flex flex-col gap-4">
          <Link href="/#features" className="text-sm text-white/60 hover:text-white" onClick={() => setIsMobileMenuOpen(false)}>
            Features
          </Link>
          <Link href="/pricing" className="text-sm text-white/60 hover:text-white" onClick={() => setIsMobileMenuOpen(false)}>
            Pricing
          </Link>
          <Link href="/about" className="text-sm text-white/60 hover:text-white" onClick={() => setIsMobileMenuOpen(false)}>
            About
          </Link>
          <div className="flex flex-col gap-2 mt-2 pt-2 border-t border-white/10">
            <a href="https://app.scaledock.in/sign-in" className="text-sm text-white/70 py-2">
              Log in
            </a>
            <a
              href="https://app.scaledock.in/sign-up"
              className="bg-violet-600 text-center text-white text-sm font-medium px-4 py-2 rounded-lg"
            >
              Start Free Trial
            </a>
          </div>
        </div>
      )}
    </motion.nav>
  );
}
