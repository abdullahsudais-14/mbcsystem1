"use client";

import { useEffect, useState } from "react";
import { Plus, Search, Edit, Trash2, Eye, Lock, Upload } from "lucide-react";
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
import { getInitials, getStatusColor, formatDate } from "@/lib/utils";
import { EmployeeForm } from "./EmployeeForm";
import { EmployeeImport } from "./EmployeeImport";
import { toast } from "sonner";
import type { Employee } from "@/types";

export function EmployeeList() {
  const supabase = useSupabase();
  const { tenantId, isAdmin } = useAuth();
  const { canAddEmployee, maxEmployees } = usePlan();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [editEmployee, setEditEmployee] = useState<Employee | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Employee | null>(null);
  const [deleting, setDeleting] = useState(false);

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
    let query = supabase
      .from("employees")
      .select("*")
      .eq("tenant_id", tenantId)
      .order("full_name");

    if (statusFilter !== "all") query = query.eq("status", statusFilter as "active" | "inactive" | "terminated");
    if (search) query = query.ilike("full_name", `%${search}%`);

    const { data, error } = await query;
    if (error) toast.error("Failed to load employees");
    else setEmployees((data as unknown) as Employee[]);
    setLoading(false);
  };

  useEffect(() => { fetchTotalCount(); }, [tenantId]);
  useEffect(() => { fetchEmployees(); }, [tenantId, search, statusFilter]);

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

  const handleAddClick = () => {
    if (atLimit) {
      toast.error(
        `Employee limit reached (${totalCount}/${maxEmployees}). Upgrade your plan to add more.`,
        {
          action: {
            label: "Upgrade",
            onClick: () => (window.location.href = "/settings?tab=billing"),
          },
        }
      );
      return;
    }
    setEditEmployee(null);
    setShowForm(true);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex gap-2 flex-1 max-w-sm">
          <Input
            placeholder="Search employees..."
            leftIcon={<Search className="h-4 w-4" />}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-2 items-center flex-wrap">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
              <SelectItem value="terminated">Terminated</SelectItem>
            </SelectContent>
          </Select>

          {maxEmployees !== -1 && (
            <span className={`text-xs font-medium whitespace-nowrap ${atLimit ? "text-red-600" : "text-slate-500"}`}>
              {totalCount}/{maxEmployees} used
            </span>
          )}

          {isAdmin() && (
            <>
              <Button
                variant="outline"
                className="gap-2"
                onClick={() => setShowImport(true)}
              >
                <Upload className="h-4 w-4" />
                Import
              </Button>

              {atLimit ? (
                <Button
                  variant="outline"
                  className="gap-2 border-orange-300 text-orange-600 hover:bg-orange-50"
                  onClick={handleAddClick}
                >
                  <Lock className="h-4 w-4" />
                  Limit Reached
                </Button>
              ) : (
                <Button onClick={handleAddClick} className="gap-2">
                  <Plus className="h-4 w-4" />
                  Add Employee
                </Button>
              )}
            </>
          )}
        </div>
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Employee</TableHead>
              <TableHead>Code</TableHead>
              <TableHead>Designation</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Joined</TableHead>
              {isAdmin() && <TableHead className="text-right">Actions</TableHead>}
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
            ) : employees.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8 text-slate-500">
                  No employees found. {isAdmin() && "Click 'Add Employee' to get started."}
                </TableCell>
              </TableRow>
            ) : (
              employees.map((employee) => (
                <TableRow key={employee.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="h-8 w-8">
                        <AvatarFallback className="bg-orange-100 text-orange-700 text-xs">
                          {getInitials(employee.full_name)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium text-sm">{employee.full_name}</p>
                        <p className="text-xs text-slate-400">{employee.phone}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm font-mono">{employee.employee_code}</TableCell>
                  <TableCell className="text-sm">{employee.designation || "—"}</TableCell>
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
                  <TableCell className="text-sm text-slate-500">{formatDate(employee.joining_date)}</TableCell>
                  {isAdmin() && (
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="icon" asChild>
                          <a href={`/employees/${employee.id}`}><Eye className="h-4 w-4" /></a>
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => { setEditEmployee(employee); setShowForm(true); }}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="text-red-500" onClick={() => setDeleteTarget(employee)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  )}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>

      {showForm && (
        <EmployeeForm
          employee={editEmployee}
          onClose={() => setShowForm(false)}
          onSuccess={() => {
            setShowForm(false);
            fetchEmployees();
            fetchTotalCount();
          }}
        />
      )}

      {showImport && (
        <EmployeeImport
          onClose={() => setShowImport(false)}
          onSuccess={() => {
            setShowImport(false);
            fetchEmployees();
            fetchTotalCount();
          }}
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
            <Button variant="outline" onClick={() => setDeleteTarget(null)} disabled={deleting}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={confirmDelete}
              disabled={deleting}
              className="gap-2"
            >
              {deleting ? <><Loader2 className="h-4 w-4 animate-spin" /> Deleting…</> : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
