"use client";

/**
 * LanguageSwitcher
 *
 * variant="compact" theme="light"  → Navbar / page header (light background)
 * variant="compact" theme="dark"   → Sidebar (dark slate-900 background)
 * variant="full"                   → Settings page full card grid
 *
 * Uses styled letter badges (EN / UK / AR / UR / FR / SO) instead of flag
 * emoji — flags render as plain letter pairs on Windows so are unreliable.
 */

import { useState, useRef, useEffect } from "react";
import { Check, ChevronDown, Globe } from "lucide-react";
import { cn } from "@/lib/utils";
import { SUPPORTED_LOCALES, LOCALE_META, type Locale } from "@/i18n/locales";
import { useLanguage } from "@/hooks/useLanguage";

// ─────────────────────────────────────────────────────────────────
// Shared: locale badge pill
// ─────────────────────────────────────────────────────────────────

function LocaleBadge({ meta, size = "sm" }: { meta: typeof LOCALE_META[Locale]; size?: "sm" | "md" }) {
  return (
    <span
      className={cn(
        "inline-flex items-center justify-center font-bold text-white rounded-md flex-shrink-0 leading-none",
        meta.badgeBg,
        size === "sm" ? "w-7 h-5 text-[10px]" : "w-9 h-6 text-xs"
      )}
    >
      {meta.badge}
    </span>
  );
}

// ─────────────────────────────────────────────────────────────────
// Props
// ─────────────────────────────────────────────────────────────────

interface LanguageSwitcherProps {
  variant?: "compact" | "full";
  /** "light" = navbar/header on white bg · "dark" = sidebar on slate-900 */
  theme?: "light" | "dark";
  className?: string;
}

// ─────────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────────

export function LanguageSwitcher({
  variant = "compact",
  theme = "light",
  className,
}: LanguageSwitcherProps) {
  const { locale, setLocale, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const current = LOCALE_META[locale];

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  // ── FULL variant (Settings page) ─────────────────────────────
  if (variant === "full") {
    return (
      <div className={cn("grid grid-cols-2 sm:grid-cols-3 gap-2", className)}>
        {SUPPORTED_LOCALES.map((loc) => {
          const meta = LOCALE_META[loc];
          const selected = loc === locale;
          return (
            <button
              key={loc}
              onClick={() => setLocale(loc)}
              className={cn(
                "group flex items-center gap-2.5 px-3 py-3 rounded-xl border text-left transition-all",
                selected
                  ? "border-orange-400 bg-orange-50 shadow-sm"
                  : "border-slate-200 hover:border-slate-300 hover:bg-slate-50 hover:shadow-sm"
              )}
            >
              <LocaleBadge meta={meta} size="md" />
              <div className="flex-1 min-w-0">
                <p className={cn(
                  "text-sm font-semibold leading-tight truncate",
                  selected ? "text-orange-700" : "text-slate-800 group-hover:text-slate-900"
                )}>
                  {meta.nativeName}
                </p>
                {meta.nativeName !== meta.englishName && (
                  <p className="text-[11px] text-slate-400 truncate">{meta.englishName}</p>
                )}
                {meta.dir === "rtl" && (
                  <span className="inline-block text-[9px] font-bold text-slate-400 bg-slate-100 px-1 rounded mt-0.5">
                    RTL
                  </span>
                )}
              </div>
              {selected && <Check className="h-4 w-4 text-orange-500 flex-shrink-0" />}
            </button>
          );
        })}
      </div>
    );
  }

  // ── COMPACT variant ──────────────────────────────────────────

  // ── Dropdown (shared between light and dark) ──────────────────
  const dropdown = open && (
    <div
      className={cn(
        "absolute z-[60] w-56 rounded-xl shadow-xl border border-slate-200 bg-white overflow-hidden",
        // Dark sidebar → open upward-right (avoid going off-screen)
        theme === "dark"
          ? "bottom-full left-0 mb-2"
          : "top-full right-0 mt-1.5"
      )}
    >
      {/* Header */}
      <div className="px-3 py-2 border-b border-slate-100 bg-slate-50">
        <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
          <Globe className="h-3 w-3" />
          {t("settings.interfaceLanguage")}
        </p>
      </div>

      {/* Language list */}
      <div className="py-1">
        {SUPPORTED_LOCALES.map((loc) => {
          const meta = LOCALE_META[loc];
          const selected = loc === locale;
          return (
            <button
              key={loc}
              onClick={() => { setLocale(loc); setOpen(false); }}
              className={cn(
                "w-full flex items-center gap-2.5 px-3 py-2.5 text-left transition-colors",
                selected
                  ? "bg-orange-50"
                  : "hover:bg-slate-50"
              )}
            >
              <LocaleBadge meta={meta} size="sm" />
              <div className="flex-1 min-w-0">
                <span className={cn(
                  "text-sm font-medium block truncate leading-tight",
                  selected ? "text-orange-700" : "text-slate-700"
                )}>
                  {meta.nativeName}
                </span>
                {meta.nativeName !== meta.englishName && (
                  <span className="text-[10px] text-slate-400 block truncate">
                    {meta.englishName}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1 flex-shrink-0">
                {meta.dir === "rtl" && (
                  <span className="text-[9px] font-bold text-slate-400 bg-slate-100 px-1 py-0.5 rounded">
                    RTL
                  </span>
                )}
                {selected && <Check className="h-3.5 w-3.5 text-orange-500" />}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );

  // ── COMPACT LIGHT (Navbar / Header) ──────────────────────────
  if (theme === "light") {
    return (
      <div ref={ref} className={cn("relative", className)}>
        <button
          onClick={() => setOpen(!open)}
          className={cn(
            "flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-slate-200",
            "hover:border-slate-300 hover:bg-slate-50 transition-all",
            "text-slate-600 hover:text-slate-900"
          )}
          aria-label="Select language"
          aria-expanded={open}
        >
          <LocaleBadge meta={current} size="sm" />
          <span className="text-xs font-medium text-slate-600 hidden sm:block max-w-[90px] truncate">
            {current.nativeName}
          </span>
          <ChevronDown className={cn(
            "h-3.5 w-3.5 text-slate-400 transition-transform flex-shrink-0",
            open && "rotate-180"
          )} />
        </button>
        {dropdown}
      </div>
    );
  }

  // ── COMPACT DARK (Sidebar) ────────────────────────────────────
  return (
    <div ref={ref} className={cn("relative", className)}>
      <button
        onClick={() => setOpen(!open)}
        className={cn(
          "w-full flex items-center gap-2.5 px-3 py-2 rounded-lg transition-all",
          "text-slate-400 hover:bg-slate-800 hover:text-slate-100",
          open && "bg-slate-800 text-slate-100"
        )}
        aria-label="Select language"
        aria-expanded={open}
      >
        <LocaleBadge meta={current} size="sm" />
        <span className="text-sm font-medium flex-1 text-left truncate">
          {current.nativeName}
        </span>
        <ChevronDown className={cn(
          "h-3.5 w-3.5 transition-transform flex-shrink-0",
          open && "rotate-180"
        )} />
      </button>
      {dropdown}
    </div>
  );
}
