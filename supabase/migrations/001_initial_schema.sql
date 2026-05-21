-- BuildCore Pro - Complete Database Schema
-- Run this in your Supabase SQL editor

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =============================================
-- TENANTS (companies that buy the product)
-- =============================================
CREATE TABLE tenants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  address TEXT,
  logo_url TEXT,
  subscription_plan TEXT DEFAULT 'trial' CHECK (subscription_plan IN ('trial','starter','professional','enterprise')),
  subscription_status TEXT DEFAULT 'active' CHECK (subscription_status IN ('active','cancelled','expired','past_due')),
  trial_ends_at TIMESTAMPTZ DEFAULT NOW() + INTERVAL '14 days',
  subscription_ends_at TIMESTAMPTZ,
  stripe_customer_id TEXT,
  stripe_subscription_id TEXT,
  max_employees INTEGER DEFAULT 5,
  settings JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- PROFILES (extends Supabase auth.users)
-- =============================================
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
  employee_id UUID,
  full_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  phone TEXT,
  role TEXT NOT NULL DEFAULT 'employee' CHECK (role IN ('super_admin','admin','accountant','supervisor','employee')),
  avatar_url TEXT,
  is_active BOOLEAN DEFAULT true,
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- DEPARTMENTS
-- =============================================
CREATE TABLE departments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  manager_id UUID,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- SITES (construction sites)
-- =============================================
CREATE TABLE sites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  location TEXT,
  latitude DECIMAL(10,8),
  longitude DECIMAL(11,8),
  radius_meters INTEGER DEFAULT 100,
  manager_id UUID,
  status TEXT DEFAULT 'active' CHECK (status IN ('active','completed','on_hold')),
  start_date DATE,
  end_date DATE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- EMPLOYEES
-- =============================================
CREATE TABLE employees (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  profile_id UUID REFERENCES profiles(id),
  employee_code TEXT NOT NULL,
  full_name TEXT NOT NULL,
  email TEXT,
  phone TEXT NOT NULL,
  cnic TEXT,
  designation TEXT,
  department_id UUID REFERENCES departments(id),
  site_id UUID REFERENCES sites(id),
  employment_type TEXT DEFAULT 'monthly' CHECK (employment_type IN ('monthly','daily','hourly')),
  basic_salary DECIMAL(12,2) DEFAULT 0,
  daily_wage DECIMAL(10,2) DEFAULT 0,
  joining_date DATE NOT NULL,
  end_date DATE,
  bank_name TEXT,
  bank_account TEXT,
  emergency_contact TEXT,
  emergency_phone TEXT,
  address TEXT,
  status TEXT DEFAULT 'active' CHECK (status IN ('active','inactive','terminated')),
  qr_code TEXT UNIQUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- ATTENDANCE
-- =============================================
CREATE TABLE attendance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  employee_id UUID NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  site_id UUID REFERENCES sites(id),
  date DATE NOT NULL,
  clock_in TIMESTAMPTZ,
  clock_out TIMESTAMPTZ,
  clock_in_lat DECIMAL(10,8),
  clock_in_lng DECIMAL(11,8),
  clock_out_lat DECIMAL(10,8),
  clock_out_lng DECIMAL(11,8),
  clock_in_method TEXT DEFAULT 'manual' CHECK (clock_in_method IN ('gps','qr','manual','face')),
  clock_out_method TEXT DEFAULT 'manual',
  status TEXT DEFAULT 'present' CHECK (status IN ('present','absent','half_day','late','holiday','leave')),
  working_hours DECIMAL(5,2),
  overtime_hours DECIMAL(5,2) DEFAULT 0,
  notes TEXT,
  approved_by UUID REFERENCES profiles(id),
  is_synced BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(tenant_id, employee_id, date)
);

-- =============================================
-- PAYROLL
-- =============================================
CREATE TABLE payroll (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  employee_id UUID NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  month INTEGER NOT NULL,
  year INTEGER NOT NULL,
  basic_salary DECIMAL(12,2) DEFAULT 0,
  present_days INTEGER DEFAULT 0,
  absent_days INTEGER DEFAULT 0,
  overtime_hours DECIMAL(5,2) DEFAULT 0,
  overtime_amount DECIMAL(10,2) DEFAULT 0,
  allowances JSONB DEFAULT '[]',
  deductions JSONB DEFAULT '[]',
  total_allowances DECIMAL(10,2) DEFAULT 0,
  total_deductions DECIMAL(10,2) DEFAULT 0,
  advance_deduction DECIMAL(10,2) DEFAULT 0,
  net_salary DECIMAL(12,2) DEFAULT 0,
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft','approved','paid')),
  payment_method TEXT DEFAULT 'cash' CHECK (payment_method IN ('cash','bank','cheque')),
  payment_date DATE,
  payslip_url TEXT,
  approved_by UUID REFERENCES profiles(id),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(tenant_id, employee_id, month, year)
);

-- =============================================
-- SALARY ADVANCES
-- =============================================
CREATE TABLE salary_advances (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  employee_id UUID NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  amount DECIMAL(10,2) NOT NULL,
  reason TEXT,
  request_date DATE DEFAULT CURRENT_DATE,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected','paid')),
  approved_by UUID REFERENCES profiles(id),
  repayment_months INTEGER DEFAULT 1,
  amount_per_month DECIMAL(10,2),
  total_repaid DECIMAL(10,2) DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- WAREHOUSES
-- =============================================
CREATE TABLE warehouses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  location TEXT,
  site_id UUID REFERENCES sites(id),
  manager_id UUID REFERENCES employees(id),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- MATERIAL CATEGORIES
-- =============================================
CREATE TABLE material_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  unit TEXT DEFAULT 'pcs',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- MATERIALS (Inventory)
-- =============================================
CREATE TABLE materials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  warehouse_id UUID REFERENCES warehouses(id),
  category_id UUID REFERENCES material_categories(id),
  name TEXT NOT NULL,
  code TEXT,
  description TEXT,
  unit TEXT DEFAULT 'pcs',
  quantity DECIMAL(12,2) DEFAULT 0,
  min_quantity DECIMAL(12,2) DEFAULT 0,
  unit_cost DECIMAL(10,2) DEFAULT 0,
  qr_code TEXT,
  barcode TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- STOCK MOVEMENTS
-- =============================================
CREATE TABLE stock_movements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  material_id UUID NOT NULL REFERENCES materials(id) ON DELETE CASCADE,
  warehouse_id UUID REFERENCES warehouses(id),
  site_id UUID REFERENCES sites(id),
  type TEXT NOT NULL CHECK (type IN ('stock_in','stock_out','transfer','damage','return','adjustment')),
  quantity DECIMAL(12,2) NOT NULL,
  unit_cost DECIMAL(10,2),
  reference_no TEXT,
  notes TEXT,
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- MATERIAL REQUESTS
-- =============================================
CREATE TABLE material_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  site_id UUID REFERENCES sites(id),
  project_id UUID,
  requested_by UUID REFERENCES profiles(id),
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected','fulfilled')),
  urgency TEXT DEFAULT 'normal' CHECK (urgency IN ('low','normal','high','urgent')),
  notes TEXT,
  approved_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- MATERIAL REQUEST ITEMS
-- =============================================
CREATE TABLE material_request_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id UUID NOT NULL REFERENCES material_requests(id) ON DELETE CASCADE,
  material_id UUID REFERENCES materials(id),
  quantity_requested DECIMAL(12,2) NOT NULL,
  quantity_approved DECIMAL(12,2),
  quantity_issued DECIMAL(12,2),
  notes TEXT
);

-- =============================================
-- VENDORS / SUPPLIERS
-- =============================================
CREATE TABLE vendors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  contact_person TEXT,
  email TEXT,
  phone TEXT NOT NULL,
  address TEXT,
  ntn TEXT,
  bank_name TEXT,
  bank_account TEXT,
  credit_limit DECIMAL(12,2) DEFAULT 0,
  payment_terms INTEGER DEFAULT 30,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- PURCHASE ORDERS
-- =============================================
CREATE TABLE purchase_orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  po_number TEXT NOT NULL,
  vendor_id UUID NOT NULL REFERENCES vendors(id),
  site_id UUID REFERENCES sites(id),
  project_id UUID,
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft','pending_approval','approved','ordered','partial','received','cancelled')),
  order_date DATE DEFAULT CURRENT_DATE,
  expected_delivery DATE,
  subtotal DECIMAL(12,2) DEFAULT 0,
  tax_amount DECIMAL(10,2) DEFAULT 0,
  discount_amount DECIMAL(10,2) DEFAULT 0,
  total_amount DECIMAL(12,2) DEFAULT 0,
  paid_amount DECIMAL(12,2) DEFAULT 0,
  notes TEXT,
  terms TEXT,
  approved_by UUID REFERENCES profiles(id),
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- PO ITEMS
-- =============================================
CREATE TABLE po_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  po_id UUID NOT NULL REFERENCES purchase_orders(id) ON DELETE CASCADE,
  material_id UUID REFERENCES materials(id),
  description TEXT NOT NULL,
  quantity DECIMAL(12,2) NOT NULL,
  unit TEXT DEFAULT 'pcs',
  unit_price DECIMAL(10,2) NOT NULL,
  received_quantity DECIMAL(12,2) DEFAULT 0,
  total_price DECIMAL(12,2) NOT NULL
);

-- =============================================
-- GOODS RECEIVED NOTES (GRN)
-- =============================================
CREATE TABLE grns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  grn_number TEXT NOT NULL,
  po_id UUID REFERENCES purchase_orders(id),
  vendor_id UUID REFERENCES vendors(id),
  warehouse_id UUID REFERENCES warehouses(id),
  received_date DATE DEFAULT CURRENT_DATE,
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft','verified','posted')),
  notes TEXT,
  received_by UUID REFERENCES profiles(id),
  verified_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- GRN ITEMS
-- =============================================
CREATE TABLE grn_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  grn_id UUID NOT NULL REFERENCES grns(id) ON DELETE CASCADE,
  po_item_id UUID REFERENCES po_items(id),
  material_id UUID REFERENCES materials(id),
  description TEXT NOT NULL,
  quantity_ordered DECIMAL(12,2),
  quantity_received DECIMAL(12,2) NOT NULL,
  quantity_accepted DECIMAL(12,2),
  quantity_rejected DECIMAL(12,2) DEFAULT 0,
  unit_price DECIMAL(10,2),
  notes TEXT
);

-- =============================================
-- CLIENTS
-- =============================================
CREATE TABLE clients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  contact_person TEXT,
  email TEXT,
  phone TEXT,
  address TEXT,
  ntn TEXT,
  credit_limit DECIMAL(12,2) DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- PROJECTS
-- =============================================
CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  client_id UUID REFERENCES clients(id),
  site_id UUID REFERENCES sites(id),
  name TEXT NOT NULL,
  code TEXT,
  description TEXT,
  status TEXT DEFAULT 'planning' CHECK (status IN ('planning','active','on_hold','completed','cancelled')),
  start_date DATE,
  end_date DATE,
  contract_value DECIMAL(14,2) DEFAULT 0,
  budget DECIMAL(14,2) DEFAULT 0,
  actual_cost DECIMAL(14,2) DEFAULT 0,
  progress_percentage INTEGER DEFAULT 0,
  manager_id UUID REFERENCES employees(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- BOQ (Bill of Quantities)
-- =============================================
CREATE TABLE boq_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  item_no TEXT,
  description TEXT NOT NULL,
  unit TEXT DEFAULT 'pcs',
  quantity DECIMAL(12,2) DEFAULT 0,
  unit_rate DECIMAL(10,2) DEFAULT 0,
  total_amount DECIMAL(12,2) DEFAULT 0,
  actual_quantity DECIMAL(12,2) DEFAULT 0,
  actual_amount DECIMAL(12,2) DEFAULT 0,
  category TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- PROJECT MILESTONES
-- =============================================
CREATE TABLE milestones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  due_date DATE,
  completion_date DATE,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending','in_progress','completed','delayed')),
  progress INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- DAILY PROGRESS REPORTS
-- =============================================
CREATE TABLE daily_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  site_id UUID REFERENCES sites(id),
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  work_done TEXT,
  progress_percentage INTEGER DEFAULT 0,
  weather TEXT,
  workers_count INTEGER DEFAULT 0,
  issues TEXT,
  photos JSONB DEFAULT '[]',
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- INVOICES
-- =============================================
CREATE TABLE invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  invoice_number TEXT NOT NULL,
  client_id UUID REFERENCES clients(id),
  project_id UUID REFERENCES projects(id),
  type TEXT DEFAULT 'invoice' CHECK (type IN ('invoice','bill','credit_note','debit_note')),
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft','sent','partial','paid','overdue','cancelled')),
  issue_date DATE DEFAULT CURRENT_DATE,
  due_date DATE,
  subtotal DECIMAL(12,2) DEFAULT 0,
  tax_rate DECIMAL(5,2) DEFAULT 0,
  tax_amount DECIMAL(10,2) DEFAULT 0,
  discount_amount DECIMAL(10,2) DEFAULT 0,
  total_amount DECIMAL(12,2) DEFAULT 0,
  paid_amount DECIMAL(12,2) DEFAULT 0,
  balance DECIMAL(12,2) DEFAULT 0,
  notes TEXT,
  terms TEXT,
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- INVOICE ITEMS
-- =============================================
CREATE TABLE invoice_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id UUID NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
  description TEXT NOT NULL,
  quantity DECIMAL(12,2) DEFAULT 1,
  unit_price DECIMAL(10,2) NOT NULL,
  total_price DECIMAL(12,2) NOT NULL,
  tax_rate DECIMAL(5,2) DEFAULT 0
);

-- =============================================
-- PAYMENTS
-- =============================================
CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  invoice_id UUID REFERENCES invoices(id),
  po_id UUID REFERENCES purchase_orders(id),
  type TEXT NOT NULL CHECK (type IN ('received','made','advance','refund')),
  amount DECIMAL(12,2) NOT NULL,
  payment_date DATE DEFAULT CURRENT_DATE,
  payment_method TEXT DEFAULT 'cash' CHECK (payment_method IN ('cash','bank','cheque','online')),
  reference_no TEXT,
  notes TEXT,
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- EXPENSES
-- =============================================
CREATE TABLE expenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  project_id UUID REFERENCES projects(id),
  site_id UUID REFERENCES sites(id),
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  expense_date DATE DEFAULT CURRENT_DATE,
  payment_method TEXT DEFAULT 'cash',
  receipt_url TEXT,
  approved_by UUID REFERENCES profiles(id),
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- ACTIVITY LOGS (Audit)
-- =============================================
CREATE TABLE activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID REFERENCES tenants(id),
  user_id UUID REFERENCES profiles(id),
  action TEXT NOT NULL,
  resource_type TEXT,
  resource_id UUID,
  old_data JSONB,
  new_data JSONB,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- NOTIFICATIONS
-- =============================================
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT DEFAULT 'info' CHECK (type IN ('info','success','warning','error')),
  category TEXT,
  reference_id UUID,
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- SUBSCRIPTION PLANS
-- =============================================
CREATE TABLE subscription_plans (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  price_monthly DECIMAL(8,2),
  price_yearly DECIMAL(8,2),
  max_employees INTEGER,
  max_sites INTEGER,
  features JSONB DEFAULT '[]',
  stripe_price_id_monthly TEXT,
  stripe_price_id_yearly TEXT,
  is_active BOOLEAN DEFAULT true
);

-- Insert default plans
INSERT INTO subscription_plans (id, name, price_monthly, price_yearly, max_employees, max_sites, features) VALUES
('trial', 'Free Trial', 0, 0, 5, 1, '["5 employees","1 site","Basic attendance","Dashboard"]'),
('starter', 'Starter', 49, 490, 25, 3, '["25 employees","3 sites","GPS attendance","Payroll","Inventory","Email support"]'),
('professional', 'Professional', 99, 990, 100, 10, '["100 employees","10 sites","All features","Procurement","Finance","Priority support"]'),
('enterprise', 'Enterprise', 199, 1990, -1, -1, '["Unlimited employees","Unlimited sites","All features","Custom integrations","24/7 support","SLA"]');

-- =============================================
-- INDEXES for performance
-- =============================================
CREATE INDEX idx_employees_tenant ON employees(tenant_id);
CREATE INDEX idx_employees_status ON employees(status);
CREATE INDEX idx_attendance_tenant_date ON attendance(tenant_id, date);
CREATE INDEX idx_attendance_employee_date ON attendance(employee_id, date);
CREATE INDEX idx_payroll_tenant_period ON payroll(tenant_id, month, year);
CREATE INDEX idx_materials_tenant ON materials(tenant_id);
CREATE INDEX idx_materials_quantity ON materials(tenant_id, quantity, min_quantity);
CREATE INDEX idx_invoices_tenant_status ON invoices(tenant_id, status);
CREATE INDEX idx_projects_tenant_status ON projects(tenant_id, status);
CREATE INDEX idx_notifications_user ON notifications(user_id, is_read);
CREATE INDEX idx_activity_logs_tenant ON activity_logs(tenant_id, created_at);
CREATE INDEX idx_profiles_tenant ON profiles(tenant_id);

-- =============================================
-- ROW LEVEL SECURITY (RLS)
-- =============================================

-- Enable RLS on all tables
ALTER TABLE tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE sites ENABLE ROW LEVEL SECURITY;
ALTER TABLE employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE payroll ENABLE ROW LEVEL SECURITY;
ALTER TABLE salary_advances ENABLE ROW LEVEL SECURITY;
ALTER TABLE warehouses ENABLE ROW LEVEL SECURITY;
ALTER TABLE material_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE stock_movements ENABLE ROW LEVEL SECURITY;
ALTER TABLE material_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE material_request_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE vendors ENABLE ROW LEVEL SECURITY;
ALTER TABLE purchase_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE po_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE grns ENABLE ROW LEVEL SECURITY;
ALTER TABLE grn_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE boq_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE milestones ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoice_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- Helper function: get current user's tenant_id
CREATE OR REPLACE FUNCTION get_user_tenant_id()
RETURNS UUID AS $$
  SELECT tenant_id FROM profiles WHERE id = auth.uid()
$$ LANGUAGE SQL SECURITY DEFINER STABLE;

-- Helper function: get current user's role
CREATE OR REPLACE FUNCTION get_user_role()
RETURNS TEXT AS $$
  SELECT role FROM profiles WHERE id = auth.uid()
$$ LANGUAGE SQL SECURITY DEFINER STABLE;

-- TENANTS: users can only see their own tenant
CREATE POLICY "tenants_select" ON tenants FOR SELECT USING (id = get_user_tenant_id());
CREATE POLICY "tenants_update" ON tenants FOR UPDATE USING (id = get_user_tenant_id() AND get_user_role() IN ('admin','super_admin'));

-- Super admin can see all tenants
CREATE POLICY "tenants_superadmin" ON tenants FOR ALL USING (get_user_role() = 'super_admin');

-- PROFILES: users can see profiles in their tenant
CREATE POLICY "profiles_select" ON profiles FOR SELECT USING (tenant_id = get_user_tenant_id() OR id = auth.uid());
CREATE POLICY "profiles_insert" ON profiles FOR INSERT WITH CHECK (true); -- Allow on register
CREATE POLICY "profiles_update" ON profiles FOR UPDATE USING (id = auth.uid() OR get_user_role() IN ('admin','super_admin'));

-- Tenant isolation macro for all tables
CREATE POLICY "tenant_isolation_departments" ON departments FOR ALL USING (tenant_id = get_user_tenant_id());
CREATE POLICY "tenant_isolation_sites" ON sites FOR ALL USING (tenant_id = get_user_tenant_id());
CREATE POLICY "tenant_isolation_employees" ON employees FOR ALL USING (tenant_id = get_user_tenant_id());
CREATE POLICY "tenant_isolation_attendance" ON attendance FOR ALL USING (tenant_id = get_user_tenant_id());
CREATE POLICY "tenant_isolation_payroll" ON payroll FOR ALL USING (tenant_id = get_user_tenant_id());
CREATE POLICY "tenant_isolation_salary_advances" ON salary_advances FOR ALL USING (tenant_id = get_user_tenant_id());
CREATE POLICY "tenant_isolation_warehouses" ON warehouses FOR ALL USING (tenant_id = get_user_tenant_id());
CREATE POLICY "tenant_isolation_material_categories" ON material_categories FOR ALL USING (tenant_id = get_user_tenant_id());
CREATE POLICY "tenant_isolation_materials" ON materials FOR ALL USING (tenant_id = get_user_tenant_id());
CREATE POLICY "tenant_isolation_stock_movements" ON stock_movements FOR ALL USING (tenant_id = get_user_tenant_id());
CREATE POLICY "tenant_isolation_material_requests" ON material_requests FOR ALL USING (tenant_id = get_user_tenant_id());
CREATE POLICY "tenant_isolation_vendors" ON vendors FOR ALL USING (tenant_id = get_user_tenant_id());
CREATE POLICY "tenant_isolation_purchase_orders" ON purchase_orders FOR ALL USING (tenant_id = get_user_tenant_id());
CREATE POLICY "tenant_isolation_clients" ON clients FOR ALL USING (tenant_id = get_user_tenant_id());
CREATE POLICY "tenant_isolation_projects" ON projects FOR ALL USING (tenant_id = get_user_tenant_id());
CREATE POLICY "tenant_isolation_boq_items" ON boq_items FOR ALL USING (tenant_id = get_user_tenant_id());
CREATE POLICY "tenant_isolation_milestones" ON milestones FOR ALL USING (tenant_id = get_user_tenant_id());
CREATE POLICY "tenant_isolation_daily_progress" ON daily_progress FOR ALL USING (tenant_id = get_user_tenant_id());
CREATE POLICY "tenant_isolation_invoices" ON invoices FOR ALL USING (tenant_id = get_user_tenant_id());
CREATE POLICY "tenant_isolation_payments" ON payments FOR ALL USING (tenant_id = get_user_tenant_id());
CREATE POLICY "tenant_isolation_expenses" ON expenses FOR ALL USING (tenant_id = get_user_tenant_id());
CREATE POLICY "tenant_isolation_activity_logs" ON activity_logs FOR ALL USING (tenant_id = get_user_tenant_id());
CREATE POLICY "tenant_isolation_notifications" ON notifications FOR ALL USING (tenant_id = get_user_tenant_id() OR user_id = auth.uid());

-- Sub-table policies (join-based)
CREATE POLICY "po_items_policy" ON po_items FOR ALL USING (
  EXISTS (SELECT 1 FROM purchase_orders WHERE id = po_items.po_id AND tenant_id = get_user_tenant_id())
);
CREATE POLICY "grns_policy" ON grns FOR ALL USING (tenant_id = get_user_tenant_id());
CREATE POLICY "grn_items_policy" ON grn_items FOR ALL USING (
  EXISTS (SELECT 1 FROM grns WHERE id = grn_items.grn_id AND tenant_id = get_user_tenant_id())
);
CREATE POLICY "invoice_items_policy" ON invoice_items FOR ALL USING (
  EXISTS (SELECT 1 FROM invoices WHERE id = invoice_items.invoice_id AND tenant_id = get_user_tenant_id())
);
CREATE POLICY "material_request_items_policy" ON material_request_items FOR ALL USING (
  EXISTS (SELECT 1 FROM material_requests WHERE id = material_request_items.request_id AND tenant_id = get_user_tenant_id())
);

-- =============================================
-- TRIGGER: Auto-update updated_at timestamp
-- =============================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_tenants_updated_at BEFORE UPDATE ON tenants FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_employees_updated_at BEFORE UPDATE ON employees FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_attendance_updated_at BEFORE UPDATE ON attendance FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_payroll_updated_at BEFORE UPDATE ON payroll FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_materials_updated_at BEFORE UPDATE ON materials FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_vendors_updated_at BEFORE UPDATE ON vendors FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_purchase_orders_updated_at BEFORE UPDATE ON purchase_orders FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_invoices_updated_at BEFORE UPDATE ON invoices FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_projects_updated_at BEFORE UPDATE ON projects FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_sites_updated_at BEFORE UPDATE ON sites FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- =============================================
-- TRIGGER: Auto-create profile on user signup
-- =============================================
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  -- Profile is created from the app, this is just a safety fallback
  INSERT INTO profiles (id, full_name, email, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email),
    NEW.email,
    'employee'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();
