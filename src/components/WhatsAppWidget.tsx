"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, ChatCircleDots, WhatsappLogo, X } from "@phosphor-icons/react";
import { BUSINESS_CONFIG } from "@/lib/config";
import { buildQuickTopicWhatsAppUrl } from "@/lib/whatsapp";

const QUICK_TOPICS = [
  "Flex Banner & Hoarding Quote",
  "LED Backlight / 3D Acrylic Board",
  "Vinyl & Frosted Glass Film",
  "Visiting Cards, Brochures & Mementos",
];

export function WhatsAppWidget({
  onOpenEnquiry,
}: {
  onOpenEnquiry: () => void;
}) {
  const [open, setOpen] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={
              shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12, scale: 0.96 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 280, damping: 24 }}
            className="w-80 overflow-hidden rounded-2xl border border-[#dbe4df] bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between bg-[#1d2624] px-4 py-3.5 text-white">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1fa855] text-white">
                  <WhatsappLogo size={18} weight="fill" />
                </span>
                <div>
                  <p className="text-sm font-bold leading-tight">
                    {BUSINESS_CONFIG.name}
                  </p>
                  <p className="text-[11px] text-[#cde0d8]">
                    WhatsApp Desk · {BUSINESS_CONFIG.phoneDisplay}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close WhatsApp quick panel"
                className="rounded-lg p-1 text-[#cde0d8] transition hover:bg-white/10 hover:text-white"
              >
                <X size={16} weight="bold" />
              </button>
            </div>

            <div className="space-y-2 p-4">
              <p className="text-xs font-medium text-[#4c5955]">
                Choose a print topic to chat on WhatsApp immediately:
              </p>
              <div className="space-y-1.5">
                {QUICK_TOPICS.map((topic) => (
                  <a
                    key={topic}
                    href={buildQuickTopicWhatsAppUrl(topic)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between rounded-xl border border-[#e2e8e4] bg-[#f7faf8] px-3 py-2 text-xs font-semibold text-[#161d1b] transition hover:border-[#1fa855] hover:bg-[#eef9f2]"
                  >
                    <span>{topic}</span>
                    <ArrowUpRight size={14} weight="bold" className="text-[#1fa855]" />
                  </a>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onOpenEnquiry();
                }}
                className="mt-1 flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#1d2624] px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-[#244a40]"
              >
                <ChatCircleDots size={15} weight="bold" />
                Submit Detailed Print Form
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="WhatsApp Enquiry Desk"
        className="inline-flex items-center gap-2 rounded-full bg-[#1fa855] px-4 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-[#198f48] active:scale-[0.97]"
      >
        <WhatsappLogo size={22} weight="fill" />
        <span className="hidden sm:inline">WhatsApp Us</span>
      </button>
    </div>
  );
}
