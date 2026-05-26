"use client";

import Link from "next/link";
import { HardHat, Menu, X, Users, LayoutDashboard } from "lucide-react";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { LanguageSwitcher } from "@/components/ui/LanguageSwitcher";
import { useLanguage } from "@/hooks/useLanguage";
import { cn } from "@/lib/utils";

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
        "fixed top-0 left-0 right-0 z-50 transition-all duration-200",
        scrolled
          ? "bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm"
          : "bg-transparent"
      )}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand */}
          <Link href="/" className="flex items-center gap-2 flex-shrink-0">
            <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center shadow-sm">
              <HardHat className="h-5 w-5 text-white" />
            </div>
            <span className="font-bold text-slate-900 text-[15px]">MBC System</span>
          </Link>

          {/* Desktop nav links */}
          <div className="hidden md:flex items-center gap-7 text-sm">
            <a href="#how-it-works" className="text-slate-600 hover:text-slate-900 transition-colors font-medium">
              {t("nav.howItWorks")}
            </a>
            <a href="#features" className="text-slate-600 hover:text-slate-900 transition-colors font-medium">
              {t("nav.features")}
            </a>
            <a href="#pricing" className="text-slate-600 hover:text-slate-900 transition-colors font-medium">
              {t("nav.pricing")}
            </a>
            <a href="#faq" className="text-slate-600 hover:text-slate-900 transition-colors font-medium">
              {t("nav.faq")}
            </a>
          </div>

          {/* Desktop CTA + language switcher */}
          <div className="hidden md:flex items-center gap-2">
            {/* Language switcher */}
            <LanguageSwitcher variant="compact" />

            <Button
              variant="ghost"
              size="sm"
              asChild
              className="gap-1.5 text-slate-600 hover:text-slate-900"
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
              className="gap-1.5 text-slate-600 hover:text-slate-900"
            >
              <Link href="/login/admin">
                <LayoutDashboard className="h-3.5 w-3.5" />
                {t("nav.admin")}
              </Link>
            </Button>
            <Button size="sm" asChild className="shadow-sm">
              <Link href="/register">{t("nav.startFree")}</Link>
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
          <div className="md:hidden pb-4 pt-2 space-y-1 border-t border-slate-100 mt-1 bg-white">
            <a
              href="#how-it-works"
              onClick={() => setOpen(false)}
              className="block px-3 py-2.5 text-sm text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-50 font-medium"
            >
              {t("nav.howItWorks")}
            </a>
            <a
              href="#features"
              onClick={() => setOpen(false)}
              className="block px-3 py-2.5 text-sm text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-50 font-medium"
            >
              {t("nav.features")}
            </a>
            <a
              href="#pricing"
              onClick={() => setOpen(false)}
              className="block px-3 py-2.5 text-sm text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-50 font-medium"
            >
              {t("nav.pricing")}
            </a>
            <a
              href="#faq"
              onClick={() => setOpen(false)}
              className="block px-3 py-2.5 text-sm text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-50 font-medium"
            >
              {t("nav.faq")}
            </a>

            <div className="pt-3 space-y-2 border-t border-slate-100 mt-2">
              <Link
                href="/login/employee"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-orange-50 border border-orange-200 text-orange-700 text-sm font-medium"
              >
                <Users className="h-4 w-4" />
                {t("nav.employeePortal")}
              </Link>
              <Link
                href="/login/admin"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 text-sm font-medium"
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
