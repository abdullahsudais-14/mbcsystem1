import {
  Clock,
  DollarSign,
  Package,
  ShoppingCart,
  FileText,
  FolderOpen,
  Users,
  BarChart3,
  MapPin,
  Smartphone,
  Warehouse,
  MonitorSmartphone,
} from "lucide-react";

/* ─────────────────────────────────────────────────────────────────────
   Features are organised into 3 focused groups so visitors scan by
   relevance (operations manager vs. accountant vs. field supervisor).
   Each card has a distinct icon + a unique accent so nothing repeats.
───────────────────────────────────────────────────────────────────── */

const GROUPS = [
  {
    label: "Workforce & Field",
    color: "text-orange-600 bg-orange-50 border-orange-100",
    dotColor: "bg-orange-500",
    features: [
      {
        icon: Clock,
        title: "GPS Attendance & Geofencing",
        desc: "Workers clock in/out via mobile GPS, QR code, or selfie. Each site gets its own geofence boundary. Supervisors see live attendance — no more buddy punching or paper registers.",
        badge: "Most Used",
      },
      {
        icon: Users,
        title: "HR & Employee Management",
        desc: "Complete digital profiles: CNIC, bank details, emergency contacts, role, and salary history. Assign workers to sites and track transfers. Bulk import via CSV.",
        badge: null,
      },
      {
        icon: MapPin,
        title: "Multi-Site Management",
        desc: "Run dozens of construction sites from one dashboard. Each site has its own GPS boundary, supervisor access, inventory, and attendance records — fully separated or rolled up.",
        badge: null,
      },
      {
        icon: MonitorSmartphone,
        title: "Field Monitor",
        desc: "Real-time map view of all active sites, who is clocked in, and live GPS location of field workers. Ideal for project managers overseeing multiple concurrent builds.",
        badge: null,
      },
    ],
  },
  {
    label: "Finance & Payroll",
    color: "text-emerald-600 bg-emerald-50 border-emerald-100",
    dotColor: "bg-emerald-500",
    features: [
      {
        icon: DollarSign,
        title: "Payroll for Daily & Monthly Workers",
        desc: "Auto-calculates wages from attendance — daily rate, monthly salary, overtime, and deductions. Salary advances tracked and recovered automatically. Digital payslip generation with one click.",
        badge: "Saves 20% on disputes",
      },
      {
        icon: FileText,
        title: "Finance & Invoicing",
        desc: "Create client invoices, track payment status, manage project expenses, and get real-time cash-flow reports. Connects directly to your project and payroll data.",
        badge: null,
      },
      {
        icon: BarChart3,
        title: "Reports & Analytics",
        desc: "Pre-built reports for payroll, attendance, inventory, procurement, and project budgets — all exportable to PDF/Excel. Advanced analytics available on Professional+.",
        badge: null,
      },
    ],
  },
  {
    label: "Operations & Projects",
    color: "text-violet-600 bg-violet-50 border-violet-100",
    dotColor: "bg-violet-500",
    features: [
      {
        icon: FolderOpen,
        title: "Project Management & BOQ",
        desc: "Track projects from contract to handover. Bill-of-quantities management, milestone tracking, daily progress reports, and budget vs. actual cost — updated in real time as workers log work at clock-out.",
        badge: null,
      },
      {
        icon: Package,
        title: "Inventory Control",
        desc: "Track raw materials, equipment, and tools across multiple warehouses and sites. Automatic low-stock alerts, stock movement history, and direct link to purchase orders.",
        badge: null,
      },
      {
        icon: ShoppingCart,
        title: "Procurement & Purchase Orders",
        desc: "Raise POs, track vendor deliveries, and manage multi-level approval workflows. Every purchase ties to a site and project cost centre — no surprise budget overruns.",
        badge: null,
      },
      {
        icon: Warehouse,
        title: "Warehouse Management",
        desc: "Manage dedicated warehouses with stock-in/out tracking, transfer between sites, and per-warehouse reporting. Available on Professional and Enterprise plans.",
        badge: null,
      },
      {
        icon: Smartphone,
        title: "Mobile PWA — Works Offline",
        desc: "The mobile app installs like a native app on any smartphone. Workers can clock in, submit work reports, and check their salary — even without internet. Data syncs when connectivity returns.",
        badge: "Field-ready",
      },
    ],
  },
] as const;

export function Features() {
  return (
    <section
      id="features"
      className="py-24 px-4 sm:px-6 lg:px-8 bg-white"
      aria-labelledby="features-heading"
    >
      <div className="max-w-7xl mx-auto">
        {/* Heading */}
        <div className="text-center mb-16">
          <p className="text-sm font-semibold text-orange-600 uppercase tracking-widest mb-3">
            Full Feature Set
          </p>
          <h2
            id="features-heading"
            className="text-3xl md:text-4xl font-bold text-slate-900 mb-4"
          >
            Everything a Construction Business Needs
          </h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            One platform replaces a dozen disconnected tools —
            purpose-built for how construction businesses actually operate.
          </p>
        </div>

        {/* Feature groups */}
        <div className="space-y-16">
          {GROUPS.map((group) => (
            <div key={group.label}>
              {/* Group label */}
              <div className="flex items-center gap-3 mb-6">
                <span className={`w-2.5 h-2.5 rounded-full ${group.dotColor}`} />
                <h3 className="text-sm font-bold text-slate-500 uppercase tracking-widest">
                  {group.label}
                </h3>
                <div className="flex-1 h-px bg-slate-100" />
              </div>

              {/* Cards */}
              <div
                className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-${
                  group.features.length === 3 ? "3" : "4"
                } gap-5`}
              >
                {group.features.map(({ icon: Icon, title, desc, badge }) => (
                  <article
                    key={title}
                    className="bg-white border border-slate-100 rounded-2xl p-6 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 group relative"
                  >
                    {badge && (
                      <span className="absolute top-4 right-4 text-[10px] font-bold bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full">
                        {badge}
                      </span>
                    )}
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 border ${group.color}`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="font-semibold text-slate-900 mb-2 text-[15px] leading-snug">
                      {title}
                    </h3>
                    <p className="text-sm text-slate-500 leading-relaxed">{desc}</p>
                  </article>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
