"use client";

import Link from "next/link";
import { HardHat, MapPin, Mail } from "lucide-react";
import { useLanguage } from "@/hooks/useLanguage";

export function Footer() {
  const { t } = useLanguage();
  const year = new Date().getFullYear();

  return (
    <footer
      className="bg-slate-950 text-slate-400 py-14 px-4 sm:px-6 lg:px-8"
      itemScope
      itemType="https://schema.org/Organization"
    >
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-10 mb-12">
          {/* Brand column */}
          <div className="col-span-2">
            <Link href="/" className="flex items-center gap-2 mb-4" itemProp="url">
              <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center shadow-sm">
                <HardHat className="h-5 w-5 text-white" />
              </div>
              <span className="font-bold text-white text-[15px]" itemProp="name">
                MBC System
              </span>
            </Link>
            <p
              className="text-sm leading-relaxed max-w-xs mb-5"
              itemProp="description"
            >
              {t("landing.footer.description")}
            </p>
            <div className="flex flex-col gap-2 text-sm">
              <a
                href="mailto:support@mbcsystem.com"
                className="flex items-center gap-2 hover:text-white transition-colors"
                itemProp="email"
              >
                <Mail className="h-3.5 w-3.5 flex-shrink-0" />
                support@mbcsystem.com
              </a>
              <span className="flex items-center gap-2 text-slate-500 text-xs" itemProp="areaServed">
                <MapPin className="h-3.5 w-3.5 flex-shrink-0" />
                {t("landing.footer.serving")}
              </span>
            </div>
          </div>

          {/* Product */}
          <div>
            <h4 className="font-semibold text-white mb-4 text-sm">{t("landing.footer.productTitle")}</h4>
            <ul className="space-y-2.5 text-sm">
              <li><a href="#features" className="hover:text-white transition-colors">{t("landing.footer.features")}</a></li>
              <li><a href="#pricing" className="hover:text-white transition-colors">{t("landing.footer.pricing")}</a></li>
              <li><a href="#how-it-works" className="hover:text-white transition-colors">{t("landing.footer.howItWorks")}</a></li>
              <li><Link href="/register" className="hover:text-white transition-colors">{t("landing.footer.freeTrial")}</Link></li>
            </ul>
          </div>

          {/* Modules */}
          <div>
            <h4 className="font-semibold text-white mb-4 text-sm">{t("landing.footer.modulesTitle")}</h4>
            <ul className="space-y-2.5 text-sm">
              <li><a href="#features" className="hover:text-white transition-colors">{t("landing.footer.gpsAttendance")}</a></li>
              <li><a href="#features" className="hover:text-white transition-colors">{t("landing.footer.payrollMgmt")}</a></li>
              <li><a href="#features" className="hover:text-white transition-colors">{t("landing.footer.projectTracking")}</a></li>
              <li><a href="#features" className="hover:text-white transition-colors">{t("landing.footer.inventoryControl")}</a></li>
              <li><a href="#features" className="hover:text-white transition-colors">{t("landing.footer.procurement")}</a></li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="font-semibold text-white mb-4 text-sm">{t("landing.footer.legalTitle")}</h4>
            <ul className="space-y-2.5 text-sm">
              <li><a href="#" className="hover:text-white transition-colors">{t("landing.footer.privacy")}</a></li>
              <li><a href="#" className="hover:text-white transition-colors">{t("landing.footer.terms")}</a></li>
              <li><a href="#faq" className="hover:text-white transition-colors">{t("landing.footer.faq")}</a></li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-slate-800 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600">
          <p>© {year} MBC System. {t("landing.footer.rights")}</p>
          <p>
            <span itemProp="applicationCategory">
              {t("landing.footer.seoText")}
            </span>
          </p>
        </div>
      </div>
    </footer>
  );
}
