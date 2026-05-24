"use client";

/**
 * LanguageSwitcher
 *
 * Renders a compact flag + language dropdown.
 * Works standalone (for Navbar) and as a full card section (for Settings).
 *
 * Props:
 *   variant="compact"  → small flag button + popover (Navbar / Header)
 *   variant="full"     → card grid with all 6 languages (Settings page)
 */

import { useState, useRef, useEffect } from "react";
import { Check, Globe } from "lucide-react";
import { cn } from "@/lib/utils";
import { SUPPORTED_LOCALES, LOCALE_META, type Locale } from "@/i18n/locales";
import { useLanguage } from "@/hooks/useLanguage";

interface LanguageSwitcherProps {
  variant?: "compact" | "full";
  className?: string;
}

export function LanguageSwitcher({
  variant = "compact",
  className,
}: LanguageSwitcherProps) {
  const { locale, setLocale, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  const current = LOCALE_META[locale];

  // ── FULL variant (Settings page grid) ───────────────────────
  if (variant === "full") {
    return (
      <div className={cn("grid grid-cols-2 sm:grid-cols-3 gap-2", className)}>
        {SUPPORTED_LOCALES.map((loc) => {
          const meta = LOCALE_META[loc];
          const isSelected = loc === locale;
          return (
            <button
              key={loc}
              onClick={() => setLocale(loc)}
              className={cn(
                "flex items-center gap-3 px-3 py-3 rounded-xl border text-left transition-all",
                isSelected
                  ? "border-orange-400 bg-orange-50 shadow-sm"
                  : "border-slate-200 hover:border-slate-300 hover:bg-slate-50"
              )}
            >
              <span className="text-2xl leading-none flex-shrink-0">{meta.flag}</span>
              <div className="min-w-0">
                <p className={cn(
                  "text-sm font-semibold leading-tight truncate",
                  isSelected ? "text-orange-700" : "text-slate-800"
                )}>
                  {meta.nativeName}
                </p>
                {meta.nativeName !== meta.englishName && (
                  <p className="text-[11px] text-slate-400 truncate">{meta.englishName}</p>
                )}
                {meta.dir === "rtl" && (
                  <span className="inline-block text-[9px] font-bold text-slate-400 bg-slate-100 px-1 rounded mt-0.5">RTL</span>
                )}
              </div>
              {isSelected && (
                <Check className="h-4 w-4 text-orange-500 ml-auto flex-shrink-0" />
              )}
            </button>
          );
        })}
      </div>
    );
  }

  // ── COMPACT variant (Navbar / Header dropdown) ───────────────
  return (
    <div ref={ref} className={cn("relative", className)}>
      <button
        onClick={() => setOpen(!open)}
        className={cn(
          "flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-sm font-medium transition-all",
          "border border-slate-200 hover:border-slate-300 hover:bg-slate-50",
          "text-slate-600 hover:text-slate-900"
        )}
        aria-label="Select language"
        aria-expanded={open}
      >
        <span className="text-base leading-none">{current.flag}</span>
        <span className="hidden sm:block text-xs">{current.nativeName}</span>
        <Globe className="h-3 w-3 text-slate-400 sm:hidden" />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-1.5 z-50 w-52 bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden">
          <div className="px-3 py-2 border-b border-slate-100">
            <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
              {t("settings.language")}
            </p>
          </div>
          <div className="py-1">
            {SUPPORTED_LOCALES.map((loc) => {
              const meta = LOCALE_META[loc];
              const isSelected = loc === locale;
              return (
                <button
                  key={loc}
                  onClick={() => { setLocale(loc); setOpen(false); }}
                  className={cn(
                    "w-full flex items-center gap-2.5 px-3 py-2.5 text-left transition-colors",
                    isSelected
                      ? "bg-orange-50 text-orange-700"
                      : "text-slate-700 hover:bg-slate-50"
                  )}
                >
                  <span className="text-lg leading-none flex-shrink-0">{meta.flag}</span>
                  <div className="flex-1 min-w-0">
                    <span className="text-sm font-medium block truncate">{meta.nativeName}</span>
                    {meta.nativeName !== meta.englishName && (
                      <span className="text-[11px] text-slate-400 block truncate">{meta.englishName}</span>
                    )}
                  </div>
                  {meta.dir === "rtl" && (
                    <span className="text-[9px] font-bold text-slate-400 bg-slate-100 px-1 py-0.5 rounded flex-shrink-0">RTL</span>
                  )}
                  {isSelected && (
                    <Check className="h-3.5 w-3.5 text-orange-500 flex-shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
