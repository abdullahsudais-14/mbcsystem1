"use client";

import { useEffect, useState, useCallback } from "react";
import { Plus, MapPin, Lock, Pencil } from "lucide-react";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { siteSchema, type SiteInput } from "@/lib/validations";
import { useSupabase } from "@/hooks/useSupabase";
import { useAuth } from "@/hooks/useAuth";
import { usePlan } from "@/hooks/usePlan";
import { useRealtime } from "@/hooks/useRealtime";
import { PlanGate } from "@/components/plan/PlanGate";
import { formatDate, getStatusColor } from "@/lib/utils";
import { toast } from "sonner";
import type { Site } from "@/types";
import { useLanguage } from "@/hooks/useLanguage";

export default function SitesPage() {
  const supabase = useSupabase();
  const { tenantId, isAdmin } = useAuth();
  const { canAddSite, maxSites } = usePlan();
  const { t } = useLanguage();

  const [sites, setSites]             = useState<Site[]>([]);
  const [loading, setLoading]         = useState(true);
  const [showForm, setShowForm]       = useState(false);
  const [editingSite, setEditingSite] = useState<Site | null>(null);

  const { register, handleSubmit, setValue, reset, watch, formState: { errors } } = useForm<SiteInput>({
    resolver: zodResolver(siteSchema) as unknown as Resolver<SiteInput>,
    defaultValues: { status: "active", radius_meters: 100 },
  });

  const fetchSites = useCallback(async () => {
    if (!tenantId) return;
    const { data } = await supabase.from("sites").select("*").eq("tenant_id", tenantId).order("name");
    setSites((data || []) as Site[]);
    setLoading(false);
  }, [tenantId, supabase]);

  useEffect(() => { fetchSites(); }, [fetchSites]);

  // Auto-refresh list on realtime changes
  useRealtime("sites", tenantId, fetchSites, fetchSites, fetchSites);

  // Pre-fill form when editing an existing site
  useEffect(() => {
    if (editingSite) {
      reset({
        name:          editingSite.name,
        location:      editingSite.location ?? "",
        latitude:      editingSite.latitude ?? undefined,
        longitude:     editingSite.longitude ?? undefined,
        radius_meters: editingSite.radius_meters,
        status:        editingSite.status as SiteInput["status"],
        start_date:    editingSite.start_date ?? "",
        end_date:      editingSite.end_date ?? "",
      });
    } else {
      reset({ status: "active", radius_meters: 100 });
    }
  }, [editingSite, reset]);

  const isEditing = !!editingSite;
  const currentStatus = watch("status");

  const onSubmit = async (data: SiteInput) => {
    if (!tenantId) return;
    if (isEditing) {
      const { error } = await supabase.from("sites").update({ ...data }).eq("id", editingSite.id).eq("tenant_id", tenantId);
      if (error) toast.error(t("errors.saveFailed") + ": " + error.message);
      else { toast.success(t("sites.updated") || "Site updated!"); closeForm(); fetchSites(); }
    } else {
      const { error } = await supabase.from("sites").insert({ ...data, tenant_id: tenantId });
      if (error) toast.error(t("errors.saveFailed") + ": " + error.message);
      else { toast.success(t("sites.add") + "!"); closeForm(); fetchSites(); }
    }
  };

  const closeForm = () => { setShowForm(false); setEditingSite(null); };

  const openEdit = (site: Site) => { setEditingSite(site); setShowForm(true); };
  const openAdd  = () => { setEditingSite(null); setShowForm(true); };

  return (
    <PlanGate requiredPlan="starter" feature="Sites">
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">{t("sites.constructionSites")}</h1>
          <p className="text-sm text-slate-500">
            {t("sites.manageDesc")}
            {maxSites !== -1 && (
              <span className="ml-2 text-orange-600 font-medium">
                ({sites.length}/{maxSites} {t("sites.sitesUsed")})
              </span>
            )}
          </p>
        </div>
        {isAdmin() && (
          canAddSite(sites.length) ? (
            <Button onClick={openAdd} className="gap-2">
              <Plus className="h-4 w-4" />
              {t("sites.add")}
            </Button>
          ) : (
            <Button
              variant="outline"
              className="gap-2 border-orange-300 text-orange-600 hover:bg-orange-50"
              onClick={() =>
                toast.error(t("sites.siteLimitError", { max: String(maxSites) }), {
                  action: { label: t("plan.upgrade"), onClick: () => (window.location.href = "/settings?tab=billing") },
                })
              }
            >
              <Lock className="h-4 w-4" />
              {t("plan.limitReached")}
            </Button>
          )
        )}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => <div key={i} className="h-40 bg-slate-100 rounded-xl animate-pulse" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {sites.map((site) => (
            <Card key={site.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-start gap-2 flex-1 min-w-0">
                    <MapPin className="h-4 w-4 text-orange-500 mt-0.5 shrink-0" />
                    <div className="min-w-0">
                      <h3 className="font-semibold text-sm truncate">{site.name}</h3>
                      <p className="text-xs text-slate-400 truncate">{site.location || t("sites.noLocation")}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 ml-2 shrink-0">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(site.status)}`}>
                      {site.status.replace("_", " ")}
                    </span>
                    {isAdmin() && (
                      <button
                        onClick={() => openEdit(site)}
                        className="p-1 rounded-md text-slate-400 hover:text-orange-500 hover:bg-orange-50 transition-colors"
                        title="Edit site"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <p className="text-slate-400">{t("sites.gpsRadius")}</p>
                    <p className="font-medium">{site.radius_meters}m</p>
                  </div>
                  <div>
                    <p className="text-slate-400">{t("sites.startDate")}</p>
                    <p className="font-medium">{formatDate(site.start_date)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
          {sites.length === 0 && (
            <div className="col-span-3 text-center py-12">
              <MapPin className="h-12 w-12 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500">{t("sites.empty")}</p>
            </div>
          )}
        </div>
      )}

      {showForm && (
        <Dialog open onOpenChange={closeForm}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{isEditing ? t("sites.editTitle") || "Edit Site" : t("sites.addTitle")}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2 space-y-1">
                  <Label>{t("sites.name")} *</Label>
                  <Input {...register("name")} placeholder="Main Building Site" />
                  {errors.name && <p className="text-xs text-red-500">{errors.name.message}</p>}
                </div>
                <div className="col-span-2 space-y-1">
                  <Label>{t("sites.location")}</Label>
                  <Input {...register("location")} placeholder="123 Main Street, City" />
                </div>
                <div className="space-y-1">
                  <Label>{t("sites.latitude")}</Label>
                  <Input {...register("latitude")} type="number" step="0.000001" placeholder="11.5886" />
                </div>
                <div className="space-y-1">
                  <Label>{t("sites.longitude")}</Label>
                  <Input {...register("longitude")} type="number" step="0.000001" placeholder="43.1450" />
                </div>
                <div className="space-y-1">
                  <Label>{t("sites.gpsRadiusM")}</Label>
                  <Input {...register("radius_meters")} type="number" />
                </div>
                <div className="space-y-1">
                  <Label>{t("common.status")}</Label>
                  <Select
                    value={currentStatus}
                    onValueChange={(v) => setValue("status", v as SiteInput["status"])}
                  >
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">{t("common.active")}</SelectItem>
                      <SelectItem value="on_hold">{t("sites.onHold")}</SelectItem>
                      <SelectItem value="completed">{t("sites.completed")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label>{t("sites.startDate")}</Label>
                  <Input {...register("start_date")} type="date" />
                </div>
                <div className="space-y-1">
                  <Label>{t("sites.endDate")}</Label>
                  <Input {...register("end_date")} type="date" />
                </div>
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={closeForm}>{t("common.cancel")}</Button>
                <Button type="submit">{isEditing ? t("common.save") || "Save Changes" : t("sites.add")}</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      )}
    </div>
    </PlanGate>
  );
}
