/**
 * datetime.ts
 *
 * Timezone-aware date/time formatting utilities.
 * All functions accept an optional TenantDateTimeConfig so they
 * can be called with the tenant's locale & timezone — or fall back
 * to sensible defaults when that context isn't available.
 */

export interface TenantDateTimeConfig {
  timezone: string;   // IANA e.g. "Asia/Karachi"
  locale:   string;   // IETF e.g. "en-PK"
  currency: string;   // ISO 4217 e.g. "PKR"
  timeFormat: "12h" | "24h";
  dateFormat: "DD/MM/YYYY" | "MM/DD/YYYY" | "YYYY/MM/DD" | "MMM DD, YYYY";
}

export const DEFAULT_DT_CONFIG: TenantDateTimeConfig = {
  timezone:   "UTC",
  locale:     "en-US",
  currency:   "USD",
  timeFormat: "12h",
  dateFormat: "MMM DD, YYYY",
};

// ── Country → timezone / locale / currency presets ──────────────────────────

export interface CountryPreset {
  country:    string;   // ISO 3166-1 alpha-2
  name:       string;
  flag:       string;
  timezone:   string;
  locale:     string;
  currency:   string;
  timeFormat: "12h" | "24h";
  dateFormat: TenantDateTimeConfig["dateFormat"];
}

export const COUNTRY_PRESETS: CountryPreset[] = [
  // ── South Asia ──────────────────────────────────
  { country: "PK", name: "Pakistan",          flag: "🇵🇰", timezone: "Asia/Karachi",     locale: "en-PK", currency: "PKR", timeFormat: "12h", dateFormat: "DD/MM/YYYY" },
  { country: "IN", name: "India",             flag: "🇮🇳", timezone: "Asia/Kolkata",     locale: "en-IN", currency: "INR", timeFormat: "12h", dateFormat: "DD/MM/YYYY" },
  { country: "BD", name: "Bangladesh",        flag: "🇧🇩", timezone: "Asia/Dhaka",       locale: "en-BD", currency: "BDT", timeFormat: "12h", dateFormat: "DD/MM/YYYY" },
  { country: "LK", name: "Sri Lanka",         flag: "🇱🇰", timezone: "Asia/Colombo",     locale: "en-LK", currency: "LKR", timeFormat: "12h", dateFormat: "DD/MM/YYYY" },
  { country: "NP", name: "Nepal",             flag: "🇳🇵", timezone: "Asia/Kathmandu",   locale: "ne-NP", currency: "NPR", timeFormat: "12h", dateFormat: "DD/MM/YYYY" },
  // ── Middle East & Gulf ──────────────────────────
  { country: "AE", name: "UAE",               flag: "🇦🇪", timezone: "Asia/Dubai",       locale: "en-AE", currency: "AED", timeFormat: "12h", dateFormat: "DD/MM/YYYY" },
  { country: "SA", name: "Saudi Arabia",      flag: "🇸🇦", timezone: "Asia/Riyadh",      locale: "ar-SA", currency: "SAR", timeFormat: "12h", dateFormat: "DD/MM/YYYY" },
  { country: "QA", name: "Qatar",             flag: "🇶🇦", timezone: "Asia/Qatar",       locale: "ar-QA", currency: "QAR", timeFormat: "12h", dateFormat: "DD/MM/YYYY" },
  { country: "KW", name: "Kuwait",            flag: "🇰🇼", timezone: "Asia/Kuwait",      locale: "ar-KW", currency: "KWD", timeFormat: "12h", dateFormat: "DD/MM/YYYY" },
  { country: "BH", name: "Bahrain",           flag: "🇧🇭", timezone: "Asia/Bahrain",     locale: "ar-BH", currency: "BHD", timeFormat: "12h", dateFormat: "DD/MM/YYYY" },
  { country: "OM", name: "Oman",              flag: "🇴🇲", timezone: "Asia/Muscat",      locale: "ar-OM", currency: "OMR", timeFormat: "12h", dateFormat: "DD/MM/YYYY" },
  { country: "TR", name: "Turkey",            flag: "🇹🇷", timezone: "Europe/Istanbul",  locale: "tr-TR", currency: "TRY", timeFormat: "24h", dateFormat: "DD/MM/YYYY" },
  // ── Africa ──────────────────────────────────────
  { country: "EG", name: "Egypt",             flag: "🇪🇬", timezone: "Africa/Cairo",     locale: "ar-EG", currency: "EGP", timeFormat: "12h", dateFormat: "DD/MM/YYYY" },
  { country: "NG", name: "Nigeria",           flag: "🇳🇬", timezone: "Africa/Lagos",     locale: "en-NG", currency: "NGN", timeFormat: "12h", dateFormat: "DD/MM/YYYY" },
  { country: "KE", name: "Kenya",             flag: "🇰🇪", timezone: "Africa/Nairobi",   locale: "en-KE", currency: "KES", timeFormat: "12h", dateFormat: "DD/MM/YYYY" },
  { country: "ZA", name: "South Africa",      flag: "🇿🇦", timezone: "Africa/Johannesburg", locale: "en-ZA", currency: "ZAR", timeFormat: "12h", dateFormat: "DD/MM/YYYY" },
  // ── Europe ──────────────────────────────────────
  { country: "GB", name: "United Kingdom",    flag: "🇬🇧", timezone: "Europe/London",    locale: "en-GB", currency: "GBP", timeFormat: "24h", dateFormat: "DD/MM/YYYY" },
  { country: "DE", name: "Germany",           flag: "🇩🇪", timezone: "Europe/Berlin",    locale: "de-DE", currency: "EUR", timeFormat: "24h", dateFormat: "DD/MM/YYYY" },
  { country: "FR", name: "France",            flag: "🇫🇷", timezone: "Europe/Paris",     locale: "fr-FR", currency: "EUR", timeFormat: "24h", dateFormat: "DD/MM/YYYY" },
  { country: "NL", name: "Netherlands",       flag: "🇳🇱", timezone: "Europe/Amsterdam", locale: "nl-NL", currency: "EUR", timeFormat: "24h", dateFormat: "DD/MM/YYYY" },
  { country: "IT", name: "Italy",             flag: "🇮🇹", timezone: "Europe/Rome",      locale: "it-IT", currency: "EUR", timeFormat: "24h", dateFormat: "DD/MM/YYYY" },
  { country: "ES", name: "Spain",             flag: "🇪🇸", timezone: "Europe/Madrid",    locale: "es-ES", currency: "EUR", timeFormat: "24h", dateFormat: "DD/MM/YYYY" },
  // ── North America ────────────────────────────────
  { country: "US", name: "United States",     flag: "🇺🇸", timezone: "America/New_York", locale: "en-US", currency: "USD", timeFormat: "12h", dateFormat: "MM/DD/YYYY" },
  { country: "CA", name: "Canada",            flag: "🇨🇦", timezone: "America/Toronto",  locale: "en-CA", currency: "CAD", timeFormat: "12h", dateFormat: "DD/MM/YYYY" },
  // ── Southeast & East Asia ──────────────────────
  { country: "SG", name: "Singapore",         flag: "🇸🇬", timezone: "Asia/Singapore",   locale: "en-SG", currency: "SGD", timeFormat: "12h", dateFormat: "DD/MM/YYYY" },
  { country: "MY", name: "Malaysia",          flag: "🇲🇾", timezone: "Asia/Kuala_Lumpur",locale: "en-MY", currency: "MYR", timeFormat: "12h", dateFormat: "DD/MM/YYYY" },
  { country: "PH", name: "Philippines",       flag: "🇵🇭", timezone: "Asia/Manila",      locale: "en-PH", currency: "PHP", timeFormat: "12h", dateFormat: "MM/DD/YYYY" },
  { country: "TH", name: "Thailand",          flag: "🇹🇭", timezone: "Asia/Bangkok",     locale: "th-TH", currency: "THB", timeFormat: "24h", dateFormat: "DD/MM/YYYY" },
  { country: "CN", name: "China",             flag: "🇨🇳", timezone: "Asia/Shanghai",    locale: "zh-CN", currency: "CNY", timeFormat: "24h", dateFormat: "YYYY/MM/DD" },
  { country: "JP", name: "Japan",             flag: "🇯🇵", timezone: "Asia/Tokyo",       locale: "ja-JP", currency: "JPY", timeFormat: "24h", dateFormat: "YYYY/MM/DD" },
  { country: "KR", name: "South Korea",       flag: "🇰🇷", timezone: "Asia/Seoul",       locale: "ko-KR", currency: "KRW", timeFormat: "12h", dateFormat: "YYYY/MM/DD" },
  // ── Oceania ─────────────────────────────────────
  { country: "AU", name: "Australia",         flag: "🇦🇺", timezone: "Australia/Sydney", locale: "en-AU", currency: "AUD", timeFormat: "12h", dateFormat: "DD/MM/YYYY" },
  { country: "NZ", name: "New Zealand",       flag: "🇳🇿", timezone: "Pacific/Auckland", locale: "en-NZ", currency: "NZD", timeFormat: "12h", dateFormat: "DD/MM/YYYY" },
];

// All IANA timezones grouped for the picker
export interface TimezoneOption {
  value:  string;
  label:  string;
  offset: string;   // e.g. "+05:30"
}

export const TIMEZONE_GROUPS: { region: string; zones: TimezoneOption[] }[] = [
  {
    region: "UTC / Global",
    zones: [
      { value: "UTC", label: "UTC — Coordinated Universal Time", offset: "+00:00" },
    ],
  },
  {
    region: "South Asia",
    zones: [
      { value: "Asia/Karachi",   label: "Karachi — Pakistan Standard Time",   offset: "+05:00" },
      { value: "Asia/Kolkata",   label: "Mumbai / Delhi — India Standard Time", offset: "+05:30" },
      { value: "Asia/Dhaka",     label: "Dhaka — Bangladesh Standard Time",    offset: "+06:00" },
      { value: "Asia/Colombo",   label: "Colombo — Sri Lanka Time",            offset: "+05:30" },
      { value: "Asia/Kathmandu", label: "Kathmandu — Nepal Time",              offset: "+05:45" },
    ],
  },
  {
    region: "Middle East & Gulf",
    zones: [
      { value: "Asia/Dubai",    label: "Dubai / Abu Dhabi — Gulf Standard Time",   offset: "+04:00" },
      { value: "Asia/Riyadh",   label: "Riyadh — Arabia Standard Time",            offset: "+03:00" },
      { value: "Asia/Qatar",    label: "Doha — Arabia Standard Time",              offset: "+03:00" },
      { value: "Asia/Kuwait",   label: "Kuwait City — Arabia Standard Time",       offset: "+03:00" },
      { value: "Asia/Bahrain",  label: "Manama — Arabia Standard Time",            offset: "+03:00" },
      { value: "Asia/Muscat",   label: "Muscat — Gulf Standard Time",              offset: "+04:00" },
      { value: "Asia/Baghdad",  label: "Baghdad — Arabia Standard Time",           offset: "+03:00" },
      { value: "Asia/Tehran",   label: "Tehran — Iran Standard Time",              offset: "+03:30" },
      { value: "Europe/Istanbul", label: "Istanbul — Turkey Time",                 offset: "+03:00" },
    ],
  },
  {
    region: "Africa",
    zones: [
      { value: "Africa/Cairo",         label: "Cairo — Eastern European Time",     offset: "+02:00" },
      { value: "Africa/Lagos",         label: "Lagos — West Africa Time",          offset: "+01:00" },
      { value: "Africa/Nairobi",       label: "Nairobi — East Africa Time",        offset: "+03:00" },
      { value: "Africa/Johannesburg",  label: "Johannesburg — South Africa Time",  offset: "+02:00" },
      { value: "Africa/Casablanca",    label: "Casablanca — Western European Time",offset: "+01:00" },
    ],
  },
  {
    region: "Europe",
    zones: [
      { value: "Europe/London",     label: "London — Greenwich Mean Time",         offset: "+00:00" },
      { value: "Europe/Berlin",     label: "Berlin / Paris — Central European Time", offset: "+01:00" },
      { value: "Europe/Paris",      label: "Paris — Central European Time",        offset: "+01:00" },
      { value: "Europe/Amsterdam",  label: "Amsterdam — Central European Time",    offset: "+01:00" },
      { value: "Europe/Rome",       label: "Rome — Central European Time",         offset: "+01:00" },
      { value: "Europe/Madrid",     label: "Madrid — Central European Time",       offset: "+01:00" },
      { value: "Europe/Moscow",     label: "Moscow — Moscow Standard Time",        offset: "+03:00" },
      { value: "Europe/Kiev",       label: "Kyiv — Eastern European Time",         offset: "+02:00" },
    ],
  },
  {
    region: "North America",
    zones: [
      { value: "America/New_York",    label: "New York — Eastern Time",            offset: "-05:00" },
      { value: "America/Chicago",     label: "Chicago — Central Time",             offset: "-06:00" },
      { value: "America/Denver",      label: "Denver — Mountain Time",             offset: "-07:00" },
      { value: "America/Los_Angeles", label: "Los Angeles — Pacific Time",         offset: "-08:00" },
      { value: "America/Phoenix",     label: "Phoenix — Mountain Standard Time",   offset: "-07:00" },
      { value: "America/Toronto",     label: "Toronto — Eastern Time",             offset: "-05:00" },
      { value: "America/Vancouver",   label: "Vancouver — Pacific Time",           offset: "-08:00" },
    ],
  },
  {
    region: "Latin America",
    zones: [
      { value: "America/Sao_Paulo",  label: "São Paulo — Brasília Time",           offset: "-03:00" },
      { value: "America/Argentina/Buenos_Aires", label: "Buenos Aires — ART",      offset: "-03:00" },
      { value: "America/Mexico_City", label: "Mexico City — Central Time",         offset: "-06:00" },
    ],
  },
  {
    region: "East & Southeast Asia",
    zones: [
      { value: "Asia/Singapore",    label: "Singapore — Singapore Standard Time",  offset: "+08:00" },
      { value: "Asia/Kuala_Lumpur", label: "Kuala Lumpur — Malaysia Time",         offset: "+08:00" },
      { value: "Asia/Manila",       label: "Manila — Philippine Time",             offset: "+08:00" },
      { value: "Asia/Bangkok",      label: "Bangkok — Indochina Time",             offset: "+07:00" },
      { value: "Asia/Jakarta",      label: "Jakarta — Western Indonesia Time",     offset: "+07:00" },
      { value: "Asia/Hong_Kong",    label: "Hong Kong — HKT",                      offset: "+08:00" },
      { value: "Asia/Shanghai",     label: "Shanghai / Beijing — China Standard",  offset: "+08:00" },
      { value: "Asia/Tokyo",        label: "Tokyo — Japan Standard Time",          offset: "+09:00" },
      { value: "Asia/Seoul",        label: "Seoul — Korea Standard Time",          offset: "+09:00" },
    ],
  },
  {
    region: "Oceania",
    zones: [
      { value: "Australia/Sydney",  label: "Sydney — Australian Eastern Time",     offset: "+11:00" },
      { value: "Australia/Perth",   label: "Perth — Australian Western Time",      offset: "+08:00" },
      { value: "Pacific/Auckland",  label: "Auckland — New Zealand Time",          offset: "+13:00" },
    ],
  },
];

// ── Core formatting functions ──────────────────────────────────────────────

/**
 * Format a date string or Date for display in the tenant's timezone.
 * Returns "—" for null/undefined.
 */
export function formatTZDate(
  date: string | Date | null | undefined,
  cfg: TenantDateTimeConfig = DEFAULT_DT_CONFIG
): string {
  if (!date) return "—";
  try {
    const d = typeof date === "string" ? new Date(date) : date;
    if (isNaN(d.getTime())) return "—";

    const opts: Intl.DateTimeFormatOptions = {
      timeZone: cfg.timezone,
    };

    if (cfg.dateFormat === "DD/MM/YYYY") {
      opts.day = "2-digit"; opts.month = "2-digit"; opts.year = "numeric";
    } else if (cfg.dateFormat === "MM/DD/YYYY") {
      opts.month = "2-digit"; opts.day = "2-digit"; opts.year = "numeric";
    } else if (cfg.dateFormat === "YYYY/MM/DD") {
      opts.year = "numeric"; opts.month = "2-digit"; opts.day = "2-digit";
    } else {
      // "MMM DD, YYYY"
      opts.month = "short"; opts.day = "numeric"; opts.year = "numeric";
    }

    return new Intl.DateTimeFormat(cfg.locale, opts).format(d);
  } catch {
    return "—";
  }
}

/**
 * Format a time string or Date in the tenant's timezone and time format.
 * Returns "—" for null/undefined.
 */
export function formatTZTime(
  date: string | Date | null | undefined,
  cfg: TenantDateTimeConfig = DEFAULT_DT_CONFIG,
  showSeconds = false
): string {
  if (!date) return "—";
  try {
    const d = typeof date === "string" ? new Date(date) : date;
    if (isNaN(d.getTime())) return "—";

    const opts: Intl.DateTimeFormatOptions = {
      timeZone: cfg.timezone,
      hour:     "2-digit",
      minute:   "2-digit",
      hour12:   cfg.timeFormat === "12h",
    };
    if (showSeconds) opts.second = "2-digit";

    return new Intl.DateTimeFormat(cfg.locale, opts).format(d);
  } catch {
    return "—";
  }
}

/**
 * Format a full date+time in the tenant's timezone.
 */
export function formatTZDateTime(
  date: string | Date | null | undefined,
  cfg: TenantDateTimeConfig = DEFAULT_DT_CONFIG
): string {
  if (!date) return "—";
  try {
    const d = typeof date === "string" ? new Date(date) : date;
    if (isNaN(d.getTime())) return "—";

    const datePart = formatTZDate(d, cfg);
    const timePart = formatTZTime(d, cfg);
    return `${datePart}, ${timePart}`;
  } catch {
    return "—";
  }
}

/**
 * Get the current Date object in a specific timezone, returned as a local Date
 * (useful for "today's date" calculations that respect timezone).
 */
export function nowInTimezone(tz: string): Date {
  const now = new Date();
  // Use Intl to get the current YYYY-MM-DD in the target timezone
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false,
  }).formatToParts(now);

  const get = (type: string) => parseInt(parts.find((p) => p.type === type)?.value ?? "0");
  return new Date(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"), get("second"));
}

/**
 * Get today's date string (YYYY-MM-DD) in the given timezone.
 * Attendance queries use this so "today" matches the company's local date.
 */
export function todayInTimezone(tz: string): string {
  const now = new Date();
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit",
  }).format(now); // en-CA gives YYYY-MM-DD format
  return parts;
}

/**
 * Format a relative "time ago" string, using the tenant timezone for reference.
 */
export function formatRelativeTime(
  date: string | Date | null | undefined,
  cfg: TenantDateTimeConfig = DEFAULT_DT_CONFIG
): string {
  if (!date) return "—";
  try {
    const d    = typeof date === "string" ? new Date(date) : date;
    const now  = new Date();
    const diff = Math.floor((now.getTime() - d.getTime()) / 1_000);

    if (diff < 60)       return "just now";
    if (diff < 3_600)    return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86_400)   return `${Math.floor(diff / 3_600)}h ago`;
    if (diff < 604_800)  return `${Math.floor(diff / 86_400)}d ago`;
    return formatTZDate(d, cfg);
  } catch {
    return "—";
  }
}

/**
 * Format currency with the tenant's locale and currency code.
 */
export function formatTZCurrency(
  amount: number,
  cfg: TenantDateTimeConfig = DEFAULT_DT_CONFIG
): string {
  try {
    return new Intl.NumberFormat(cfg.locale, {
      style:                 "currency",
      currency:              cfg.currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${cfg.currency} ${amount.toLocaleString()}`;
  }
}

/**
 * Get timezone offset label, e.g. "PKT +05:00" for Asia/Karachi.
 */
export function getTimezoneLabel(tz: string): string {
  try {
    const now = new Date();
    const offset = -now.getTimezoneOffset(); // minutes, positive = east
    const tzOffset = getTimezoneOffset(tz);
    const sign = tzOffset >= 0 ? "+" : "-";
    const h = String(Math.floor(Math.abs(tzOffset) / 60)).padStart(2, "0");
    const m = String(Math.abs(tzOffset) % 60).padStart(2, "0");
    const abbr = new Intl.DateTimeFormat("en-US", { timeZone: tz, timeZoneName: "short" })
      .formatToParts(now)
      .find((p) => p.type === "timeZoneName")?.value ?? tz.split("/").pop();
    return `${abbr} ${sign}${h}:${m}`;
  } catch {
    return tz;
  }
}

/**
 * Get the UTC offset in minutes for a given IANA timezone.
 */
export function getTimezoneOffset(tz: string): number {
  try {
    const now  = new Date();
    const utc  = new Date(now.toLocaleString("en-US", { timeZone: "UTC" }));
    const tzDt = new Date(now.toLocaleString("en-US", { timeZone: tz }));
    return (tzDt.getTime() - utc.getTime()) / 60_000;
  } catch {
    return 0;
  }
}
