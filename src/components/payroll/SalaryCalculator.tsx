"use client";

import { useState } from "react";
import { Calculator } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { formatCurrency } from "@/lib/utils";

export function SalaryCalculator() {
  const [basic, setBasic] = useState(0);
  const [presentDays, setPresentDays] = useState(26);
  const [totalDays, setTotalDays] = useState(30);
  const [overtimeHours, setOvertimeHours] = useState(0);
  const [overtimeRate, setOvertimeRate] = useState(0);
  const [allowances, setAllowances] = useState(0);
  const [deductions, setDeductions] = useState(0);
  const [advance, setAdvance] = useState(0);

  const earnedSalary = (basic / totalDays) * presentDays;
  const overtimeAmount = overtimeHours * overtimeRate;
  const gross = earnedSalary + overtimeAmount + allowances;
  const net = gross - deductions - advance;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm font-semibold flex items-center gap-2">
          <Calculator className="h-4 w-4 text-orange-500" />
          Salary Calculator
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <Label className="text-xs">Basic Salary</Label>
            <Input type="number" value={basic} onChange={(e) => setBasic(Number(e.target.value))} placeholder="0" />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Working Days in Month</Label>
            <Input type="number" value={totalDays} onChange={(e) => setTotalDays(Number(e.target.value))} />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Present Days</Label>
            <Input type="number" value={presentDays} onChange={(e) => setPresentDays(Number(e.target.value))} />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Overtime Hours</Label>
            <Input type="number" value={overtimeHours} onChange={(e) => setOvertimeHours(Number(e.target.value))} step="0.5" />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Overtime Rate/hr</Label>
            <Input type="number" value={overtimeRate} onChange={(e) => setOvertimeRate(Number(e.target.value))} />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Allowances</Label>
            <Input type="number" value={allowances} onChange={(e) => setAllowances(Number(e.target.value))} />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Deductions</Label>
            <Input type="number" value={deductions} onChange={(e) => setDeductions(Number(e.target.value))} />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Advance Deduction</Label>
            <Input type="number" value={advance} onChange={(e) => setAdvance(Number(e.target.value))} />
          </div>
        </div>

        <Separator />

        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-slate-500">Earned Salary</span>
            <span className="font-medium">{formatCurrency(earnedSalary)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Overtime</span>
            <span className="font-medium">{formatCurrency(overtimeAmount)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Allowances</span>
            <span className="font-medium text-green-600">+{formatCurrency(allowances)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Gross</span>
            <span className="font-semibold">{formatCurrency(gross)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Deductions</span>
            <span className="font-medium text-red-500">-{formatCurrency(deductions)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Advance</span>
            <span className="font-medium text-red-500">-{formatCurrency(advance)}</span>
          </div>
          <Separator />
          <div className="flex justify-between text-base">
            <span className="font-bold">Net Salary</span>
            <span className="font-bold text-orange-500">{formatCurrency(net)}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
