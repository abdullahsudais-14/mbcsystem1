/**
 * Supported locales and their metadata.
 * Adding a new locale = add entry here + create messages/<locale>.json
 */

export const SUPPORTED_LOCALES = ["en-US", "en-GB", "ar", "ur", "fr", "so"] as const;
export type Locale = (typeof SUPPORTED_LOCALES)[number];

export const RTL_LOCALES: Locale[] = ["ar", "ur"];

export interface LocaleMeta {
  locale: Locale;
  /** Display name in that language */
  nativeName: string;
  /** Display name in English */
  englishName: string;
  /**
   * 2-letter badge code shown instead of flag emoji.
   * Flags are unreliable on Windows — emoji flags render as letter pairs ("US")
   * not images. These styled badges always render everywhere.
   */
  badge: string;
  /** Tailwind bg class for the badge */
  badgeBg: string;
  /** Text direction */
  dir: "ltr" | "rtl";
  /** BCP-47 for <html lang=""> */
  bcp47: string;
}

export const LOCALE_META: Record<Locale, LocaleMeta> = {
  "en-US": {
    locale: "en-US",
    nativeName: "English (US)",
    englishName: "English (US)",
    badge: "EN",
    badgeBg: "bg-blue-500",
    dir: "ltr",
    bcp47: "en-US",
  },
  "en-GB": {
    locale: "en-GB",
    nativeName: "English (UK)",
    englishName: "English (UK)",
    badge: "UK",
    badgeBg: "bg-indigo-500",
    dir: "ltr",
    bcp47: "en-GB",
  },
  ar: {
    locale: "ar",
    nativeName: "العربية",
    englishName: "Arabic",
    badge: "AR",
    badgeBg: "bg-emerald-600",
    dir: "rtl",
    bcp47: "ar",
  },
  ur: {
    locale: "ur",
    nativeName: "اردو",
    englishName: "Urdu",
    badge: "UR",
    badgeBg: "bg-green-600",
    dir: "rtl",
    bcp47: "ur",
  },
  fr: {
    locale: "fr",
    nativeName: "Français",
    englishName: "French",
    badge: "FR",
    badgeBg: "bg-violet-500",
    dir: "ltr",
    bcp47: "fr",
  },
  so: {
    locale: "so",
    nativeName: "Soomaali",
    englishName: "Somali",
    badge: "SO",
    badgeBg: "bg-amber-500",
    dir: "ltr",
    bcp47: "so",
  },
};

export const DEFAULT_LOCALE: Locale = "en-US";
export const LOCALE_STORAGE_KEY = "mbc-locale";

/** Detect best locale from browser navigator.languages */
export function detectBrowserLocale(): Locale {
  if (typeof navigator === "undefined") return DEFAULT_LOCALE;
  for (const lang of navigator.languages) {
    const exact = SUPPORTED_LOCALES.find((l) => l === lang);
    if (exact) return exact;
    // Try prefix match (e.g. "ar-AE" → "ar")
    const prefix = lang.split("-")[0];
    const match = SUPPORTED_LOCALES.find((l) => l.startsWith(prefix) || l === prefix);
    if (match) return match;
  }
  return DEFAULT_LOCALE;
}
