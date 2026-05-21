"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { FAQ_ITEMS } from "@/lib/faq-data";

export function FAQ() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section
      id="faq"
      className="py-24 px-4 sm:px-6 lg:px-8 bg-slate-50"
      aria-labelledby="faq-heading"
    >
      <div className="max-w-3xl mx-auto">
        {/* Heading */}
        <div className="text-center mb-12">
          <p className="text-sm font-semibold text-orange-600 uppercase tracking-widest mb-3">
            FAQ
          </p>
          <h2
            id="faq-heading"
            className="text-3xl md:text-4xl font-bold text-slate-900 mb-4"
          >
            Frequently Asked Questions
          </h2>
          <p className="text-lg text-slate-600">
            Everything you need to know about MBC System.
          </p>
        </div>

        {/* Accordion */}
        <div
          className="space-y-2"
          role="list"
          itemScope
          itemType="https://schema.org/FAQPage"
        >
          {FAQ_ITEMS.map((item, idx) => (
            <div
              key={idx}
              className="bg-white border border-slate-200 rounded-2xl overflow-hidden"
              role="listitem"
              itemScope
              itemProp="mainEntity"
              itemType="https://schema.org/Question"
            >
              <button
                onClick={() => setOpen(open === idx ? null : idx)}
                className={cn(
                  "w-full text-left px-6 py-5 flex items-center justify-between gap-4 transition-colors",
                  open === idx
                    ? "bg-orange-50 text-orange-900"
                    : "text-slate-900 hover:bg-slate-50"
                )}
                aria-expanded={open === idx}
                aria-controls={`faq-answer-${idx}`}
              >
                <span className="font-semibold text-[15px] leading-snug" itemProp="name">
                  {item.q}
                </span>
                <ChevronDown
                  className={cn(
                    "h-5 w-5 flex-shrink-0 transition-transform duration-200",
                    open === idx ? "rotate-180 text-orange-500" : "text-slate-400"
                  )}
                />
              </button>

              {open === idx && (
                <div
                  id={`faq-answer-${idx}`}
                  className="px-6 pb-6 pt-1"
                  itemScope
                  itemProp="acceptedAnswer"
                  itemType="https://schema.org/Answer"
                >
                  <p className="text-slate-600 leading-relaxed text-[15px]" itemProp="text">
                    {item.a}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Support link */}
        <p className="text-center text-sm text-slate-500 mt-8">
          Still have questions?{" "}
          <a
            href="mailto:support@mbcsystem.com"
            className="text-orange-500 hover:underline font-medium"
          >
            Contact our support team →
          </a>
        </p>
      </div>
    </section>
  );
}
