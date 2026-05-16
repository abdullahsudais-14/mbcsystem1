"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

const COUNTRIES = [
  { code: "PK", dial: "+92", flag: "🇵🇰", name: "Pakistan" },
  { code: "US", dial: "+1", flag: "🇺🇸", name: "United States" },
  { code: "GB", dial: "+44", flag: "🇬🇧", name: "United Kingdom" },
  { code: "AE", dial: "+971", flag: "🇦🇪", name: "UAE" },
  { code: "SA", dial: "+966", flag: "🇸🇦", name: "Saudi Arabia" },
  { code: "QA", dial: "+974", flag: "🇶🇦", name: "Qatar" },
  { code: "KW", dial: "+965", flag: "🇰🇼", name: "Kuwait" },
  { code: "BH", dial: "+973", flag: "🇧🇭", name: "Bahrain" },
  { code: "OM", dial: "+968", flag: "🇴🇲", name: "Oman" },
  { code: "IN", dial: "+91", flag: "🇮🇳", name: "India" },
  { code: "BD", dial: "+880", flag: "🇧🇩", name: "Bangladesh" },
  { code: "AF", dial: "+93", flag: "🇦🇫", name: "Afghanistan" },
  { code: "EG", dial: "+20", flag: "🇪🇬", name: "Egypt" },
  { code: "TR", dial: "+90", flag: "🇹🇷", name: "Turkey" },
  { code: "MY", dial: "+60", flag: "🇲🇾", name: "Malaysia" },
  { code: "CA", dial: "+1", flag: "🇨🇦", name: "Canada" },
  { code: "AU", dial: "+61", flag: "🇦🇺", name: "Australia" },
  { code: "DE", dial: "+49", flag: "🇩🇪", name: "Germany" },
  { code: "FR", dial: "+33", flag: "🇫🇷", name: "France" },
  { code: "CN", dial: "+86", flag: "🇨🇳", name: "China" },
] as const;

type CountryCode = (typeof COUNTRIES)[number]["code"];

function parsePhoneValue(val?: string): { countryCode: CountryCode; number: string } {
  if (!val) return { countryCode: "PK", number: "" };
  // Sort longest dial code first to avoid "+1" matching "+91"
  const sorted = [...COUNTRIES].sort((a, b) => b.dial.length - a.dial.length);
  for (const c of sorted) {
    if (val.startsWith(c.dial)) {
      return { countryCode: c.code as CountryCode, number: val.slice(c.dial.length) };
    }
  }
  return { countryCode: "PK", number: val };
}

interface PhoneInputProps {
  value?: string;
  onChange?: (value: string) => void;
  className?: string;
  disabled?: boolean;
}

export function PhoneInput({ value, onChange, className, disabled }: PhoneInputProps) {
  const parsed = parsePhoneValue(value);
  const [countryCode, setCountryCode] = useState<CountryCode>(parsed.countryCode);
  const [number, setNumber] = useState(parsed.number);

  const country = COUNTRIES.find((c) => c.code === countryCode) ?? COUNTRIES[0];

  const emit = (dial: string, num: string) => {
    onChange?.(num ? dial + num : "");
  };

  const handleCountryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newCode = e.target.value as CountryCode;
    const newCountry = COUNTRIES.find((c) => c.code === newCode) ?? COUNTRIES[0];
    setCountryCode(newCode);
    emit(newCountry.dial, number);
  };

  const handleNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const num = e.target.value.replace(/[^\d\s\-()+]/g, "");
    setNumber(num);
    emit(country.dial, num);
  };

  return (
    <div
      className={cn(
        "flex h-9 w-full rounded-md border border-slate-200 bg-transparent text-sm shadow-sm transition-colors focus-within:ring-1 focus-within:ring-orange-500",
        disabled && "opacity-50 cursor-not-allowed",
        className
      )}
    >
      {/* Country code selector */}
      <div className="relative flex items-center shrink-0 border-r border-slate-200 bg-slate-50 rounded-l-md">
        {/* Visible label — shows flag + dial code */}
        <span className="flex items-center gap-1 pl-2.5 pr-6 pointer-events-none select-none text-slate-700 whitespace-nowrap">
          <span>{country.flag}</span>
          <span>{country.dial}</span>
        </span>
        <ChevronDown className="absolute right-1.5 h-3 w-3 text-slate-400 pointer-events-none" />
        {/* Invisible select sits on top — handles interaction */}
        <select
          value={countryCode}
          onChange={handleCountryChange}
          disabled={disabled}
          aria-label="Country code"
          className="absolute inset-0 w-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
        >
          {COUNTRIES.map((c) => (
            <option key={c.code} value={c.code}>
              {c.flag} {c.dial} — {c.name}
            </option>
          ))}
        </select>
      </div>

      {/* Phone number input */}
      <input
        type="tel"
        value={number}
        onChange={handleNumberChange}
        disabled={disabled}
        placeholder="300 1234567"
        className="flex-1 min-w-0 bg-transparent px-3 focus:outline-none placeholder:text-slate-400 disabled:cursor-not-allowed rounded-r-md"
      />
    </div>
  );
}
