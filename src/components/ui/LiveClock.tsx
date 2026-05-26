"use client";

/**
 * LiveClock
 *
 * A real-time ticking clock that renders the current time in the tenant's
 * configured timezone and locale. Updates every second.
 *
 * Usage:
 *   <LiveClock />                          — shows time only (HH:MM)
 *   <LiveClock showSeconds />              — HH:MM:SS
 *   <LiveClock showDate />                 — date + time
 *   <LiveClock showTimezone />             — appends "PKT +05:00"
 *   <LiveClock className="text-sm" />     — custom styling
 */

import { useEffect, useState, memo } from "react";
import { useTenantSettings } from "@/hooks/useTenantSettings";
import { formatTZTime, formatTZDate } from "@/lib/datetime";
import { cn } from "@/lib/utils";

interface LiveClockProps {
  showSeconds?:  boolean;
  showDate?:     boolean;
  showTimezone?: boolean;
  className?:    string;
  dateClassName?: string;
  timeClassName?: string;
  tzClassName?:   string;
  /** Override – if omitted, reads from TenantSettingsContext */
  timezone?: string;
}

export const LiveClock = memo(function LiveClock({
  showSeconds  = false,
  showDate     = false,
  showTimezone = false,
  className,
  dateClassName,
  timeClassName,
  tzClassName,
  timezone,
}: LiveClockProps) {
  const { config, tzLabel } = useTenantSettings();
  const effectiveCfg = timezone ? { ...config, timezone } : config;

  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    // Align to the next second boundary for a crisp start
    const msToNextSecond = 1000 - (Date.now() % 1000);
    const init = setTimeout(() => {
      setNow(new Date());
      const id = setInterval(() => setNow(new Date()), 1000);
      // store the interval id in the outer variable via closure
      return () => clearInterval(id);
    }, msToNextSecond);

    return () => clearTimeout(init);
  }, []);

  // Re-create interval when config changes (timezone switch)
  const timeStr = formatTZTime(now, effectiveCfg, showSeconds);
  const dateStr = showDate ? formatTZDate(now, effectiveCfg) : null;
  const tzStr   = showTimezone ? (timezone ? `UTC${new Intl.DateTimeFormat("en", { timeZone: timezone, timeZoneName: "short" }).formatToParts(now).find(p => p.type === "timeZoneName")?.value ?? ""}` : tzLabel) : null;

  return (
    <span className={cn("tabular-nums select-none", className)}>
      {dateStr && (
        <span className={cn("mr-1.5 opacity-70", dateClassName)}>
          {dateStr}
        </span>
      )}
      <span className={timeClassName}>{timeStr}</span>
      {tzStr && (
        <span className={cn("ml-1.5 text-[0.75em] opacity-60", tzClassName)}>
          {tzStr}
        </span>
      )}
    </span>
  );
});
