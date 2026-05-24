"use client";

/**
 * LanguageContext
 *
 * Provides multi-language support for 6 locales:
 *   en-US · en-GB · ar (RTL) · ur (RTL) · fr · so
 *
 * - Persists choice in localStorage key "mbc-locale"
 * - Auto-detects browser language on first visit
 * - Updates <html lang="…" dir="…"> on every locale change
 * - RTL locales (ar, ur) add class "rtl" to <html>
 */

import {
  createContext, useContext, useState, useEffect,
  useCallback, useMemo, type ReactNode,
} from "react";
import {
  SUPPORTED_LOCALES, DEFAULT_LOCALE, LOCALE_STORAGE_KEY,
  LOCALE_META, RTL_LOCALES, detectBrowserLocale,
  type Locale,
} from "@/i18n/locales";

// ─────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────

type Messages = Record<string, unknown>;

interface LanguageContextType {
  locale: Locale;
  setLocale: (l: Locale) => void;
  /** Translate a dot-notation key, with optional {param} interpolation */
  t: (key: string, params?: Record<string, string | number>) => string;
  dir: "ltr" | "rtl";
  isRTL: boolean;
  /** True while the first message bundle is loading */
  langLoading: boolean;
}

// ─────────────────────────────────────────────────────────────────
// Context
// ─────────────────────────────────────────────────────────────────

const LanguageContext = createContext<LanguageContextType>({
  locale: DEFAULT_LOCALE,
  setLocale: () => {},
  t: (key) => key,
  dir: "ltr",
  isRTL: false,
  langLoading: true,
});

// ─────────────────────────────────────────────────────────────────
// Message cache — avoids re-fetching bundles already loaded
// ─────────────────────────────────────────────────────────────────

const messageCache = new Map<Locale, Messages>();

async function loadMessages(locale: Locale): Promise<Messages> {
  if (messageCache.has(locale)) return messageCache.get(locale)!;
  try {
    const mod = await import(`@/i18n/messages/${locale}.json`);
    const msgs = mod.default as Messages;
    messageCache.set(locale, msgs);
    return msgs;
  } catch {
    // Fallback: load en-US if the bundle is missing
    if (locale !== DEFAULT_LOCALE) return loadMessages(DEFAULT_LOCALE);
    return {};
  }
}

// ─────────────────────────────────────────────────────────────────
// Provider
// ─────────────────────────────────────────────────────────────────

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(DEFAULT_LOCALE);
  const [messages, setMessages] = useState<Messages>({});
  const [langLoading, setLangLoading] = useState(true);

  const meta    = LOCALE_META[locale];
  const isRTL   = RTL_LOCALES.includes(locale);
  const dir     = isRTL ? "rtl" : "ltr";

  // ── Apply html attributes whenever locale changes ────────────
  useEffect(() => {
    const html = document.documentElement;
    html.lang = meta.bcp47;
    html.dir  = dir;
    if (isRTL) {
      html.classList.add("rtl");
    } else {
      html.classList.remove("rtl");
    }
  }, [locale, dir, isRTL, meta.bcp47]);

  // ── Load messages whenever locale changes ────────────────────
  useEffect(() => {
    setLangLoading(true);
    loadMessages(locale).then((msgs) => {
      setMessages(msgs);
      setLangLoading(false);
    });
  }, [locale]);

  // ── Initialise from localStorage / browser on mount ─────────
  useEffect(() => {
    const stored = localStorage.getItem(LOCALE_STORAGE_KEY) as Locale | null;
    if (stored && (SUPPORTED_LOCALES as readonly string[]).includes(stored)) {
      setLocaleState(stored);
    } else {
      setLocaleState(detectBrowserLocale());
    }
  }, []);

  const setLocale = useCallback((l: Locale) => {
    setLocaleState(l);
    localStorage.setItem(LOCALE_STORAGE_KEY, l);
  }, []);

  // ── Translation helper ───────────────────────────────────────
  const t = useCallback(
    (key: string, params?: Record<string, string | number>): string => {
      const parts = key.split(".");
      let value: unknown = messages;
      for (const part of parts) {
        if (typeof value !== "object" || value === null) { value = undefined; break; }
        value = (value as Record<string, unknown>)[part];
      }
      if (typeof value !== "string") return key; // key as fallback
      if (!params) return value;
      return value.replace(/\{(\w+)\}/g, (_, k) =>
        k in params ? String(params[k]) : `{${k}}`
      );
    },
    [messages]
  );

  const ctx = useMemo<LanguageContextType>(
    () => ({ locale, setLocale, t, dir, isRTL, langLoading }),
    [locale, setLocale, t, dir, isRTL, langLoading]
  );

  return (
    <LanguageContext.Provider value={ctx}>
      {children}
    </LanguageContext.Provider>
  );
}

// ─────────────────────────────────────────────────────────────────
// Hook
// ─────────────────────────────────────────────────────────────────

export function useLanguage(): LanguageContextType {
  return useContext(LanguageContext);
}
