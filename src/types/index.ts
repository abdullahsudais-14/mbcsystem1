export * from "./database";

export interface NavItem {
  title: string;
  href: string;
  icon: string;
  roles?: string[];
  children?: NavItem[];
}

export interface DashboardStats {
  total_employees: number;
  present_today: number;
  absent_today: number;
  active_projects: number;
  pending_payroll: number;
  low_stock_items: number;
  pending_invoices: number;
  monthly_revenue: number;
}

export interface ChartData {
  name: string;
  value: number;
  [key: string]: string | number;
}

export interface TableColumn<T> {
  key: keyof T | string;
  title: string;
  render?: (value: unknown, row: T) => React.ReactNode;
  sortable?: boolean;
  width?: string;
}

export interface PaginationState {
  page: number;
  pageSize: number;
  total: number;
}

export interface FilterState {
  search: string;
  status: string;
  dateFrom: string;
  dateTo: string;
  [key: string]: string;
}

export interface ClockInData {
  employee_id: string;
  site_id?: string;
  latitude: number;
  longitude: number;
  method: "gps" | "qr" | "manual";
}

export interface ClockOutData {
  attendance_id: string;
  latitude: number;
  longitude: number;
  method: "gps" | "qr" | "manual";
}

export interface PayslipData {
  employee: {
    full_name: string;
    employee_code: string;
    designation: string;
    department: string;
    bank_name: string;
    bank_account: string;
  };
  company: {
    name: string;
    address: string;
    phone: string;
  };
  payroll: {
    month: number;
    year: number;
    basic_salary: number;
    present_days: number;
    absent_days: number;
    overtime_hours: number;
    overtime_amount: number;
    total_allowances: number;
    total_deductions: number;
    advance_deduction: number;
    net_salary: number;
  };
}

export type UserRole = "super_admin" | "admin" | "accountant" | "supervisor" | "employee";
export type SubscriptionPlan = "trial" | "starter" | "professional" | "enterprise";
export type SubscriptionStatus = "active" | "cancelled" | "expired" | "past_due";
