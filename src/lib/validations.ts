import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export const phoneLoginSchema = z.object({
  phone: z.string().min(7, "Enter a valid phone number"),
  password: z.string().min(1, "Password is required"),
});

export const portalLoginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});
export type PortalLoginInput = z.infer<typeof portalLoginSchema>;

export const otpEmailSchema = z.object({
  email: z.string().email("Enter a valid email address"),
});
export const otpCodeSchema = z.object({
  otp: z.string().length(6, "Must be exactly 6 digits"),
});
export type OtpEmailInput = z.infer<typeof otpEmailSchema>;
export type OtpCodeInput  = z.infer<typeof otpCodeSchema>;

export const registerSchema = z.object({
  companyName: z.string().min(2, "Company name must be at least 2 characters"),
  fullName: z.string().min(2, "Full name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  phone: z.string().optional(),
});

export const employeeSchema = z.object({
  full_name: z.string().min(2, "Name must be at least 2 characters"),
  employee_code: z.string().min(1, "Employee code is required"),
  phone: z.string().min(10, "Phone number must be at least 10 digits"),
  email: z.string().email("Invalid email").optional().or(z.literal("")),
  cnic: z.string().optional(),
  designation: z.string().optional(),
  department_id: z.string().optional(),
  site_id: z.string().optional(),
  employment_type: z.enum(["monthly", "daily", "hourly"]),
  basic_salary: z.coerce.number().min(0),
  daily_wage: z.coerce.number().min(0),
  joining_date: z.string().min(1, "Joining date is required"),
  bank_name: z.string().optional(),
  bank_account: z.string().optional(),
  emergency_contact: z.string().optional(),
  emergency_phone: z.string().optional(),
  address: z.string().optional(),
  status: z.enum(["active", "inactive", "terminated"]),
});

export const attendanceSchema = z.object({
  employee_id: z.string().uuid("Invalid employee"),
  date: z.string().min(1, "Date is required"),
  status: z.enum(["present", "absent", "half_day", "late", "holiday", "leave"]),
  clock_in: z.string().optional(),
  clock_out: z.string().optional(),
  notes: z.string().optional(),
});

export const payrollSchema = z.object({
  employee_id: z.string().uuid("Invalid employee"),
  month: z.coerce.number().min(1).max(12),
  year: z.coerce.number().min(2020).max(2100),
  basic_salary: z.coerce.number().min(0),
  present_days: z.coerce.number().min(0),
  absent_days: z.coerce.number().min(0),
  overtime_hours: z.coerce.number().min(0),
  overtime_amount: z.coerce.number().min(0),
  total_allowances: z.coerce.number().min(0),
  total_deductions: z.coerce.number().min(0),
  advance_deduction: z.coerce.number().min(0),
  net_salary: z.coerce.number().min(0),
  payment_method: z.enum(["cash", "bank", "cheque"]),
  notes: z.string().optional(),
});

export const inventorySchema = z.object({
  name: z.string().min(1, "Name is required"),
  code: z.string().optional(),
  description: z.string().optional(),
  category_id: z.string().optional(),
  warehouse_id: z.string().optional(),
  unit: z.string().min(1, "Unit is required"),
  quantity: z.coerce.number().min(0),
  min_quantity: z.coerce.number().min(0),
  unit_cost: z.coerce.number().min(0),
});

export const purchaseOrderSchema = z.object({
  vendor_id: z.string().uuid("Invalid vendor"),
  site_id: z.string().optional(),
  project_id: z.string().optional(),
  order_date: z.string().min(1, "Order date is required"),
  expected_delivery: z.string().optional(),
  notes: z.string().optional(),
  terms: z.string().optional(),
});

export const invoiceSchema = z.object({
  client_id: z.string().uuid("Invalid client"),
  project_id: z.string().optional(),
  type: z.enum(["invoice", "bill", "credit_note", "debit_note"]),
  issue_date: z.string().min(1, "Issue date is required"),
  due_date: z.string().optional(),
  tax_rate: z.coerce.number().min(0).max(100),
  discount_amount: z.coerce.number().min(0),
  notes: z.string().optional(),
  terms: z.string().optional(),
});

export const projectSchema = z.object({
  name: z.string().min(2, "Project name is required"),
  code: z.string().optional(),
  description: z.string().optional(),
  client_id: z.string().optional(),
  site_id: z.string().optional(),
  status: z.enum(["planning", "active", "on_hold", "completed", "cancelled"]),
  start_date: z.string().optional(),
  end_date: z.string().optional(),
  contract_value: z.coerce.number().min(0),
  budget: z.coerce.number().min(0),
  manager_id: z.string().optional(),
});

export const vendorSchema = z.object({
  name: z.string().min(2, "Vendor name is required"),
  contact_person: z.string().optional(),
  email: z.string().email("Invalid email").optional().or(z.literal("")),
  phone: z.string().min(10, "Phone number must be at least 10 digits"),
  address: z.string().optional(),
  ntn: z.string().optional(),
  bank_name: z.string().optional(),
  bank_account: z.string().optional(),
  credit_limit: z.coerce.number().min(0),
  payment_terms: z.coerce.number().min(0),
});

export const siteSchema = z.object({
  name: z.string().min(2, "Site name is required"),
  location: z.string().optional(),
  latitude: z.coerce.number().optional(),
  longitude: z.coerce.number().optional(),
  radius_meters: z.coerce.number().min(50).max(5000),
  status: z.enum(["active", "completed", "on_hold"]),
  start_date: z.string().optional(),
  end_date: z.string().optional(),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type PhoneLoginInput = z.infer<typeof phoneLoginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type EmployeeInput = z.infer<typeof employeeSchema>;
export type AttendanceInput = z.infer<typeof attendanceSchema>;
export type PayrollInput = z.infer<typeof payrollSchema>;
export type InventoryInput = z.infer<typeof inventorySchema>;
export type PurchaseOrderInput = z.infer<typeof purchaseOrderSchema>;
export type InvoiceInput = z.infer<typeof invoiceSchema>;
export type ProjectInput = z.infer<typeof projectSchema>;
export type VendorInput = z.infer<typeof vendorSchema>;
export type SiteInput = z.infer<typeof siteSchema>;
