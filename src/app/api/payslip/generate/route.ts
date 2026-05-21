import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { payroll_id } = await request.json();

    const { data: payroll, error } = await supabase
      .from("payroll")
      .select("*,employees(full_name,employee_code,designation,bank_name,bank_account),tenants(name,address,phone)")
      .eq("id", payroll_id)
      .single();

    if (error || !payroll) {
      return NextResponse.json({ error: "Payroll not found" }, { status: 404 });
    }

    const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

    const payslipData = {
      employee: {
        full_name: (payroll.employees as any)?.full_name,
        employee_code: (payroll.employees as any)?.employee_code,
        designation: (payroll.employees as any)?.designation || "—",
        bank_name: (payroll.employees as any)?.bank_name || "—",
        bank_account: (payroll.employees as any)?.bank_account || "—",
      },
      company: {
        name: (payroll.tenants as any)?.name,
        address: (payroll.tenants as any)?.address || "",
        phone: (payroll.tenants as any)?.phone || "",
      },
      payroll: {
        month_name: MONTHS[(payroll.month as number) - 1],
        year: payroll.year,
        basic_salary: payroll.basic_salary,
        present_days: payroll.present_days,
        absent_days: payroll.absent_days,
        overtime_hours: payroll.overtime_hours,
        overtime_amount: payroll.overtime_amount,
        total_allowances: payroll.total_allowances,
        total_deductions: payroll.total_deductions,
        advance_deduction: payroll.advance_deduction,
        net_salary: payroll.net_salary,
        payment_method: payroll.payment_method,
      },
    };

    return NextResponse.json({ payslip: payslipData });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
