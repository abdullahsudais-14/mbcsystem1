import { Users, Clock, DollarSign, Package, ShoppingCart, FileText, FolderOpen, BarChart3, MapPin, Smartphone } from "lucide-react";

const features = [
  { icon: Clock, title: "GPS Attendance", desc: "Clock in/out with GPS, QR codes, and geofencing. Real-time tracking for field teams.", color: "text-blue-500 bg-blue-50" },
  { icon: DollarSign, title: "Payroll Management", desc: "Calculate salaries, manage advances, generate payslips, and track payments automatically.", color: "text-green-500 bg-green-50" },
  { icon: Package, title: "Inventory Control", desc: "Track materials in multiple warehouses. Automatic low-stock alerts and stock movement history.", color: "text-orange-500 bg-orange-50" },
  { icon: ShoppingCart, title: "Procurement", desc: "Manage vendors, purchase orders, and deliveries with multi-level approval workflows.", color: "text-purple-500 bg-purple-50" },
  { icon: FileText, title: "Finance & Billing", desc: "Create invoices, track payments, manage cash flow, and get complete financial reports.", color: "text-red-500 bg-red-50" },
  { icon: FolderOpen, title: "Project Management", desc: "BOQ management, milestones, daily progress reports, and budget vs actual tracking.", color: "text-yellow-500 bg-yellow-50" },
  { icon: Users, title: "HR & Employees", desc: "Complete employee profiles, roles, CNIC, bank details, and emergency contacts.", color: "text-blue-500 bg-blue-50" },
  { icon: BarChart3, title: "Reports & Analytics", desc: "Comprehensive dashboards and reports for every module with charts and exports.", color: "text-green-500 bg-green-50" },
  { icon: MapPin, title: "Multi-Site Support", desc: "Manage multiple construction sites with separate GPS boundaries and managers.", color: "text-orange-500 bg-orange-50" },
  { icon: Smartphone, title: "Mobile PWA", desc: "Works offline, installable on mobile phones — perfect for field workers.", color: "text-purple-500 bg-purple-50" },
];

export function Features() {
  return (
    <section id="features" className="py-20 px-4 bg-slate-50">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
            Everything Your Construction Business Needs
          </h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            One platform replacing multiple spreadsheets and disconnected tools.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {features.map(({ icon: Icon, title, desc, color }) => (
            <div key={title} className="bg-white p-5 rounded-xl border border-slate-200 hover:shadow-md transition-shadow">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${color}`}>
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="font-semibold text-slate-900 mb-1">{title}</h3>
              <p className="text-sm text-slate-500">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
