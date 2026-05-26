"use client";

import { useEffect, useState, useCallback } from "react";
import { ChevronLeft, ChevronRight, DollarSign, TrendingUp, ChevronDown, ChevronUp, Banknote, CreditCard, Calendar } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useSupabase } from "@/hooks/useSupabase";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/hooks/useLanguage";
import { formatCurrency, getStatusColor } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface PayrollRecord {
  id: string;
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
  status: string;
  payment_method: string;
  payment_date: string | null;
  notes: string | null;
}

const METHOD_ICON: Record<string, React.ReactNode> = {
  cash:          <Banknote className="h-4 w-4 text-emerald-500" />,
  bank:          <CreditCard className="h-4 w-4 text-blue-500" />,
  bank_transfer: <CreditCard className="h-4 w-4 text-blue-500" />,
  cheque:        <DollarSign className="h-4 w-4 text-purple-500" />,
};

export function SalaryView() {
  const supabase = useSupabase();
  const { profile, tenantId } = useAuth();
  const { t, locale } = useLanguage();

  const today = new Date();
  const [viewMonth, setViewMonth] = useState(today.getMonth() + 1);
  const [viewYear,  setViewYear]  = useState(today.getFullYear());
  const [current,   setCurrent]   = useState<PayrollRecord | null>(null);
  const [history,   setHistory]   = useState<PayrollRecord[]>([]);
  const [expanded,  setExpanded]  = useState(false);
  const [loading,   setLoading]   = useState(true);

  // Locale-aware month name
  const monthName = new Intl.DateTimeFormat(locale, { month: "long" }).format(new Date(viewYear, viewMonth - 1, 1));

  const fetchData = useCallback(async () => {
    if (!profile?.employee_id || !tenantId) { setLoading(false); return; }
    setLoading(true);
    const [curData, histData] = await Promise.all([
      supabase.from("payroll").select("*").eq("tenant_id", tenantId).eq("employee_id", profile.employee_id).eq("month", viewMonth).eq("year", viewYear).single(),
      supabase.from("payroll").select("id,month,year,net_salary,status,payment_method,payment_date").eq("tenant_id", tenantId).eq("employee_id", profile.employee_id).order("year", { ascending: false }).order("month", { ascending: false }).limit(12),
    ]);
    setCurrent(curData.data as PayrollRecord | null);
    setHistory((histData.data || []) as PayrollRecord[]);
    setLoading(false);
  }, [profile, tenantId, supabase, viewMonth, viewYear]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const prev = () => {
    if (viewMonth === 1) { setViewMonth(12); setViewYear((y) => y - 1); }
    else setViewMonth((m) => m - 1);
  };
  const next = () => {
    if (viewYear === today.getFullYear() && viewMonth >= today.getMonth() + 1) return;
    if (viewMonth === 12) { setViewMonth(1); setViewYear((y) => y + 1); }
    else setViewMonth((m) => m + 1);
  };

  const perDay = current && current.present_days > 0
    ? current.basic_salary / 30
    : 0;

  return (
    <div className="space-y-4 p-4 md:p-6">

      {/* ── Month navigator ──────────────────────────────────── */}
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl" onClick={prev}>
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <p className="text-base font-bold text-slate-800">{monthName} {viewYear}</p>
        <Button
          variant="ghost"
          size="icon"
          className="h-9 w-9 rounded-xl"
          onClick={next}
          disabled={viewYear === today.getFullYear() && viewMonth >= today.getMonth() + 1}
        >
          <ChevronRight className="h-5 w-5" />
        </Button>
      </div>

      {/* ── Main content: hero + breakdown on left, history on right (desktop) */}
      <div className="md:grid md:grid-cols-[1fr_320px] md:gap-6 md:items-start space-y-4 md:space-y-0">
      <div className="space-y-4">

      {/* ── Net salary hero card ─────────────────────────────── */}
      {loading ? (
        <div className="h-44 bg-slate-100 rounded-2xl animate-pulse" />
      ) : !current ? (
        <Card className="border-slate-100">
          <CardContent className="py-12 text-center">
            <DollarSign className="h-12 w-12 text-slate-300 mx-auto mb-3" />
            <p className="font-semibold text-slate-500">{t("employee.noPayroll")}</p>
            <p className="text-xs text-slate-400 mt-1">{t("employee.contactAdmin")}</p>
          </CardContent>
        </Card>
      ) : (
        <div className={cn(
          "rounded-2xl p-5 text-white shadow-lg",
          current.status === "paid"     ? "bg-gradient-to-br from-emerald-500 to-emerald-600" :
          current.status === "approved" ? "bg-gradient-to-br from-blue-500 to-blue-600" :
                                          "bg-gradient-to-br from-orange-500 to-orange-600"
        )}>
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-sm opacity-80">{t("dashboard.netSalary")}</p>
              <p className="text-4xl font-bold mt-1">{formatCurrency(current.net_salary)}</p>
            </div>
            <Badge className={cn(
              "text-xs font-semibold capitalize border-0",
              current.status === "paid" ? "bg-white/20 text-white" : "bg-white/20 text-white"
            )}>
              {current.status}
            </Badge>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center border-t border-white/20 pt-3">
            <div>
              <p className="text-xs opacity-60">{t("employee.daysPresent")}</p>
              <p className="font-bold text-lg">{current.present_days}</p>
            </div>
            <div>
              <p className="text-xs opacity-60">{t("attendance.absent")}</p>
              <p className="font-bold text-lg">{current.absent_days}</p>
            </div>
            <div>
              <p className="text-xs opacity-60">{t("employee.otHours")}</p>
              <p className="font-bold text-lg">{current.overtime_hours}</p>
            </div>
          </div>

          {current.payment_date && (
            <div className="flex items-center gap-1.5 mt-3 pt-3 border-t border-white/20 text-xs opacity-70">
              <Calendar className="h-3 w-3" />
              {t("employee.paidOn", { date: new Intl.DateTimeFormat(locale, { month: "long", day: "numeric", year: "numeric" }).format(new Date(current.payment_date)) })}
            </div>
          )}
        </div>
      )}

      {/* ── Salary breakdown ─────────────────────────────────── */}
      {current && (
        <Card className="border-slate-100">
          <button
            onClick={() => setExpanded((e) => !e)}
            className="w-full flex items-center justify-between px-4 py-3 border-b border-slate-100"
          >
            <p className="text-sm font-semibold text-slate-800">{t("employee.salaryBreakdown")}</p>
            {expanded ? <ChevronUp className="h-4 w-4 text-slate-400" /> : <ChevronDown className="h-4 w-4 text-slate-400" />}
          </button>

          {expanded && (
            <CardContent className="p-4 space-y-2 text-sm">
              {/* Earnings */}
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide mt-1">{t("employee.earnings")}</p>
              {[
                { label: t("payroll.basicSalary"),      value: current.basic_salary,               type: "+" },
                { label: t("employee.perDayRate"),       value: perDay.toFixed(2),                  type: "=" },
                { label: t("employee.earnedDays"),       value: perDay * current.present_days,      type: "+" },
                { label: t("employee.overtimePay"),      value: current.overtime_amount,            type: "+" },
                { label: t("payroll.allowances"),        value: current.total_allowances,           type: "+" },
              ].map(({ label, value, type }) => (
                <div key={label} className="flex items-center justify-between py-1.5 border-b border-slate-50">
                  <span className="text-slate-500">{label}</span>
                  <span className={cn("font-semibold", type === "+" ? "text-emerald-700" : "text-slate-700")}>
                    {type !== "=" ? formatCurrency(Number(value)) : `${formatCurrency(Number(value))}/day`}
                  </span>
                </div>
              ))}

              {/* Deductions */}
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide mt-3">{t("payroll.deductions")}</p>
              {[
                { label: t("employee.absentDeductions"), value: perDay * current.absent_days },
                { label: t("employee.otherDeductions"),  value: current.total_deductions },
                { label: t("employee.advanceDeduction"), value: current.advance_deduction },
              ].map(({ label, value }) => (
                <div key={label} className="flex items-center justify-between py-1.5 border-b border-slate-50">
                  <span className="text-slate-500">{label}</span>
                  <span className="font-semibold text-red-500">− {formatCurrency(value)}</span>
                </div>
              ))}

              {/* Net */}
              <div className="flex items-center justify-between py-2 mt-2 border-t-2 border-slate-200">
                <span className="font-bold text-slate-800">{t("dashboard.netSalary")}</span>
                <span className="font-bold text-emerald-700 text-lg">{formatCurrency(current.net_salary)}</span>
              </div>

              {/* Payment method */}
              <div className="flex items-center gap-2 pt-2 text-xs text-slate-500">
                {METHOD_ICON[current.payment_method] || <DollarSign className="h-4 w-4" />}
                <span className="capitalize">{current.payment_method?.replace("_", " ")}</span>
              </div>

              {current.notes && (
                <div className="mt-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <p className="text-xs text-slate-500"><strong>Note:</strong> {current.notes}</p>
                </div>
              )}
            </CardContent>
          )}
        </Card>
      )}

      </div>{/* end left column */}

      {/* ── Payroll history (right column on desktop) ────────── */}
      <div>
        <p className="text-sm font-semibold text-slate-800 mb-3">{t("employee.payrollHistory")}</p>
        {history.length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-6">{t("employee.noHistory")}</p>
        ) : (
          <div className="space-y-2">
            {history.map((h) => {
              const histMonthName = new Intl.DateTimeFormat(locale, { month: "long" }).format(new Date(h.year, h.month - 1, 1));
              return (
                <button
                  key={h.id}
                  onClick={() => { setViewMonth(h.month); setViewYear(h.year); }}
                  className={cn(
                    "w-full text-left rounded-xl border border-slate-100 bg-white p-3 flex items-center gap-3 hover:shadow-sm transition-all",
                    viewMonth === h.month && viewYear === h.year ? "ring-2 ring-orange-400" : ""
                  )}
                >
                  <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center flex-shrink-0">
                    {METHOD_ICON[h.payment_method] || <DollarSign className="h-4 w-4 text-slate-400" />}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-slate-800">{histMonthName} {h.year}</p>
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium ${getStatusColor(h.status)}`}>
                      {h.status}
                    </span>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-sm text-emerald-700">{formatCurrency(h.net_salary)}</p>
                    {h.payment_date && (
                      <p className="text-[10px] text-slate-400 mt-0.5">
                        {new Intl.DateTimeFormat(locale, { month: "short", day: "numeric" }).format(new Date(h.payment_date))}
                      </p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      </div>{/* end md:grid-cols-2 */}
    </div>
  );
}
