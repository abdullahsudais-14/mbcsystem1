"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Trash2, Hammer, ChevronRight } from "lucide-react";

export const CONSTRUCTION_WORK_TYPES = [
  "Excavation",
  "Foundation / Footing",
  "Masonry / Brickwork",
  "Concrete Work",
  "Shuttering / Formwork",
  "Steel / Rebar Work",
  "Plastering",
  "Flooring",
  "Tiling",
  "Painting",
  "Roofing",
  "Plumbing",
  "Electrical",
  "Waterproofing",
  "False Ceiling",
  "Carpentry / Woodwork",
  "Glazing / Aluminum Work",
  "Site Clearing",
  "Backfilling",
  "Other",
];

export const CONSTRUCTION_UNITS = [
  { value: "sqft", label: "Sq.Ft — Square Feet" },
  { value: "sqm", label: "Sq.M — Square Meters" },
  { value: "cft", label: "C.Ft — Cubic Feet" },
  { value: "cbm", label: "C.M — Cubic Meters" },
  { value: "rft", label: "R.Ft — Running Feet" },
  { value: "lm", label: "L.M — Linear Meters" },
  { value: "bags", label: "Bags" },
  { value: "nos", label: "Nos — Pieces / Count" },
  { value: "tons", label: "Tons" },
  { value: "kg", label: "Kg — Kilograms" },
  { value: "hrs", label: "Hrs — Hours of Task" },
];

export interface WorkEntry {
  type: string;
  quantity: number;
  unit: string;
  description?: string;
}

export interface WorkEntryPayload {
  tasks: WorkEntry[];
  notes: string;
}

interface WorkEntryModalProps {
  open: boolean;
  onSubmit: (payload: WorkEntryPayload) => void;
  onSkip: () => void;
  loading?: boolean;
}

const emptyEntry = (): WorkEntry => ({ type: "", quantity: 0, unit: "sqft", description: "" });

export function WorkEntryModal({ open, onSubmit, onSkip, loading }: WorkEntryModalProps) {
  const [entries, setEntries] = useState<WorkEntry[]>([emptyEntry()]);
  const [generalNotes, setGeneralNotes] = useState("");

  const addEntry = () => setEntries((p) => [...p, emptyEntry()]);

  const removeEntry = (idx: number) => setEntries((p) => p.filter((_, i) => i !== idx));

  const updateEntry = (idx: number, field: keyof WorkEntry, value: string | number) =>
    setEntries((p) => p.map((e, i) => (i === idx ? { ...e, [field]: value } : e)));

  const handleSubmit = () => {
    const valid = entries.filter((e) => e.type && e.quantity > 0);
    onSubmit({ tasks: valid, notes: generalNotes });
  };

  const hasValidEntry = entries.some((e) => e.type && e.quantity > 0);

  return (
    <Dialog open={open}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base">
            <Hammer className="h-5 w-5 text-orange-500" />
            Log Today&apos;s Work Output
          </DialogTitle>
          <p className="text-xs text-slate-500 mt-0.5">
            Enter the work you completed today — this feeds project &amp; site progress in real time.
          </p>
        </DialogHeader>

        <div className="space-y-3 py-1">
          {entries.map((entry, idx) => (
            <div key={idx} className="rounded-lg border border-slate-200 bg-slate-50 p-3 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Work Entry {idx + 1}
                </span>
                {entries.length > 1 && (
                  <button
                    onClick={() => removeEntry(idx)}
                    className="text-red-400 hover:text-red-600 transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {/* Work Type */}
              <div className="space-y-1">
                <Label className="text-xs font-medium">Work Type *</Label>
                <Select value={entry.type} onValueChange={(v) => updateEntry(idx, "type", v)}>
                  <SelectTrigger className="h-8 text-xs">
                    <SelectValue placeholder="Select type of work..." />
                  </SelectTrigger>
                  <SelectContent>
                    {CONSTRUCTION_WORK_TYPES.map((t) => (
                      <SelectItem key={t} value={t} className="text-xs">
                        {t}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Quantity + Unit */}
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <Label className="text-xs font-medium">Quantity *</Label>
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    className="h-8 text-xs"
                    value={entry.quantity || ""}
                    onChange={(e) => updateEntry(idx, "quantity", Number(e.target.value))}
                    placeholder="e.g. 150"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs font-medium">Unit *</Label>
                  <Select value={entry.unit} onValueChange={(v) => updateEntry(idx, "unit", v)}>
                    <SelectTrigger className="h-8 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {CONSTRUCTION_UNITS.map((u) => (
                        <SelectItem key={u.value} value={u.value} className="text-xs">
                          {u.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Preview badge */}
              {entry.type && entry.quantity > 0 && (
                <div className="flex items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 rounded-full bg-orange-100 px-2.5 py-0.5 text-xs font-medium text-orange-700">
                    <ChevronRight className="h-3 w-3" />
                    {entry.quantity} {entry.unit} — {entry.type}
                  </span>
                </div>
              )}

              {/* Optional description */}
              <div className="space-y-1">
                <Label className="text-xs font-medium text-slate-400">Location / Notes (optional)</Label>
                <Input
                  className="h-8 text-xs"
                  value={entry.description}
                  onChange={(e) => updateEntry(idx, "description", e.target.value)}
                  placeholder="e.g. 2nd floor bedroom, Block A..."
                />
              </div>
            </div>
          ))}

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={addEntry}
            className="w-full gap-1.5 text-xs border-dashed"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Another Work Entry
          </Button>

          {/* General Notes */}
          <div className="space-y-1">
            <Label className="text-xs font-medium">General Notes (optional)</Label>
            <Textarea
              value={generalNotes}
              onChange={(e) => setGeneralNotes(e.target.value)}
              placeholder="Any remarks, blockers, or observations for today..."
              rows={2}
              className="text-xs resize-none"
            />
          </div>
        </div>

        <DialogFooter className="gap-2 pt-1">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onSkip}
            disabled={loading}
            className="text-slate-500 text-xs"
          >
            Skip &amp; Clock Out
          </Button>
          <Button
            type="button"
            onClick={handleSubmit}
            loading={loading}
            disabled={!hasValidEntry || loading}
            size="sm"
            className="gap-1.5"
          >
            <Hammer className="h-3.5 w-3.5" />
            Save &amp; Clock Out
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
