"use client";

import Link from "next/link";
import { HardHat, Menu, X, HardHat as HardHatIcon, Users, LayoutDashboard } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand */}
          <Link href="/" className="flex items-center gap-2 flex-shrink-0">
            <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center">
              <HardHat className="h-5 w-5 text-white" />
            </div>
            <span className="font-bold text-slate-900">BuildCore Pro</span>
          </Link>

          {/* Desktop nav links */}
          <div className="hidden md:flex items-center gap-6 text-sm">
            <a href="#features" className="text-slate-600 hover:text-slate-900 transition-colors">Features</a>
            <a href="#pricing" className="text-slate-600 hover:text-slate-900 transition-colors">Pricing</a>
            <a href="#testimonials" className="text-slate-600 hover:text-slate-900 transition-colors">Reviews</a>
          </div>

          {/* Desktop CTA buttons */}
          <div className="hidden md:flex items-center gap-2">
            {/* Employee portal — field workers go here */}
            <Button variant="outline" size="sm" asChild className="gap-1.5 border-orange-200 text-orange-600 hover:bg-orange-50 hover:border-orange-300">
              <Link href="/login/employee">
                <Users className="h-3.5 w-3.5" />
                Employee Portal
              </Link>
            </Button>
            {/* Admin / Manager login */}
            <Button variant="ghost" size="sm" asChild className="gap-1.5">
              <Link href="/login/admin">
                <LayoutDashboard className="h-3.5 w-3.5" />
                Admin Login
              </Link>
            </Button>
            <Button size="sm" asChild>
              <Link href="/register">Start Free Trial</Link>
            </Button>
          </div>

          {/* Mobile hamburger */}
          <button className="md:hidden p-1" onClick={() => setOpen(!open)}>
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile menu */}
        {open && (
          <div className="md:hidden pb-4 pt-2 space-y-1 border-t border-slate-100 mt-1">
            <a href="#features" className="block px-2 py-2 text-sm text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-50">Features</a>
            <a href="#pricing" className="block px-2 py-2 text-sm text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-50">Pricing</a>
            <a href="#testimonials" className="block px-2 py-2 text-sm text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-50">Reviews</a>

            <div className="pt-2 space-y-2 border-t border-slate-100">
              <Link
                href="/login/employee"
                className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-orange-50 border border-orange-200 text-orange-700 text-sm font-medium"
                onClick={() => setOpen(false)}
              >
                <Users className="h-4 w-4" />
                Employee Portal Login
              </Link>
              <Link
                href="/login/admin"
                className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 text-sm font-medium"
                onClick={() => setOpen(false)}
              >
                <LayoutDashboard className="h-4 w-4" />
                Admin / Manager Login
              </Link>
              <Button asChild className="w-full mt-1">
                <Link href="/register" onClick={() => setOpen(false)}>Start Free Trial</Link>
              </Button>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
