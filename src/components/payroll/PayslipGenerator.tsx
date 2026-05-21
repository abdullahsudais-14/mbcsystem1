"use client";

import { useState } from "react";
import { FileText, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { formatCurrency } from "@/lib/utils";

interface PayslipData {
  employee_name: string;
  employee_code: string;
  designation: string;
  month_year: string;
  basic_salary: number;
  present_days: number;
  absent_days: number;
  overtime_hours: number;
  overtime_amount: number;
  total_allowances: number;
  total_deductions: number;
  advance_deduction: number;
  net_salary: number;
  payment_method: string;
  company_name: string;
}

interface PayslipGeneratorProps {
  data: PayslipData;
}

export function PayslipGenerator({ data }: PayslipGeneratorProps) {
  const [printing, setPrinting] = useState(false);

  const handlePrint = () => {
    window.print();
  };

  const earnedSalary = (data.basic_salary / 30) * data.present_days;
  const gross = earnedSalary + data.overtime_amount + data.total_allowances;

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-sm font-semibold">Payslip</CardTitle>
        <Button size="sm" variant="outline" onClick={handlePrint} className="gap-2">
          <Download className="h-4 w-4" />
          Print/Download
        </Button>
      </CardHeader>
      <CardContent className="print:shadow-none">
        <div id="payslip-content" className="space-y-4">
          {/* Header */}
          <div className="text-center border-b pb-4">
            <h2 className="text-lg font-bold">{data.company_name}</h2>
            <p className="text-sm text-slate-500">SALARY SLIP</p>
            <p className="text-sm font-medium">{data.month_year}</p>
          </div>

          {/* Employee Info */}
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div>
              <span className="text-slate-500">Name: </span>
              <span className="font-medium">{data.employee_name}</span>
            </div>
            <div>
              <span className="text-slate-500">Code: </span>
              <span className="font-mono font-medium">{data.employee_code}</span>
            </div>
            <div>
              <span className="text-slate-500">Designation: </span>
              <span className="font-medium">{data.designation}</span>
            </div>
            <div>
              <span className="text-slate-500">Payment: </span>
              <span className="font-medium capitalize">{data.payment_method}</span>
            </div>
          </div>

          <Separator />

          {/* Earnings & Deductions */}
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="space-y-2">
              <h4 className="font-semibold text-green-700">Earnings</h4>
              <div className="flex justify-between">
                <span>Basic Salary</span>
                <span>{formatCurrency(data.basic_salary)}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Present Days ({data.present_days})</span>
                <span>{formatCurrency(earnedSalary)}</span>
              </div>
              <div className="flex justify-between">
                <span>Overtime ({data.overtime_hours}h)</span>
                <span>{formatCurrency(data.overtime_amount)}</span>
              </div>
              <div className="flex justify-between">
                <span>Allowances</span>
                <span>{formatCurrency(data.total_allowances)}</span>
              </div>
              <Separator />
              <div className="flex justify-between font-semibold">
                <span>Gross Salary</span>
                <span>{formatCurrency(gross)}</span>
              </div>
            </div>
            <div className="space-y-2">
              <h4 className="font-semibold text-red-600">Deductions</h4>
              <div className="flex justify-between">
                <span>Absent ({data.absent_days} days)</span>
                <span className="text-red-500">-{formatCurrency((data.basic_salary / 30) * data.absent_days)}</span>
              </div>
              <div className="flex justify-between">
                <span>Other Deductions</span>
                <span className="text-red-500">-{formatCurrency(data.total_deductions)}</span>
              </div>
              <div className="flex justify-between">
                <span>Advance Recovery</span>
                <span className="text-red-500">-{formatCurrency(data.advance_deduction)}</span>
              </div>
            </div>
          </div>

          <Separator />

          <div className="flex justify-between items-center">
            <span className="text-lg font-bold">Net Salary</span>
            <span className="text-xl font-bold text-orange-500">{formatCurrency(data.net_salary)}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
