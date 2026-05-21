import Link from "next/link";
import { HardHat, MapPin, Mail } from "lucide-react";

export function Footer() {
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
              Construction ERP software for contractors — GPS attendance, payroll,
              inventory, procurement, and project management in one platform.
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
                Serving construction companies globally
              </span>
            </div>
          </div>

          {/* Product */}
          <div>
            <h4 className="font-semibold text-white mb-4 text-sm">Product</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a href="#features" className="hover:text-white transition-colors">
                  Features
                </a>
              </li>
              <li>
                <a href="#pricing" className="hover:text-white transition-colors">
                  Pricing
                </a>
              </li>
              <li>
                <a href="#how-it-works" className="hover:text-white transition-colors">
                  How It Works
                </a>
              </li>
              <li>
                <Link href="/register" className="hover:text-white transition-colors">
                  Free Trial
                </Link>
              </li>
            </ul>
          </div>

          {/* Modules */}
          <div>
            <h4 className="font-semibold text-white mb-4 text-sm">Modules</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a href="#features" className="hover:text-white transition-colors">
                  GPS Attendance
                </a>
              </li>
              <li>
                <a href="#features" className="hover:text-white transition-colors">
                  Payroll Management
                </a>
              </li>
              <li>
                <a href="#features" className="hover:text-white transition-colors">
                  Project Tracking
                </a>
              </li>
              <li>
                <a href="#features" className="hover:text-white transition-colors">
                  Inventory Control
                </a>
              </li>
              <li>
                <a href="#features" className="hover:text-white transition-colors">
                  Procurement
                </a>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="font-semibold text-white mb-4 text-sm">Legal</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a href="#" className="hover:text-white transition-colors">
                  Privacy Policy
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white transition-colors">
                  Terms of Service
                </a>
              </li>
              <li>
                <a href="#faq" className="hover:text-white transition-colors">
                  FAQ
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-slate-800 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600">
          <p>© {year} MBC System. All rights reserved.</p>
          <p>
            Construction ERP Software ·{" "}
            <span itemProp="applicationCategory">
              GPS Attendance Tracking · Payroll Management · Project Monitoring
            </span>
          </p>
        </div>
      </div>
    </footer>
  );
}
