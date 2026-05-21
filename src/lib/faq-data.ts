/**
 * FAQ data — shared between the FAQ accordion component (client)
 * and the page-level JSON-LD structured data (server).
 *
 * Kept in its own file so it can be imported by both without
 * crossing the server/client boundary.
 */
export const FAQ_ITEMS = [
  {
    q: "What is MBC System?",
    a: "MBC System is construction ERP software built specifically for construction companies and contractors. It combines GPS attendance tracking, HR management, payroll calculation for daily-wage and monthly workers, multi-site inventory, procurement, project management, finance, and real-time field monitoring into a single cloud-based platform accessible from desktop and mobile.",
  },
  {
    q: "How does GPS attendance work for construction sites?",
    a: "Each construction site gets a GPS geofence boundary you draw on a map. When workers clock in via the mobile app, the system records their GPS coordinates and verifies they are physically within the site boundary. Supervisors see live attendance on the dashboard. Sites with poor GPS signal can use QR code clock-in as an alternative.",
  },
  {
    q: "Does MBC System support daily wage workers?",
    a: "Yes — this is a core feature. MBC System calculates wages based on actual attendance records. You set a daily rate per worker; the system multiplies it by confirmed working days, adds overtime, deducts advances, and generates a digital payslip. Monthly salaried employees are handled the same way with pro-rata deductions for absent days.",
  },
  {
    q: "Can I manage multiple construction sites from one account?",
    a: "Yes. MBC System is built for multi-site operations. Each site has its own GPS boundary, supervisor access, inventory allocation, and attendance records. You can view cross-site reports and switch between sites from a single dashboard. The Starter plan supports 3 sites; Professional supports 10; Enterprise is unlimited.",
  },
  {
    q: "Does the app work offline without an internet connection?",
    a: "Yes. The MBC System mobile app is a Progressive Web App (PWA) that functions offline. Field workers can clock in, submit work reports, and view their schedules without internet access. All data queues locally and syncs automatically to the server once connectivity is restored — making it reliable even on remote construction sites.",
  },
  {
    q: "What does the 14-day free trial include?",
    a: "The free trial gives you full platform access — GPS attendance, employee management, payroll, projects, and the mobile app — for 14 days with no credit card required. You can add up to 5 employees and 1 site. At the end of the trial, your account moves to a limited free tier unless you upgrade to a paid plan.",
  },
  {
    q: "How long does it take to set up MBC System?",
    a: "Most companies are fully operational within one business day. Setup involves: registering your company (2 minutes), drawing GPS site boundaries (10 minutes per site), uploading your employee list via CSV or adding manually, and configuring payroll rules. Step-by-step onboarding guidance is included with every plan.",
  },
  {
    q: "What modules are included in MBC System?",
    a: "MBC System includes: GPS Attendance & Geofencing, HR & Employee Management, Payroll (daily wages and monthly salaries), Inventory Control across multiple warehouses, Procurement & Purchase Orders, Project Management with BOQ and real-time progress tracking, Finance & Client Invoicing, Field Monitor for live site visibility, and Advanced Reports & Analytics.",
  },
] as const;

export type FaqItem = (typeof FAQ_ITEMS)[number];
