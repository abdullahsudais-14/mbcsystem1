export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      tenants: {
        Row: {
          id: string
          name: string
          slug: string
          email: string
          phone: string | null
          address: string | null
          logo_url: string | null
          subscription_plan: "trial" | "starter" | "professional" | "enterprise"
          subscription_status: "active" | "cancelled" | "expired" | "past_due"
          trial_ends_at: string | null
          subscription_ends_at: string | null
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          max_employees: number
          settings: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string | undefined
          name: string
          slug: string
          email: string
          phone?: string | null | undefined
          address?: string | null | undefined
          logo_url?: string | null | undefined
          subscription_plan?: "trial" | "starter" | "professional" | "enterprise" | undefined
          subscription_status?: "active" | "cancelled" | "expired" | "past_due" | undefined
          trial_ends_at?: string | null | undefined
          subscription_ends_at?: string | null | undefined
          stripe_customer_id?: string | null | undefined
          stripe_subscription_id?: string | null | undefined
          max_employees?: number | undefined
          settings?: Json | undefined
          created_at?: string | undefined
          updated_at?: string | undefined
        }
        Update: {
          id?: string | undefined
          name?: string | undefined
          slug?: string | undefined
          email?: string | undefined
          phone?: string | null | undefined
          address?: string | null | undefined
          logo_url?: string | null | undefined
          subscription_plan?: "trial" | "starter" | "professional" | "enterprise" | undefined
          subscription_status?: "active" | "cancelled" | "expired" | "past_due" | undefined
          trial_ends_at?: string | null | undefined
          subscription_ends_at?: string | null | undefined
          stripe_customer_id?: string | null | undefined
          stripe_subscription_id?: string | null | undefined
          max_employees?: number | undefined
          settings?: Json | undefined
          created_at?: string | undefined
          updated_at?: string | undefined
        }
        Relationships: []
      }
      profiles: {
        Row: {
          id: string
          tenant_id: string | null
          employee_id: string | null
          full_name: string
          email: string
          phone: string | null
          role: "super_admin" | "admin" | "accountant" | "supervisor" | "employee"
          avatar_url: string | null
          is_active: boolean
          last_login_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          tenant_id?: string | null | undefined
          employee_id?: string | null | undefined
          full_name: string
          email: string
          phone?: string | null | undefined
          role?: "super_admin" | "admin" | "accountant" | "supervisor" | "employee" | undefined
          avatar_url?: string | null | undefined
          is_active?: boolean | undefined
          last_login_at?: string | null | undefined
          created_at?: string | undefined
          updated_at?: string | undefined
        }
        Update: {
          id?: string | undefined
          tenant_id?: string | null | undefined
          employee_id?: string | null | undefined
          full_name?: string | undefined
          email?: string | undefined
          phone?: string | null | undefined
          role?: "super_admin" | "admin" | "accountant" | "supervisor" | "employee" | undefined
          avatar_url?: string | null | undefined
          is_active?: boolean | undefined
          last_login_at?: string | null | undefined
          created_at?: string | undefined
          updated_at?: string | undefined
        }
        Relationships: []
      }
      employees: {
        Row: {
          id: string
          tenant_id: string
          profile_id: string | null
          employee_code: string
          full_name: string
          email: string | null
          phone: string
          cnic: string | null
          designation: string | null
          department_id: string | null
          site_id: string | null
          employment_type: "monthly" | "daily" | "hourly"
          basic_salary: number
          daily_wage: number
          joining_date: string
          end_date: string | null
          bank_name: string | null
          bank_account: string | null
          emergency_contact: string | null
          emergency_phone: string | null
          address: string | null
          status: "active" | "inactive" | "terminated"
          qr_code: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string | undefined
          tenant_id: string
          profile_id?: string | null | undefined
          employee_code: string
          full_name: string
          email?: string | null | undefined
          phone: string
          cnic?: string | null | undefined
          designation?: string | null | undefined
          department_id?: string | null | undefined
          site_id?: string | null | undefined
          employment_type?: "monthly" | "daily" | "hourly" | undefined
          basic_salary?: number | undefined
          daily_wage?: number | undefined
          joining_date: string
          end_date?: string | null | undefined
          bank_name?: string | null | undefined
          bank_account?: string | null | undefined
          emergency_contact?: string | null | undefined
          emergency_phone?: string | null | undefined
          address?: string | null | undefined
          status?: "active" | "inactive" | "terminated" | undefined
          qr_code?: string | null | undefined
          created_at?: string | undefined
          updated_at?: string | undefined
        }
        Update: {
          id?: string | undefined
          tenant_id?: string | undefined
          profile_id?: string | null | undefined
          employee_code?: string | undefined
          full_name?: string | undefined
          email?: string | null | undefined
          phone?: string | undefined
          cnic?: string | null | undefined
          designation?: string | null | undefined
          department_id?: string | null | undefined
          site_id?: string | null | undefined
          employment_type?: "monthly" | "daily" | "hourly" | undefined
          basic_salary?: number | undefined
          daily_wage?: number | undefined
          joining_date?: string | undefined
          end_date?: string | null | undefined
          bank_name?: string | null | undefined
          bank_account?: string | null | undefined
          emergency_contact?: string | null | undefined
          emergency_phone?: string | null | undefined
          address?: string | null | undefined
          status?: "active" | "inactive" | "terminated" | undefined
          qr_code?: string | null | undefined
          created_at?: string | undefined
          updated_at?: string | undefined
        }
        Relationships: []
      }
      departments: {
        Row: {
          id: string
          tenant_id: string
          name: string
          description: string | null
          manager_id: string | null
          created_at: string
        }
        Insert: {
          id?: string | undefined
          tenant_id: string
          name: string
          description?: string | null | undefined
          manager_id?: string | null | undefined
          created_at?: string | undefined
        }
        Update: {
          id?: string | undefined
          tenant_id?: string | undefined
          name?: string | undefined
          description?: string | null | undefined
          manager_id?: string | null | undefined
          created_at?: string | undefined
        }
        Relationships: []
      }
      material_requests: {
        Row: {
          id: string
          tenant_id: string
          requested_by: string | null
          site_id: string | null
          status: "pending" | "approved" | "rejected" | "cancelled"
          urgency: "low" | "normal" | "high" | "urgent"
          notes: string | null
          created_at: string
        }
        Insert: {
          id?: string | undefined
          tenant_id: string
          requested_by?: string | null | undefined
          site_id?: string | null | undefined
          status?: "pending" | "approved" | "rejected" | "cancelled" | undefined
          urgency?: "low" | "normal" | "high" | "urgent" | undefined
          notes?: string | null | undefined
          created_at?: string | undefined
        }
        Update: {
          id?: string | undefined
          tenant_id?: string | undefined
          requested_by?: string | null | undefined
          site_id?: string | null | undefined
          status?: "pending" | "approved" | "rejected" | "cancelled" | undefined
          urgency?: "low" | "normal" | "high" | "urgent" | undefined
          notes?: string | null | undefined
          created_at?: string | undefined
        }
        Relationships: [
          {
            foreignKeyName: "material_requests_requested_by_fkey"
            columns: ["requested_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "material_requests_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          }
        ]
      }
      grns: {
        Row: {
          id: string
          tenant_id: string
          grn_number: string
          po_id: string | null
          vendor_id: string | null
          warehouse_id: string | null
          received_date: string
          status: "draft" | "verified" | "posted"
          notes: string | null
          created_by: string | null
          created_at: string
        }
        Insert: {
          id?: string | undefined
          tenant_id: string
          grn_number: string
          po_id?: string | null | undefined
          vendor_id?: string | null | undefined
          warehouse_id?: string | null | undefined
          received_date: string
          status?: "draft" | "verified" | "posted" | undefined
          notes?: string | null | undefined
          created_by?: string | null | undefined
          created_at?: string | undefined
        }
        Update: {
          id?: string | undefined
          tenant_id?: string | undefined
          grn_number?: string | undefined
          po_id?: string | null | undefined
          vendor_id?: string | null | undefined
          warehouse_id?: string | null | undefined
          received_date?: string | undefined
          status?: "draft" | "verified" | "posted" | undefined
          notes?: string | null | undefined
          created_by?: string | null | undefined
          created_at?: string | undefined
        }
        Relationships: [
          {
            foreignKeyName: "grns_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "vendors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "grns_warehouse_id_fkey"
            columns: ["warehouse_id"]
            isOneToOne: false
            referencedRelation: "warehouses"
            referencedColumns: ["id"]
          }
        ]
      }
      invoice_items: {
        Row: {
          id: string
          invoice_id: string
          description: string
          quantity: number
          unit_price: number
          total_price: number
          tax_rate: number
          created_at: string
        }
        Insert: {
          id?: string | undefined
          invoice_id: string
          description: string
          quantity: number
          unit_price: number
          total_price: number
          tax_rate?: number | undefined
          created_at?: string | undefined
        }
        Update: {
          id?: string | undefined
          invoice_id?: string | undefined
          description?: string | undefined
          quantity?: number | undefined
          unit_price?: number | undefined
          total_price?: number | undefined
          tax_rate?: number | undefined
          created_at?: string | undefined
        }
        Relationships: [
          {
            foreignKeyName: "invoice_items_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          }
        ]
      }
      attendance: {
        Row: {
          id: string
          tenant_id: string
          employee_id: string
          site_id: string | null
          date: string
          clock_in: string | null
          clock_out: string | null
          clock_in_lat: number | null
          clock_in_lng: number | null
          clock_out_lat: number | null
          clock_out_lng: number | null
          clock_in_method: "gps" | "qr" | "manual" | "face"
          clock_out_method: string | null
          status: "present" | "absent" | "half_day" | "late" | "holiday" | "leave"
          working_hours: number | null
          overtime_hours: number
          notes: string | null
          approved_by: string | null
          is_synced: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string | undefined
          tenant_id: string
          employee_id: string
          site_id?: string | null | undefined
          date: string
          clock_in?: string | null | undefined
          clock_out?: string | null | undefined
          clock_in_lat?: number | null | undefined
          clock_in_lng?: number | null | undefined
          clock_out_lat?: number | null | undefined
          clock_out_lng?: number | null | undefined
          clock_in_method?: "gps" | "qr" | "manual" | "face" | undefined
          clock_out_method?: string | null | undefined
          status?: "present" | "absent" | "half_day" | "late" | "holiday" | "leave" | undefined
          working_hours?: number | null | undefined
          overtime_hours?: number | undefined
          notes?: string | null | undefined
          approved_by?: string | null | undefined
          is_synced?: boolean | undefined
          created_at?: string | undefined
          updated_at?: string | undefined
        }
        Update: {
          id?: string | undefined
          tenant_id?: string | undefined
          employee_id?: string | undefined
          site_id?: string | null | undefined
          date?: string | undefined
          clock_in?: string | null | undefined
          clock_out?: string | null | undefined
          clock_in_lat?: number | null | undefined
          clock_in_lng?: number | null | undefined
          clock_out_lat?: number | null | undefined
          clock_out_lng?: number | null | undefined
          clock_in_method?: "gps" | "qr" | "manual" | "face" | undefined
          clock_out_method?: string | null | undefined
          status?: "present" | "absent" | "half_day" | "late" | "holiday" | "leave" | undefined
          working_hours?: number | null | undefined
          overtime_hours?: number | undefined
          notes?: string | null | undefined
          approved_by?: string | null | undefined
          is_synced?: boolean | undefined
          created_at?: string | undefined
          updated_at?: string | undefined
        }
        Relationships: [
          {
            foreignKeyName: "attendance_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          }
        ]
      }
      payroll: {
        Row: {
          id: string
          tenant_id: string
          employee_id: string
          month: number
          year: number
          basic_salary: number
          present_days: number
          absent_days: number
          overtime_hours: number
          overtime_amount: number
          allowances: Json
          deductions: Json
          total_allowances: number
          total_deductions: number
          advance_deduction: number
          net_salary: number
          status: "draft" | "approved" | "paid"
          payment_method: "cash" | "bank" | "cheque"
          payment_date: string | null
          payslip_url: string | null
          approved_by: string | null
          notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string | undefined
          tenant_id: string
          employee_id: string
          month: number
          year: number
          basic_salary: number
          present_days?: number | undefined
          absent_days?: number | undefined
          overtime_hours?: number | undefined
          overtime_amount?: number | undefined
          allowances?: Json | undefined
          deductions?: Json | undefined
          total_allowances?: number | undefined
          total_deductions?: number | undefined
          advance_deduction?: number | undefined
          net_salary: number
          status?: "draft" | "approved" | "paid" | undefined
          payment_method?: "cash" | "bank" | "cheque" | undefined
          payment_date?: string | null | undefined
          payslip_url?: string | null | undefined
          approved_by?: string | null | undefined
          notes?: string | null | undefined
          created_at?: string | undefined
          updated_at?: string | undefined
        }
        Update: {
          id?: string | undefined
          tenant_id?: string | undefined
          employee_id?: string | undefined
          month?: number | undefined
          year?: number | undefined
          basic_salary?: number | undefined
          present_days?: number | undefined
          absent_days?: number | undefined
          overtime_hours?: number | undefined
          overtime_amount?: number | undefined
          allowances?: Json | undefined
          deductions?: Json | undefined
          total_allowances?: number | undefined
          total_deductions?: number | undefined
          advance_deduction?: number | undefined
          net_salary?: number | undefined
          status?: "draft" | "approved" | "paid" | undefined
          payment_method?: "cash" | "bank" | "cheque" | undefined
          payment_date?: string | null | undefined
          payslip_url?: string | null | undefined
          approved_by?: string | null | undefined
          notes?: string | null | undefined
          created_at?: string | undefined
          updated_at?: string | undefined
        }
        Relationships: [
          {
            foreignKeyName: "payroll_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          }
        ]
      }
      materials: {
        Row: {
          id: string
          tenant_id: string
          warehouse_id: string | null
          category_id: string | null
          name: string
          code: string | null
          description: string | null
          unit: string
          quantity: number
          min_quantity: number
          unit_cost: number
          qr_code: string | null
          barcode: string | null
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string | undefined
          tenant_id: string
          warehouse_id?: string | null | undefined
          category_id?: string | null | undefined
          name: string
          code?: string | null | undefined
          description?: string | null | undefined
          unit: string
          quantity?: number | undefined
          min_quantity?: number | undefined
          unit_cost?: number | undefined
          qr_code?: string | null | undefined
          barcode?: string | null | undefined
          is_active?: boolean | undefined
          created_at?: string | undefined
          updated_at?: string | undefined
        }
        Update: {
          id?: string | undefined
          tenant_id?: string | undefined
          warehouse_id?: string | null | undefined
          category_id?: string | null | undefined
          name?: string | undefined
          code?: string | null | undefined
          description?: string | null | undefined
          unit?: string | undefined
          quantity?: number | undefined
          min_quantity?: number | undefined
          unit_cost?: number | undefined
          qr_code?: string | null | undefined
          barcode?: string | null | undefined
          is_active?: boolean | undefined
          created_at?: string | undefined
          updated_at?: string | undefined
        }
        Relationships: []
      }
      vendors: {
        Row: {
          id: string
          tenant_id: string
          name: string
          contact_person: string | null
          email: string | null
          phone: string
          address: string | null
          ntn: string | null
          bank_name: string | null
          bank_account: string | null
          credit_limit: number
          payment_terms: number
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string | undefined
          tenant_id: string
          name: string
          contact_person?: string | null | undefined
          email?: string | null | undefined
          phone: string
          address?: string | null | undefined
          ntn?: string | null | undefined
          bank_name?: string | null | undefined
          bank_account?: string | null | undefined
          credit_limit?: number | undefined
          payment_terms?: number | undefined
          is_active?: boolean | undefined
          created_at?: string | undefined
          updated_at?: string | undefined
        }
        Update: {
          id?: string | undefined
          tenant_id?: string | undefined
          name?: string | undefined
          contact_person?: string | null | undefined
          email?: string | null | undefined
          phone?: string | undefined
          address?: string | null | undefined
          ntn?: string | null | undefined
          bank_name?: string | null | undefined
          bank_account?: string | null | undefined
          credit_limit?: number | undefined
          payment_terms?: number | undefined
          is_active?: boolean | undefined
          created_at?: string | undefined
          updated_at?: string | undefined
        }
        Relationships: []
      }
      purchase_orders: {
        Row: {
          id: string
          tenant_id: string
          po_number: string
          vendor_id: string
          site_id: string | null
          project_id: string | null
          status: "draft" | "pending_approval" | "approved" | "ordered" | "partial" | "received" | "cancelled"
          order_date: string
          expected_delivery: string | null
          subtotal: number
          tax_amount: number
          discount_amount: number
          total_amount: number
          paid_amount: number
          notes: string | null
          terms: string | null
          approved_by: string | null
          created_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string | undefined
          tenant_id: string
          po_number: string
          vendor_id: string
          site_id?: string | null | undefined
          project_id?: string | null | undefined
          status?: "draft" | "pending_approval" | "approved" | "ordered" | "partial" | "received" | "cancelled" | undefined
          order_date: string
          expected_delivery?: string | null | undefined
          subtotal?: number | undefined
          tax_amount?: number | undefined
          discount_amount?: number | undefined
          total_amount?: number | undefined
          paid_amount?: number | undefined
          notes?: string | null | undefined
          terms?: string | null | undefined
          approved_by?: string | null | undefined
          created_by?: string | null | undefined
          created_at?: string | undefined
          updated_at?: string | undefined
        }
        Update: {
          id?: string | undefined
          tenant_id?: string | undefined
          po_number?: string | undefined
          vendor_id?: string | undefined
          site_id?: string | null | undefined
          project_id?: string | null | undefined
          status?: "draft" | "pending_approval" | "approved" | "ordered" | "partial" | "received" | "cancelled" | undefined
          order_date?: string | undefined
          expected_delivery?: string | null | undefined
          subtotal?: number | undefined
          tax_amount?: number | undefined
          discount_amount?: number | undefined
          total_amount?: number | undefined
          paid_amount?: number | undefined
          notes?: string | null | undefined
          terms?: string | null | undefined
          approved_by?: string | null | undefined
          created_by?: string | null | undefined
          created_at?: string | undefined
          updated_at?: string | undefined
        }
        Relationships: [
          {
            foreignKeyName: "purchase_orders_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "vendors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_orders_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          }
        ]
      }
      invoices: {
        Row: {
          id: string
          tenant_id: string
          invoice_number: string
          client_id: string | null
          project_id: string | null
          type: "invoice" | "bill" | "credit_note" | "debit_note"
          status: "draft" | "sent" | "partial" | "paid" | "overdue" | "cancelled"
          issue_date: string
          due_date: string | null
          subtotal: number
          tax_rate: number
          tax_amount: number
          discount_amount: number
          total_amount: number
          paid_amount: number
          balance: number
          notes: string | null
          terms: string | null
          created_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string | undefined
          tenant_id: string
          invoice_number: string
          client_id?: string | null | undefined
          project_id?: string | null | undefined
          type?: "invoice" | "bill" | "credit_note" | "debit_note" | undefined
          status?: "draft" | "sent" | "partial" | "paid" | "overdue" | "cancelled" | undefined
          issue_date: string
          due_date?: string | null | undefined
          subtotal?: number | undefined
          tax_rate?: number | undefined
          tax_amount?: number | undefined
          discount_amount?: number | undefined
          total_amount?: number | undefined
          paid_amount?: number | undefined
          balance?: number | undefined
          notes?: string | null | undefined
          terms?: string | null | undefined
          created_by?: string | null | undefined
          created_at?: string | undefined
          updated_at?: string | undefined
        }
        Update: {
          id?: string | undefined
          tenant_id?: string | undefined
          invoice_number?: string | undefined
          client_id?: string | null | undefined
          project_id?: string | null | undefined
          type?: "invoice" | "bill" | "credit_note" | "debit_note" | undefined
          status?: "draft" | "sent" | "partial" | "paid" | "overdue" | "cancelled" | undefined
          issue_date?: string | undefined
          due_date?: string | null | undefined
          subtotal?: number | undefined
          tax_rate?: number | undefined
          tax_amount?: number | undefined
          discount_amount?: number | undefined
          total_amount?: number | undefined
          paid_amount?: number | undefined
          balance?: number | undefined
          notes?: string | null | undefined
          terms?: string | null | undefined
          created_by?: string | null | undefined
          created_at?: string | undefined
          updated_at?: string | undefined
        }
        Relationships: [
          {
            foreignKeyName: "invoices_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          }
        ]
      }
      projects: {
        Row: {
          id: string
          tenant_id: string
          client_id: string | null
          site_id: string | null
          name: string
          code: string | null
          description: string | null
          status: "planning" | "active" | "on_hold" | "completed" | "cancelled"
          start_date: string | null
          end_date: string | null
          contract_value: number
          budget: number
          actual_cost: number
          progress_percentage: number
          manager_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string | undefined
          tenant_id: string
          client_id?: string | null | undefined
          site_id?: string | null | undefined
          name: string
          code?: string | null | undefined
          description?: string | null | undefined
          status?: "planning" | "active" | "on_hold" | "completed" | "cancelled" | undefined
          start_date?: string | null | undefined
          end_date?: string | null | undefined
          contract_value?: number | undefined
          budget?: number | undefined
          actual_cost?: number | undefined
          progress_percentage?: number | undefined
          manager_id?: string | null | undefined
          created_at?: string | undefined
          updated_at?: string | undefined
        }
        Update: {
          id?: string | undefined
          tenant_id?: string | undefined
          client_id?: string | null | undefined
          site_id?: string | null | undefined
          name?: string | undefined
          code?: string | null | undefined
          description?: string | null | undefined
          status?: "planning" | "active" | "on_hold" | "completed" | "cancelled" | undefined
          start_date?: string | null | undefined
          end_date?: string | null | undefined
          contract_value?: number | undefined
          budget?: number | undefined
          actual_cost?: number | undefined
          progress_percentage?: number | undefined
          manager_id?: string | null | undefined
          created_at?: string | undefined
          updated_at?: string | undefined
        }
        Relationships: [
          {
            foreignKeyName: "projects_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projects_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          }
        ]
      }
      sites: {
        Row: {
          id: string
          tenant_id: string
          name: string
          location: string | null
          latitude: number | null
          longitude: number | null
          radius_meters: number
          manager_id: string | null
          status: "active" | "completed" | "on_hold"
          start_date: string | null
          end_date: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string | undefined
          tenant_id: string
          name: string
          location?: string | null | undefined
          latitude?: number | null | undefined
          longitude?: number | null | undefined
          radius_meters?: number | undefined
          manager_id?: string | null | undefined
          status?: "active" | "completed" | "on_hold" | undefined
          start_date?: string | null | undefined
          end_date?: string | null | undefined
          created_at?: string | undefined
          updated_at?: string | undefined
        }
        Update: {
          id?: string | undefined
          tenant_id?: string | undefined
          name?: string | undefined
          location?: string | null | undefined
          latitude?: number | null | undefined
          longitude?: number | null | undefined
          radius_meters?: number | undefined
          manager_id?: string | null | undefined
          status?: "active" | "completed" | "on_hold" | undefined
          start_date?: string | null | undefined
          end_date?: string | null | undefined
          created_at?: string | undefined
          updated_at?: string | undefined
        }
        Relationships: []
      }
      warehouses: {
        Row: {
          id: string
          tenant_id: string
          name: string
          location: string | null
          site_id: string | null
          manager_id: string | null
          is_active: boolean
          created_at: string
        }
        Insert: {
          id?: string | undefined
          tenant_id: string
          name: string
          location?: string | null | undefined
          site_id?: string | null | undefined
          manager_id?: string | null | undefined
          is_active?: boolean | undefined
          created_at?: string | undefined
        }
        Update: {
          id?: string | undefined
          tenant_id?: string | undefined
          name?: string | undefined
          location?: string | null | undefined
          site_id?: string | null | undefined
          manager_id?: string | null | undefined
          is_active?: boolean | undefined
          created_at?: string | undefined
        }
        Relationships: []
      }
      notifications: {
        Row: {
          id: string
          tenant_id: string
          user_id: string | null
          title: string
          message: string
          type: "info" | "success" | "warning" | "error"
          category: string | null
          reference_id: string | null
          is_read: boolean
          created_at: string
        }
        Insert: {
          id?: string | undefined
          tenant_id: string
          user_id?: string | null | undefined
          title: string
          message: string
          type?: "info" | "success" | "warning" | "error" | undefined
          category?: string | null | undefined
          reference_id?: string | null | undefined
          is_read?: boolean | undefined
          created_at?: string | undefined
        }
        Update: {
          id?: string | undefined
          tenant_id?: string | undefined
          user_id?: string | null | undefined
          title?: string | undefined
          message?: string | undefined
          type?: "info" | "success" | "warning" | "error" | undefined
          category?: string | null | undefined
          reference_id?: string | null | undefined
          is_read?: boolean | undefined
          created_at?: string | undefined
        }
        Relationships: []
      }
      activity_logs: {
        Row: {
          id: string
          tenant_id: string | null
          user_id: string | null
          action: string
          resource_type: string | null
          resource_id: string | null
          old_data: Json
          new_data: Json
          ip_address: string | null
          user_agent: string | null
          created_at: string
        }
        Insert: {
          id?: string | undefined
          tenant_id?: string | null | undefined
          user_id?: string | null | undefined
          action: string
          resource_type?: string | null | undefined
          resource_id?: string | null | undefined
          old_data?: Json | undefined
          new_data?: Json | undefined
          ip_address?: string | null | undefined
          user_agent?: string | null | undefined
          created_at?: string | undefined
        }
        Update: {
          id?: string | undefined
          tenant_id?: string | null | undefined
          user_id?: string | null | undefined
          action?: string | undefined
          resource_type?: string | null | undefined
          resource_id?: string | null | undefined
          old_data?: Json | undefined
          new_data?: Json | undefined
          ip_address?: string | null | undefined
          user_agent?: string | null | undefined
          created_at?: string | undefined
        }
        Relationships: []
      }
      stock_movements: {
        Row: {
          id: string
          tenant_id: string
          material_id: string
          warehouse_id: string | null
          site_id: string | null
          type: "stock_in" | "stock_out" | "transfer" | "damage" | "return" | "adjustment"
          quantity: number
          unit_cost: number | null
          reference_no: string | null
          notes: string | null
          created_by: string | null
          created_at: string
        }
        Insert: {
          id?: string | undefined
          tenant_id: string
          material_id: string
          warehouse_id?: string | null | undefined
          site_id?: string | null | undefined
          type: "stock_in" | "stock_out" | "transfer" | "damage" | "return" | "adjustment"
          quantity: number
          unit_cost?: number | null | undefined
          reference_no?: string | null | undefined
          notes?: string | null | undefined
          created_by?: string | null | undefined
          created_at?: string | undefined
        }
        Update: {
          id?: string | undefined
          tenant_id?: string | undefined
          material_id?: string | undefined
          warehouse_id?: string | null | undefined
          site_id?: string | null | undefined
          type?: "stock_in" | "stock_out" | "transfer" | "damage" | "return" | "adjustment" | undefined
          quantity?: number | undefined
          unit_cost?: number | null | undefined
          reference_no?: string | null | undefined
          notes?: string | null | undefined
          created_by?: string | null | undefined
          created_at?: string | undefined
        }
        Relationships: []
      }
      payments: {
        Row: {
          id: string
          tenant_id: string
          invoice_id: string | null
          po_id: string | null
          type: "received" | "made" | "advance" | "refund"
          amount: number
          payment_date: string
          payment_method: "cash" | "bank" | "cheque" | "online"
          reference_no: string | null
          notes: string | null
          created_by: string | null
          created_at: string
        }
        Insert: {
          id?: string | undefined
          tenant_id: string
          invoice_id?: string | null | undefined
          po_id?: string | null | undefined
          type: "received" | "made" | "advance" | "refund"
          amount: number
          payment_date: string
          payment_method: "cash" | "bank" | "cheque" | "online"
          reference_no?: string | null | undefined
          notes?: string | null | undefined
          created_by?: string | null | undefined
          created_at?: string | undefined
        }
        Update: {
          id?: string | undefined
          tenant_id?: string | undefined
          invoice_id?: string | null | undefined
          po_id?: string | null | undefined
          type?: "received" | "made" | "advance" | "refund" | undefined
          amount?: number | undefined
          payment_date?: string | undefined
          payment_method?: "cash" | "bank" | "cheque" | "online" | undefined
          reference_no?: string | null | undefined
          notes?: string | null | undefined
          created_by?: string | null | undefined
          created_at?: string | undefined
        }
        Relationships: [
          {
            foreignKeyName: "payments_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          }
        ]
      }
      boq_items: {
        Row: {
          id: string
          tenant_id: string
          project_id: string
          item_no: string | null
          description: string
          unit: string
          quantity: number
          unit_rate: number
          total_amount: number
          actual_quantity: number
          actual_amount: number
          category: string | null
          created_at: string
        }
        Insert: {
          id?: string | undefined
          tenant_id: string
          project_id: string
          item_no?: string | null | undefined
          description: string
          unit: string
          quantity?: number | undefined
          unit_rate?: number | undefined
          total_amount?: number | undefined
          actual_quantity?: number | undefined
          actual_amount?: number | undefined
          category?: string | null | undefined
          created_at?: string | undefined
        }
        Update: {
          id?: string | undefined
          tenant_id?: string | undefined
          project_id?: string | undefined
          item_no?: string | null | undefined
          description?: string | undefined
          unit?: string | undefined
          quantity?: number | undefined
          unit_rate?: number | undefined
          total_amount?: number | undefined
          actual_quantity?: number | undefined
          actual_amount?: number | undefined
          category?: string | null | undefined
          created_at?: string | undefined
        }
        Relationships: []
      }
      milestones: {
        Row: {
          id: string
          tenant_id: string
          project_id: string
          name: string
          description: string | null
          due_date: string | null
          completion_date: string | null
          status: "pending" | "in_progress" | "completed" | "delayed"
          progress: number
          created_at: string
        }
        Insert: {
          id?: string | undefined
          tenant_id: string
          project_id: string
          name: string
          description?: string | null | undefined
          due_date?: string | null | undefined
          completion_date?: string | null | undefined
          status?: "pending" | "in_progress" | "completed" | "delayed" | undefined
          progress?: number | undefined
          created_at?: string | undefined
        }
        Update: {
          id?: string | undefined
          tenant_id?: string | undefined
          project_id?: string | undefined
          name?: string | undefined
          description?: string | null | undefined
          due_date?: string | null | undefined
          completion_date?: string | null | undefined
          status?: "pending" | "in_progress" | "completed" | "delayed" | undefined
          progress?: number | undefined
          created_at?: string | undefined
        }
        Relationships: []
      }
      daily_progress: {
        Row: {
          id: string
          tenant_id: string
          project_id: string
          site_id: string | null
          date: string
          work_done: string | null
          progress_percentage: number
          weather: string | null
          workers_count: number
          issues: string | null
          photos: Json
          created_by: string | null
          created_at: string
        }
        Insert: {
          id?: string | undefined
          tenant_id: string
          project_id: string
          site_id?: string | null | undefined
          date: string
          work_done?: string | null | undefined
          progress_percentage?: number | undefined
          weather?: string | null | undefined
          workers_count?: number | undefined
          issues?: string | null | undefined
          photos?: Json | undefined
          created_by?: string | null | undefined
          created_at?: string | undefined
        }
        Update: {
          id?: string | undefined
          tenant_id?: string | undefined
          project_id?: string | undefined
          site_id?: string | null | undefined
          date?: string | undefined
          work_done?: string | null | undefined
          progress_percentage?: number | undefined
          weather?: string | null | undefined
          workers_count?: number | undefined
          issues?: string | null | undefined
          photos?: Json | undefined
          created_by?: string | null | undefined
          created_at?: string | undefined
        }
        Relationships: []
      }
      clients: {
        Row: {
          id: string
          tenant_id: string
          name: string
          contact_person: string | null
          email: string | null
          phone: string | null
          address: string | null
          ntn: string | null
          credit_limit: number
          is_active: boolean
          created_at: string
        }
        Insert: {
          id?: string | undefined
          tenant_id: string
          name: string
          contact_person?: string | null | undefined
          email?: string | null | undefined
          phone?: string | null | undefined
          address?: string | null | undefined
          ntn?: string | null | undefined
          credit_limit?: number | undefined
          is_active?: boolean | undefined
          created_at?: string | undefined
        }
        Update: {
          id?: string | undefined
          tenant_id?: string | undefined
          name?: string | undefined
          contact_person?: string | null | undefined
          email?: string | null | undefined
          phone?: string | null | undefined
          address?: string | null | undefined
          ntn?: string | null | undefined
          credit_limit?: number | undefined
          is_active?: boolean | undefined
          created_at?: string | undefined
        }
        Relationships: []
      }
      expenses: {
        Row: {
          id: string
          tenant_id: string
          project_id: string | null
          site_id: string | null
          category: string
          description: string
          amount: number
          expense_date: string
          payment_method: string
          receipt_url: string | null
          approved_by: string | null
          status: "pending" | "approved" | "rejected"
          created_by: string | null
          created_at: string
        }
        Insert: {
          id?: string | undefined
          tenant_id: string
          project_id?: string | null | undefined
          site_id?: string | null | undefined
          category: string
          description: string
          amount: number
          expense_date: string
          payment_method: string
          receipt_url?: string | null | undefined
          approved_by?: string | null | undefined
          status?: "pending" | "approved" | "rejected" | undefined
          created_by?: string | null | undefined
          created_at?: string | undefined
        }
        Update: {
          id?: string | undefined
          tenant_id?: string | undefined
          project_id?: string | null | undefined
          site_id?: string | null | undefined
          category?: string | undefined
          description?: string | undefined
          amount?: number | undefined
          expense_date?: string | undefined
          payment_method?: string | undefined
          receipt_url?: string | null | undefined
          approved_by?: string | null | undefined
          status?: "pending" | "approved" | "rejected" | undefined
          created_by?: string | null | undefined
          created_at?: string | undefined
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      register_company: {
        Args: {
          p_user_id:   string
          p_full_name: string
          p_email:     string
          p_phone:     string
          p_company:   string
          p_slug:      string
        }
        Returns: string
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

// Named types for component use
export type Tenant = Database["public"]["Tables"]["tenants"]["Row"]
export type Profile = Database["public"]["Tables"]["profiles"]["Row"]
export type Employee = Database["public"]["Tables"]["employees"]["Row"]
export type Attendance = Database["public"]["Tables"]["attendance"]["Row"]
export type Payroll = Database["public"]["Tables"]["payroll"]["Row"]
export type Material = Database["public"]["Tables"]["materials"]["Row"]
export type Vendor = Database["public"]["Tables"]["vendors"]["Row"]
export type PurchaseOrder = Database["public"]["Tables"]["purchase_orders"]["Row"]
export type Invoice = Database["public"]["Tables"]["invoices"]["Row"]
export type Project = Database["public"]["Tables"]["projects"]["Row"]
export type Site = Database["public"]["Tables"]["sites"]["Row"]
export type Warehouse = Database["public"]["Tables"]["warehouses"]["Row"]
export type Notification = Database["public"]["Tables"]["notifications"]["Row"]
export type ActivityLog = Database["public"]["Tables"]["activity_logs"]["Row"]
export type StockMovement = Database["public"]["Tables"]["stock_movements"]["Row"]
export type Payment = Database["public"]["Tables"]["payments"]["Row"]
export type BOQItem = Database["public"]["Tables"]["boq_items"]["Row"]
export type Milestone = Database["public"]["Tables"]["milestones"]["Row"]
export type DailyProgress = Database["public"]["Tables"]["daily_progress"]["Row"]
export type Client = Database["public"]["Tables"]["clients"]["Row"]
export type Expense = Database["public"]["Tables"]["expenses"]["Row"]

export type Department = {
  id: string
  tenant_id: string
  name: string
  description: string | null
  manager_id: string | null
  created_at: string
}

export type SalaryAdvance = {
  id: string
  tenant_id: string
  employee_id: string
  amount: number
  reason: string | null
  request_date: string
  status: "pending" | "approved" | "rejected" | "paid"
  approved_by: string | null
  repayment_months: number
  amount_per_month: number | null
  total_repaid: number
  created_at: string
}

export type MaterialCategory = {
  id: string
  tenant_id: string
  name: string
  description: string | null
  unit: string
  created_at: string
}
