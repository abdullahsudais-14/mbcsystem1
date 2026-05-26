"use client";

import Link from "next/link";
import { HardHat, Menu, X, Users, LayoutDashboard } from "lucide-react";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { LanguageSwitcher } from "@/components/ui/LanguageSwitcher";
import { useLanguage } from "@/hooks/useLanguage";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "#how-it-works", labelKey: "nav.howItWorks" },
  { href: "#features",     labelKey: "nav.features"   },
  { href: "#pricing",      labelKey: "nav.pricing"    },
  { href: "#faq",          labelKey: "nav.faq"        },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { t } = useLanguage();

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, []);

  return (
    <nav
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
        scrolled
          ? "bg-white/95 backdrop-blur-md border-b border-slate-100 shadow-sm"
          : "bg-transparent"
      )}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Brand */}
          <Link href="/" className="flex items-center gap-2.5 flex-shrink-0 group">
            <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center shadow-sm group-hover:shadow-orange-200 transition-shadow">
              <HardHat className="h-4.5 w-4.5 text-white" />
            </div>
            <span className="font-bold text-slate-900 text-[15px] tracking-tight">MBC System</span>
          </Link>

          {/* Desktop nav links — centered */}
          <div className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map(({ href, labelKey }) => (
              <a
                key={href}
                href={href}
                className="text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 px-3.5 py-2 rounded-lg transition-all"
              >
                {t(labelKey)}
              </a>
            ))}
          </div>

          {/* Desktop right actions */}
          <div className="hidden md:flex items-center gap-2">
            <LanguageSwitcher variant="compact" />

            <Button
              variant="ghost"
              size="sm"
              asChild
              className="gap-1.5 text-slate-600 hover:text-slate-900 text-[13px]"
            >
              <Link href="/login/employee">
                <Users className="h-3.5 w-3.5" />
                {t("nav.employee")}
              </Link>
            </Button>

            <Button
              variant="ghost"
              size="sm"
              asChild
              className="gap-1.5 text-slate-600 hover:text-slate-900 text-[13px]"
            >
              <Link href="/login/admin">
                <LayoutDashboard className="h-3.5 w-3.5" />
                {t("nav.admin")}
              </Link>
            </Button>

            <Button
              size="sm"
              asChild
              className="shadow-sm shadow-orange-200/60 text-[13px] px-4"
            >
              <Link href="/register">{t("nav.getStarted")}</Link>
            </Button>
          </div>

          {/* Mobile: language + hamburger */}
          <div className="md:hidden flex items-center gap-2">
            <LanguageSwitcher variant="compact" />
            <button
              className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors"
              onClick={() => setOpen(!open)}
              aria-label={open ? "Close menu" : "Open menu"}
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {open && (
          <div className="md:hidden pb-4 pt-2 space-y-0.5 border-t border-slate-100 mt-1 bg-white rounded-b-2xl shadow-lg">
            {NAV_LINKS.map(({ href, labelKey }) => (
              <a
                key={href}
                href={href}
                onClick={() => setOpen(false)}
                className="block px-4 py-2.5 text-sm text-slate-600 hover:text-slate-900 rounded-xl hover:bg-slate-50 font-medium mx-1 transition-colors"
              >
                {t(labelKey)}
              </a>
            ))}

            <div className="pt-3 space-y-2 border-t border-slate-100 mt-2 px-1">
              <Link
                href="/login/employee"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-orange-50 border border-orange-100 text-orange-700 text-sm font-medium"
              >
                <Users className="h-4 w-4" />
                {t("nav.employeePortal")}
              </Link>
              <Link
                href="/login/admin"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-100 text-slate-700 text-sm font-medium"
              >
                <LayoutDashboard className="h-4 w-4" />
                {t("nav.adminManagerLogin")}
              </Link>
              <Button asChild className="w-full mt-1">
                <Link href="/register" onClick={() => setOpen(false)}>
                  {t("nav.startFree")} — {t("nav.noCardNeeded")}
                </Link>
              </Button>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
