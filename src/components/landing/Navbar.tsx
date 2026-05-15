"use client";

import Link from "next/link";
import { HardHat, Menu, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center">
              <HardHat className="h-5 w-5 text-white" />
            </div>
            <span className="font-bold text-slate-900">BuildCore Pro</span>
          </Link>

          <div className="hidden md:flex items-center gap-6 text-sm">
            <a href="#features" className="text-slate-600 hover:text-slate-900">Features</a>
            <a href="#pricing" className="text-slate-600 hover:text-slate-900">Pricing</a>
            <a href="#testimonials" className="text-slate-600 hover:text-slate-900">Reviews</a>
          </div>

          <div className="hidden md:flex items-center gap-3">
            <Button variant="ghost" asChild><Link href="/login">Sign In</Link></Button>
            <Button asChild><Link href="/register">Start Free Trial</Link></Button>
          </div>

          <button className="md:hidden" onClick={() => setOpen(!open)}>
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {open && (
          <div className="md:hidden pb-4 space-y-2">
            <a href="#features" className="block py-2 text-slate-600">Features</a>
            <a href="#pricing" className="block py-2 text-slate-600">Pricing</a>
            <Link href="/login" className="block py-2 text-slate-600">Sign In</Link>
            <Button asChild className="w-full mt-2"><Link href="/register">Start Free Trial</Link></Button>
          </div>
        )}
      </div>
    </nav>
  );
}
