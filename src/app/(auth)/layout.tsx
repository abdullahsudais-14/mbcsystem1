import { HardHat } from "lucide-react";

export const dynamic = "force-dynamic";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Brand header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-orange-500 rounded-xl flex items-center justify-center shadow-lg">
              <HardHat className="h-6 w-6 text-white" />
            </div>
            <span className="text-2xl font-bold text-white">BuildCore Pro</span>
          </div>
          <p className="text-slate-400 text-sm">Smart Construction ERP &amp; Field Operations</p>
        </div>

        {children}
      </div>
    </div>
  );
}
