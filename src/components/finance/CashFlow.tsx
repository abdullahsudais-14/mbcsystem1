"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useSupabase } from "@/hooks/useSupabase";
import { useAuth } from "@/hooks/useAuth";
import { formatCurrency } from "@/lib/utils";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

interface MonthlyData {
  name: string;
  income: number;
  expense: number;
}

export function CashFlow() {
  const supabase = useSupabase();
  const { tenantId } = useAuth();
  const [data, setData] = useState<MonthlyData[]>([]);
  const [totals, setTotals] = useState({ income: 0, expense: 0 });

  useEffect(() => {
    if (!tenantId) return;
    const fetch = async () => {
      const months: MonthlyData[] = [];
      const now = new Date();
      let totalIncome = 0, totalExpense = 0;

      for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const from = d.toISOString().split("T")[0];
        const to = new Date(d.getFullYear(), d.getMonth() + 1, 0).toISOString().split("T")[0];

        const [income, expense] = await Promise.all([
          supabase.from("payments").select("amount").eq("tenant_id", tenantId).eq("type", "received").gte("payment_date", from).lte("payment_date", to),
          supabase.from("payments").select("amount").eq("tenant_id", tenantId).eq("type", "made").gte("payment_date", from).lte("payment_date", to),
        ]);

        const incomeTotal = income.data?.reduce((s, p) => s + p.amount, 0) || 0;
        const expenseTotal = expense.data?.reduce((s, p) => s + p.amount, 0) || 0;

        totalIncome += incomeTotal;
        totalExpense += expenseTotal;

        months.push({
          name: d.toLocaleDateString("en-US", { month: "short" }),
          income: incomeTotal,
          expense: expenseTotal,
        });
      }
      setData(months);
      setTotals({ income: totalIncome, expense: totalExpense });
    };
    fetch();
  }, [tenantId, supabase]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm font-semibold">Cash Flow (6 Months)</CardTitle>
        <div className="flex gap-4 text-sm">
          <div>
            <p className="text-slate-400 text-xs">Total Income</p>
            <p className="font-bold text-green-600">{formatCurrency(totals.income)}</p>
          </div>
          <div>
            <p className="text-slate-400 text-xs">Total Expense</p>
            <p className="font-bold text-red-500">{formatCurrency(totals.expense)}</p>
          </div>
          <div>
            <p className="text-slate-400 text-xs">Net</p>
            <p className={`font-bold ${totals.income - totals.expense >= 0 ? "text-green-600" : "text-red-500"}`}>
              {formatCurrency(totals.income - totals.expense)}
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
            <Tooltip formatter={(v) => formatCurrency(v as number)} />
            <Area type="monotone" dataKey="income" stroke="#10b981" fill="#d1fae5" name="Income" />
            <Area type="monotone" dataKey="expense" stroke="#ef4444" fill="#fee2e2" name="Expense" />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
