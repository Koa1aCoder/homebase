import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { base44 } from "@/api/base44Client";

const ALL_KIDS = "__all_kids__";

export default function ApplyTemplateDialog({ open, onClose, template, members, onApplied }) {
  const [target, setTarget] = useState(ALL_KIDS);
  const [dueDate, setDueDate] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setTarget(ALL_KIDS);
      setDueDate(new Date().toISOString().slice(0, 10));
    }
  }, [open]);

  if (!template) return null;
  const kids = members.filter((m) => m.role === "kid");
  const targets = target === ALL_KIDS ? kids : members.filter((m) => m.id === target);

  const submit = async () => {
    if (!targets.length) return;
    setSaving(true);
    try {
      const toCreate = [];
      for (const m of targets) {
        for (const it of template.items) {
          toCreate.push({
            title: it.title,
            assigned_to: m.id,
            category: it.category,
            difficulty: it.difficulty,
            points: Number(it.points) || 0,
            due_date: dueDate || undefined,
            recurring: "none",
            status: "todo",
          });
        }
      }
      await base44.entities.Chore.bulkCreate(toCreate);
      onApplied?.();
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Apply {template.emoji} {template.name}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="text-sm text-emerald-900/60">
            Creates {template.items.length} chore{template.items.length === 1 ? "" : "s"} per kid.
          </div>
          <div>
            <Label>Assign to</Label>
            <Select value={target} onValueChange={setTarget}>
              <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL_KIDS}>All kids ({kids.length})</SelectItem>
                {kids.map((m) => (
                  <SelectItem key={m.id} value={m.id}>{m.emoji} {m.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Due date</Label>
            <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="mt-1.5" />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={submit} disabled={saving || !targets.length} className="bg-emerald-900 text-emerald-50 hover:bg-emerald-800">
            {saving ? "Assigning..." : "Assign routine"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}