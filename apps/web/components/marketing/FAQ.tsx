"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { ChevronDown } from "lucide-react";

const faqs = [
  {
    question: "Is ScaleDock really free during Beta?",
    answer: "Yes. Early adopters who join during our Beta phase get access to all features completely free. Once we launch out of Beta, you'll receive a lifetime 50% discount on whatever plan you choose."
  },
  {
    question: "Do my clients need to create an account?",
    answer: "No. Your clients can access their dedicated portal using a magic link. They don't need to remember passwords or go through a signup process."
  },
  {
    question: "What does 'Bring Your Own Key' for AI mean?",
    answer: "To keep our costs low and provide unlimited AI insights during the Beta, we ask you to provide your own Groq API key. Groq offers a generous free tier that is more than enough for most agencies."
  },
  {
    question: "Can I use ScaleDock if my agency is not based in India?",
    answer: "Absolutely! While we've tailored features like Razorpay integration and GST support for the Indian market, agencies worldwide can use ScaleDock for task management, client portals, and approvals."
  }
];

export function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section className="py-24 bg-[#0a0a0a] border-t border-white/5">
      <div className="max-w-3xl mx-auto px-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="font-display text-4xl font-bold text-white mb-4">
            Frequently Asked Questions
          </h2>
          <p className="text-white/50 text-lg">
            Everything you need to know about ScaleDock.
          </p>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="bg-[#111] border border-white/10 rounded-2xl p-6"
        >
          <div className="w-full flex flex-col">
            {faqs.map((faq, i) => (
              <div key={i} className="border-b border-white/10 last:border-0">
                <button
                  onClick={() => setOpenIndex(openIndex === i ? null : i)}
                  className="w-full text-left py-4 flex items-center justify-between group"
                >
                  <span className="text-white group-hover:text-violet-400 font-medium transition-colors">
                    {faq.question}
                  </span>
                  <ChevronDown 
                    className={`w-5 h-5 text-white/40 transition-transform duration-300 ${openIndex === i ? 'rotate-180' : ''}`}
                  />
                </button>
                <AnimatePresence>
                  {openIndex === i && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <p className="text-white/60 leading-relaxed pb-4 pr-8">
                        {faq.answer}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
