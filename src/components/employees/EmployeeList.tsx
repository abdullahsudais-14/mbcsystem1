"use client";

import { useEffect, useState } from "react";
import {
  Plus, Search, Edit, Trash2, Eye, Lock, Upload,
  Filter, SlidersHorizontal, Download, Link2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Loader2 } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useSupabase } from "@/hooks/useSupabase";
import { useAuth } from "@/hooks/useAuth";
import { usePlan } from "@/hooks/usePlan";
import { getInitials, getStatusColor } from "@/lib/utils";
import { useTenantSettings } from "@/hooks/useTenantSettings";
import { EmployeeForm } from "./EmployeeForm";
import { EmployeeImport } from "./EmployeeImport";
import { toast } from "sonner";
import { exportToCsv } from "@/lib/csvExport";
import type { Employee } from "@/types";

export function EmployeeList() {
  const supabase = useSupabase();
  const { tenantId, isAdmin } = useAuth();
  const { canAddEmployee, maxEmployees } = usePlan();
  const { fmtDate } = useTenantSettings();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [filtered, setFiltered] = useState<Employee[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [editEmployee, setEditEmployee] = useState<Employee | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Employee | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [invitingId, setInvitingId] = useState<string | null>(null);

  const fetchTotalCount = async () => {
    if (!tenantId) return;
    const { count } = await supabase
      .from("employees")
      .select("*", { count: "exact", head: true })
      .eq("tenant_id", tenantId);
    setTotalCount(count ?? 0);
  };

  const fetchEmployees = async () => {
    if (!tenantId) return;
    setLoading(true);
    const { data, error } = await supabase
      .from("employees")
      .select("*")
      .eq("tenant_id", tenantId)
      .order("full_name");
    if (error) toast.error("Failed to load employees");
    else setEmployees((data as unknown) as Employee[]);
    setLoading(false);
  };

  useEffect(() => { fetchTotalCount(); }, [tenantId]);
  useEffect(() => { fetchEmployees(); }, [tenantId]);

  // ── Client-side filters ────────────────────────────────────────
  useEffect(() => {
    let result = employees;
    if (statusFilter !== "all") result = result.filter((e) => e.status === statusFilter);
    if (typeFilter !== "all")   result = result.filter((e) => e.employment_type === typeFilter);
    if (search) result = result.filter((e) => e.full_name.toLowerCase().includes(search.toLowerCase()));
    setFiltered(result);
  }, [employees, statusFilter, typeFilter, search]);

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const { error, count } = await supabase
      .from("employees")
      .delete({ count: "exact" })
      .eq("id", deleteTarget.id)
      .eq("tenant_id", tenantId!);

    setDeleting(false);
    setDeleteTarget(null);

    if (error) {
      toast.error(`Delete failed: ${error.message}`);
    } else if ((count ?? 0) === 0) {
      toast.error("Employee not found — it may have already been deleted.");
    } else {
      toast.success("Employee deleted");
      await Promise.all([fetchEmployees(), fetchTotalCount()]);
    }
  };

  const atLimit = !canAddEmployee(totalCount);

  const copyInviteLink = async (employee: Employee) => {
    if (!tenantId) return;
    setInvitingId(employee.id);
    try {
      const res = await fetch("/api/invitations/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ employeeId: employee.id, tenantId }),
      });
      const json = await res.json();
      if (!res.ok) { toast.error(json.error || "Failed to generate link"); return; }
      await navigator.clipboard.writeText(json.inviteUrl);
      toast.success(`Invite link for ${employee.full_name} copied!`, { description: "Link expires in 7 days." });
    } catch {
      toast.error("Failed to generate invite link");
    } finally {
      setInvitingId(null);
    }
  };

  const handleExport = () => {
    exportToCsv(`employees_${new Date().toISOString().split("T")[0]}`, filtered.map((e) => ({
      "Full Name":        e.full_name,
      "Employee Code":    e.employee_code,
      "Phone":            e.phone ?? "",
      "Designation":      e.designation ?? "",
      "Employment Type":  e.employment_type,
      "Status":           e.status,
      "Joining Date":     e.joining_date ?? "",
      "Basic Salary":     e.basic_salary ?? "",
      "CNIC":             e.cnic ?? "",
      "Address":          e.address ?? "",
    })));
  };

  const handleAddClick = () => {
    if (atLimit) {
      toast.error(
        `Employee limit reached (${totalCount}/${maxEmployees}). Upgrade your plan to add more.`,
        {
          action: { label: "Upgrade", onClick: () => (window.location.href = "/settings?tab=billing") },
        }
      );
      return;
    }
    setEditEmployee(null);
    setShowForm(true);
  };

  return (
    <div className="space-y-4">

      {/* ── Toolbar ─────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        {/* Left: search + filters */}
        <div className="flex gap-2 items-center flex-wrap">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
            <Input
              placeholder="Search employees..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-8 h-8 w-52 text-sm border-slate-200"
            />
          </div>

          {/* Status filter */}
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="h-8 w-30 text-xs border-slate-200">
              <SelectValue placeholder="All Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
              <SelectItem value="terminated">Terminated</SelectItem>
            </SelectContent>
          </Select>

          {/* Employment type filter */}
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="h-8 w-32 text-xs border-slate-200">
              <SelectValue placeholder="All Types" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="permanent">Permanent</SelectItem>
              <SelectItem value="contract">Contract</SelectItem>
              <SelectItem value="daily_wage">Daily Wage</SelectItem>
              <SelectItem value="intern">Intern</SelectItem>
            </SelectContent>
          </Select>

          <Button size="sm" variant="outline" className="h-8 gap-1.5 text-xs border-slate-200 text-slate-500">
            <Filter className="h-3.5 w-3.5" />
            Filter
          </Button>
          <Button size="sm" variant="outline" className="h-8 gap-1.5 text-xs border-slate-200 text-slate-500">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Sort
          </Button>
        </div>

        {/* Right: count + actions */}
        <div className="flex items-center gap-2 flex-wrap">
          {maxEmployees !== -1 && (
            <span className={`text-xs font-medium whitespace-nowrap px-2 py-0.5 rounded-full ${atLimit ? "bg-red-50 text-red-500" : "bg-slate-100 text-slate-500"}`}>
              {totalCount}/{maxEmployees} employees
            </span>
          )}

          {isAdmin() && (
            <>
              <Button size="sm" variant="outline" className="h-8 gap-1.5 text-xs border-slate-200 text-slate-500" onClick={handleExport}>
                <Download className="h-3.5 w-3.5" />
                Export
              </Button>
              <Button size="sm" variant="outline" className="h-8 gap-1.5 text-xs border-slate-200 text-slate-500" onClick={() => setShowImport(true)}>
                <Upload className="h-3.5 w-3.5" />
                Import
              </Button>
              {atLimit ? (
                <Button size="sm" variant="outline" className="h-8 gap-1.5 text-xs border-orange-300 text-orange-600 hover:bg-orange-50" onClick={handleAddClick}>
                  <Lock className="h-3.5 w-3.5" />
                  Limit Reached
                </Button>
              ) : (
                <Button size="sm" onClick={handleAddClick} className="h-8 gap-1.5 text-xs">
                  <Plus className="h-3.5 w-3.5" />
                  Add Employee
                </Button>
              )}
            </>
          )}
        </div>
      </div>

      {/* ── Table ───────────────────────────────────────────────── */}
      <Card className="border-slate-100">
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50/80 hover:bg-slate-50/80">
              <TableHead className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">Employee</TableHead>
              <TableHead className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">Code</TableHead>
              <TableHead className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">Designation</TableHead>
              <TableHead className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">Type</TableHead>
              <TableHead className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">Status</TableHead>
              <TableHead className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">Joined</TableHead>
              {isAdmin() && (
                <TableHead className="text-right text-[11px] font-semibold text-slate-400 uppercase tracking-wide">Actions</TableHead>
              )}
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              [...Array(5)].map((_, i) => (
                <TableRow key={i}>
                  {[...Array(7)].map((_, j) => (
                    <TableCell key={j}><div className="h-4 bg-slate-100 rounded animate-pulse" /></TableCell>
                  ))}
                </TableRow>
              ))
            ) : filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-10 text-slate-400 text-sm">
                  No employees found. {isAdmin() && "Click 'Add Employee' to get started."}
                </TableCell>
              </TableRow>
            ) : filtered.map((employee) => (
              <TableRow key={employee.id} className="hover:bg-slate-50/60 transition-colors">
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="bg-orange-100 text-orange-700 text-xs font-semibold">
                        {getInitials(employee.full_name)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium text-sm text-slate-800">{employee.full_name}</p>
                      <p className="text-xs text-slate-400">{employee.phone}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="text-xs font-mono text-slate-500">{employee.employee_code}</TableCell>
                <TableCell className="text-sm text-slate-600">{employee.designation || "—"}</TableCell>
                <TableCell>
                  <Badge variant="secondary" className="capitalize text-xs">
                    {employee.employment_type}
                  </Badge>
                </TableCell>
                <TableCell>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(employee.status)}`}>
                    {employee.status}
                  </span>
                </TableCell>
                <TableCell className="text-sm text-slate-400">{fmtDate(employee.joining_date)}</TableCell>
                {isAdmin() && (
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button variant="ghost" size="icon" className="h-7 w-7 text-slate-400 hover:text-slate-600" asChild>
                        <a href={`/employees/${employee.id}`}><Eye className="h-3.5 w-3.5" /></a>
                      </Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7 text-slate-400 hover:text-slate-600" onClick={() => { setEditEmployee(employee); setShowForm(true); }}>
                        <Edit className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        title="Copy invite link"
                        className="h-7 w-7 text-blue-400 hover:text-blue-600"
                        disabled={invitingId === employee.id}
                        onClick={() => copyInviteLink(employee)}
                      >
                        {invitingId === employee.id
                          ? <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          : <Link2 className="h-3.5 w-3.5" />}
                      </Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7 text-red-400 hover:text-red-600" onClick={() => setDeleteTarget(employee)}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </TableCell>
                )}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      {showForm && (
        <EmployeeForm
          employee={editEmployee}
          onClose={() => setShowForm(false)}
          onSuccess={() => { setShowForm(false); fetchEmployees(); fetchTotalCount(); }}
        />
      )}

      {showImport && (
        <EmployeeImport
          onClose={() => setShowImport(false)}
          onSuccess={() => { setShowImport(false); fetchEmployees(); fetchTotalCount(); }}
        />
      )}

      <Dialog open={!!deleteTarget} onOpenChange={(open) => { if (!open && !deleting) setDeleteTarget(null); }}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-red-600">Delete Employee</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-slate-600">
            Are you sure you want to delete <span className="font-semibold">{deleteTarget?.full_name}</span>?
            This action cannot be undone.
          </p>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setDeleteTarget(null)} disabled={deleting}>Cancel</Button>
            <Button variant="destructive" onClick={confirmDelete} disabled={deleting} className="gap-2">
              {deleting ? <><Loader2 className="h-4 w-4 animate-spin" /> Deleting…</> : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
