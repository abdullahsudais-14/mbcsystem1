export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      tenants: {
        Row: Tenant;
        Insert: Omit<Tenant, "id" | "created_at" | "updated_at"> & { id?: string; created_at?: string; updated_at?: string };
        Update: Partial<Omit<Tenant, "id">>;
        Relationships: [];
      };
      profiles: {
        Row: Profile;
        Insert: Omit<Profile, "created_at" | "updated_at"> & { created_at?: string; updated_at?: string };
        Update: Partial<Omit<Profile, "id">>;
        Relationships: [];
      };
      employees: {
        Row: Employee;
        Insert: Omit<Employee, "id" | "created_at" | "updated_at"> & { id?: string; created_at?: string; updated_at?: string };
        Update: Partial<Omit<Employee, "id">>;
        Relationships: [];
      };
      attendance: {
        Row: Attendance;
        Insert: Omit<Attendance, "id" | "created_at" | "updated_at"> & { id?: string; created_at?: string; updated_at?: string };
        Update: Partial<Omit<Attendance, "id">>;
        Relationships: [];
      };
      payroll: {
        Row: Payroll;
        Insert: Omit<Payroll, "id" | "created_at" | "updated_at"> & { id?: string; created_at?: string; updated_at?: string };
        Update: Partial<Omit<Payroll, "id">>;
        Relationships: [];
      };
      materials: {
        Row: Material;
        Insert: Omit<Material, "id" | "created_at" | "updated_at"> & { id?: string; created_at?: string; updated_at?: string };
        Update: Partial<Omit<Material, "id">>;
        Relationships: [];
      };
      vendors: {
        Row: Vendor;
        Insert: Omit<Vendor, "id" | "created_at" | "updated_at"> & { id?: string; created_at?: string; updated_at?: string };
        Update: Partial<Omit<Vendor, "id">>;
        Relationships: [];
      };
      purchase_orders: {
        Row: PurchaseOrder;
        Insert: Omit<PurchaseOrder, "id" | "created_at" | "updated_at"> & { id?: string; created_at?: string; updated_at?: string };
        Update: Partial<Omit<PurchaseOrder, "id">>;
        Relationships: [];
      };
      invoices: {
        Row: Invoice;
        Insert: Omit<Invoice, "id" | "created_at" | "updated_at"> & { id?: string; created_at?: string; updated_at?: string };
        Update: Partial<Omit<Invoice, "id">>;
        Relationships: [];
      };
      projects: {
        Row: Project;
        Insert: Omit<Project, "id" | "created_at" | "updated_at"> & { id?: string; created_at?: string; updated_at?: string };
        Update: Partial<Omit<Project, "id">>;
        Relationships: [];
      };
      sites: {
        Row: Site;
        Insert: Omit<Site, "id" | "created_at" | "updated_at"> & { id?: string; created_at?: string; updated_at?: string };
        Update: Partial<Omit<Site, "id">>;
        Relationships: [];
      };
      warehouses: {
        Row: Warehouse;
        Insert: Omit<Warehouse, "id" | "created_at"> & { id?: string; created_at?: string };
        Update: Partial<Omit<Warehouse, "id">>;
        Relationships: [];
      };
      notifications: {
        Row: Notification;
        Insert: Omit<Notification, "id" | "created_at"> & { id?: string; created_at?: string };
        Update: Partial<Omit<Notification, "id">>;
        Relationships: [];
      };
      activity_logs: {
        Row: ActivityLog;
        Insert: Omit<ActivityLog, "id" | "created_at"> & { id?: string; created_at?: string };
        Update: Partial<Omit<ActivityLog, "id">>;
        Relationships: [];
      };
      stock_movements: {
        Row: StockMovement;
        Insert: Omit<StockMovement, "id" | "created_at"> & { id?: string; created_at?: string };
        Update: Partial<Omit<StockMovement, "id">>;
        Relationships: [];
      };
      payments: {
        Row: Payment;
        Insert: Omit<Payment, "id" | "created_at"> & { id?: string; created_at?: string };
        Update: Partial<Omit<Payment, "id">>;
        Relationships: [];
      };
      boq_items: {
        Row: BOQItem;
        Insert: Omit<BOQItem, "id" | "created_at"> & { id?: string; created_at?: string };
        Update: Partial<Omit<BOQItem, "id">>;
        Relationships: [];
      };
      milestones: {
        Row: Milestone;
        Insert: Omit<Milestone, "id" | "created_at"> & { id?: string; created_at?: string };
        Update: Partial<Omit<Milestone, "id">>;
        Relationships: [];
      };
      daily_progress: {
        Row: DailyProgress;
        Insert: Omit<DailyProgress, "id" | "created_at"> & { id?: string; created_at?: string };
        Update: Partial<Omit<DailyProgress, "id">>;
        Relationships: [];
      };
      clients: {
        Row: Client;
        Insert: Omit<Client, "id" | "created_at"> & { id?: string; created_at?: string };
        Update: Partial<Omit<Client, "id">>;
        Relationships: [];
      };
      expenses: {
        Row: Expense;
        Insert: Omit<Expense, "id" | "created_at"> & { id?: string; created_at?: string };
        Update: Partial<Omit<Expense, "id">>;
        Relationships: [];
      };
    };
    Views: Record<never, never>;
    Functions: Record<never, never>;
    Enums: Record<never, never>;
  };
}

export type Tenant = {
  id: string;
  name: string;
  slug: string;
  email: string;
  phone: string | null;
  address: string | null;
  logo_url: string | null;
  subscription_plan: "trial" | "starter" | "professional" | "enterprise";
  subscription_status: "active" | "cancelled" | "expired" | "past_due";
  trial_ends_at: string | null;
  subscription_ends_at: string | null;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  max_employees: number;
  settings: Json;
  created_at: string;
  updated_at: string;
}

export type Profile = {
  id: string;
  tenant_id: string | null;
  employee_id: string | null;
  full_name: string;
  email: string;
  phone: string | null;
  role: "super_admin" | "admin" | "accountant" | "supervisor" | "employee";
  avatar_url: string | null;
  is_active: boolean;
  last_login_at: string | null;
  created_at: string;
  updated_at: string;
}

export type Department = {
  id: string;
  tenant_id: string;
  name: string;
  description: string | null;
  manager_id: string | null;
  created_at: string;
}

export type Site = {
  id: string;
  tenant_id: string;
  name: string;
  location: string | null;
  latitude: number | null;
  longitude: number | null;
  radius_meters: number;
  manager_id: string | null;
  status: "active" | "completed" | "on_hold";
  start_date: string | null;
  end_date: string | null;
  created_at: string;
  updated_at: string;
}

export type Employee = {
  id: string;
  tenant_id: string;
  profile_id: string | null;
  employee_code: string;
  full_name: string;
  email: string | null;
  phone: string;
  cnic: string | null;
  designation: string | null;
  department_id: string | null;
  site_id: string | null;
  employment_type: "monthly" | "daily" | "hourly";
  basic_salary: number;
  daily_wage: number;
  joining_date: string;
  end_date: string | null;
  bank_name: string | null;
  bank_account: string | null;
  emergency_contact: string | null;
  emergency_phone: string | null;
  address: string | null;
  status: "active" | "inactive" | "terminated";
  qr_code: string | null;
  created_at: string;
  updated_at: string;
}

export type Attendance = {
  id: string;
  tenant_id: string;
  employee_id: string;
  site_id: string | null;
  date: string;
  clock_in: string | null;
  clock_out: string | null;
  clock_in_lat: number | null;
  clock_in_lng: number | null;
  clock_out_lat: number | null;
  clock_out_lng: number | null;
  clock_in_method: "gps" | "qr" | "manual" | "face";
  clock_out_method: string | null;
  status: "present" | "absent" | "half_day" | "late" | "holiday" | "leave";
  working_hours: number | null;
  overtime_hours: number;
  notes: string | null;
  approved_by: string | null;
  is_synced: boolean;
  created_at: string;
  updated_at: string;
}

export type Payroll = {
  id: string;
  tenant_id: string;
  employee_id: string;
  month: number;
  year: number;
  basic_salary: number;
  present_days: number;
  absent_days: number;
  overtime_hours: number;
  overtime_amount: number;
  allowances: Json;
  deductions: Json;
  total_allowances: number;
  total_deductions: number;
  advance_deduction: number;
  net_salary: number;
  status: "draft" | "approved" | "paid";
  payment_method: "cash" | "bank" | "cheque";
  payment_date: string | null;
  payslip_url: string | null;
  approved_by: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export type SalaryAdvance = {
  id: string;
  tenant_id: string;
  employee_id: string;
  amount: number;
  reason: string | null;
  request_date: string;
  status: "pending" | "approved" | "rejected" | "paid";
  approved_by: string | null;
  repayment_months: number;
  amount_per_month: number | null;
  total_repaid: number;
  created_at: string;
}

export type Warehouse = {
  id: string;
  tenant_id: string;
  name: string;
  location: string | null;
  site_id: string | null;
  manager_id: string | null;
  is_active: boolean;
  created_at: string;
}

export type MaterialCategory = {
  id: string;
  tenant_id: string;
  name: string;
  description: string | null;
  unit: string;
  created_at: string;
}

export type Material = {
  id: string;
  tenant_id: string;
  warehouse_id: string | null;
  category_id: string | null;
  name: string;
  code: string | null;
  description: string | null;
  unit: string;
  quantity: number;
  min_quantity: number;
  unit_cost: number;
  qr_code: string | null;
  barcode: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export type StockMovement = {
  id: string;
  tenant_id: string;
  material_id: string;
  warehouse_id: string | null;
  site_id: string | null;
  type: "stock_in" | "stock_out" | "transfer" | "damage" | "return" | "adjustment";
  quantity: number;
  unit_cost: number | null;
  reference_no: string | null;
  notes: string | null;
  created_by: string | null;
  created_at: string;
}

export type Vendor = {
  id: string;
  tenant_id: string;
  name: string;
  contact_person: string | null;
  email: string | null;
  phone: string;
  address: string | null;
  ntn: string | null;
  bank_name: string | null;
  bank_account: string | null;
  credit_limit: number;
  payment_terms: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export type PurchaseOrder = {
  id: string;
  tenant_id: string;
  po_number: string;
  vendor_id: string;
  site_id: string | null;
  project_id: string | null;
  status: "draft" | "pending_approval" | "approved" | "ordered" | "partial" | "received" | "cancelled";
  order_date: string;
  expected_delivery: string | null;
  subtotal: number;
  tax_amount: number;
  discount_amount: number;
  total_amount: number;
  paid_amount: number;
  notes: string | null;
  terms: string | null;
  approved_by: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export type Client = {
  id: string;
  tenant_id: string;
  name: string;
  contact_person: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
  ntn: string | null;
  credit_limit: number;
  is_active: boolean;
  created_at: string;
}

export type Project = {
  id: string;
  tenant_id: string;
  client_id: string | null;
  site_id: string | null;
  name: string;
  code: string | null;
  description: string | null;
  status: "planning" | "active" | "on_hold" | "completed" | "cancelled";
  start_date: string | null;
  end_date: string | null;
  contract_value: number;
  budget: number;
  actual_cost: number;
  progress_percentage: number;
  manager_id: string | null;
  created_at: string;
  updated_at: string;
}

export type BOQItem = {
  id: string;
  tenant_id: string;
  project_id: string;
  item_no: string | null;
  description: string;
  unit: string;
  quantity: number;
  unit_rate: number;
  total_amount: number;
  actual_quantity: number;
  actual_amount: number;
  category: string | null;
  created_at: string;
}

export type Milestone = {
  id: string;
  tenant_id: string;
  project_id: string;
  name: string;
  description: string | null;
  due_date: string | null;
  completion_date: string | null;
  status: "pending" | "in_progress" | "completed" | "delayed";
  progress: number;
  created_at: string;
}

export type DailyProgress = {
  id: string;
  tenant_id: string;
  project_id: string;
  site_id: string | null;
  date: string;
  work_done: string | null;
  progress_percentage: number;
  weather: string | null;
  workers_count: number;
  issues: string | null;
  photos: Json;
  created_by: string | null;
  created_at: string;
}

export type Invoice = {
  id: string;
  tenant_id: string;
  invoice_number: string;
  client_id: string | null;
  project_id: string | null;
  type: "invoice" | "bill" | "credit_note" | "debit_note";
  status: "draft" | "sent" | "partial" | "paid" | "overdue" | "cancelled";
  issue_date: string;
  due_date: string | null;
  subtotal: number;
  tax_rate: number;
  tax_amount: number;
  discount_amount: number;
  total_amount: number;
  paid_amount: number;
  balance: number;
  notes: string | null;
  terms: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export type Payment = {
  id: string;
  tenant_id: string;
  invoice_id: string | null;
  po_id: string | null;
  type: "received" | "made" | "advance" | "refund";
  amount: number;
  payment_date: string;
  payment_method: "cash" | "bank" | "cheque" | "online";
  reference_no: string | null;
  notes: string | null;
  created_by: string | null;
  created_at: string;
}

export type Expense = {
  id: string;
  tenant_id: string;
  project_id: string | null;
  site_id: string | null;
  category: string;
  description: string;
  amount: number;
  expense_date: string;
  payment_method: string;
  receipt_url: string | null;
  approved_by: string | null;
  status: "pending" | "approved" | "rejected";
  created_by: string | null;
  created_at: string;
}

export type ActivityLog = {
  id: string;
  tenant_id: string | null;
  user_id: string | null;
  action: string;
  resource_type: string | null;
  resource_id: string | null;
  old_data: Json;
  new_data: Json;
  ip_address: string | null;
  user_agent: string | null;
  created_at: string;
}

export type Notification = {
  id: string;
  tenant_id: string;
  user_id: string | null;
  title: string;
  message: string;
  type: "info" | "success" | "warning" | "error";
  category: string | null;
  reference_id: string | null;
  is_read: boolean;
  created_at: string;
}
