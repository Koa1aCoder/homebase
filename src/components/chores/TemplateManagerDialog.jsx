import React, { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { base44 } from "@/api/base44Client";
import TemplateFormDialog from "./TemplateFormDialog";
import ApplyTemplateDialog from "./ApplyTemplateDialog";
import Empty from "@/components/homebase/Empty";
import { Plus, Pencil, Trash2, Wand2 } from "lucide-react";

export default function TemplateManagerDialog({ open, onClose, members, onApplied }) {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [applyTarget, setApplyTarget] = useState(null);

  const load = async () => {
    const list = await base44.entities.ChoreTemplate.list("-created_date");
    setTemplates(list);
    setLoading(false);
  };

  useEffect(() => { if (open) load(); }, [open]);

  const saveTemplate = async (data) => {
    if (editing) await base44.entities.ChoreTemplate.update(editing.id, data);
    else await base44.entities.ChoreTemplate.create(data);
    setEditing(null);
    load();
  };

  const remove = async (t) => {
    await base44.entities.ChoreTemplate.delete(t.id);
    load();
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Routines</DialogTitle>
        </DialogHeader>
        <div className="py-2">
          <div className="flex justify-end mb-3">
            <Button onClick={() => { setEditing(null); setFormOpen(true); }} className="rounded-full bg-emerald-900 text-emerald-50 hover:bg-emerald-800">
              <Plus className="w-4 h-4 mr-1" /> New routine
            </Button>
          </div>
          {loading ? (
            <p className="text-sm text-emerald-900/45 text-center py-6">Loading...</p>
          ) : templates.length === 0 ? (
            <Empty emoji="📋" text="No routines yet. Create one to assign a whole set of chores in one click." />
          ) : (
            <ul className="space-y-2.5 max-h-[55vh] overflow-y-auto pr-1">
              {templates.map((t) => (
                <li key={t.id} className="rounded-2xl bg-[#F7F5EF] px-3.5 py-3">
                  <div className="flex items-start gap-2">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-emerald-950">{t.emoji} {t.name}</p>
                      <p className="text-xs text-emerald-900/45 mt-0.5">
                        {t.items?.length || 0} chore{(t.items?.length || 0) === 1 ? "" : "s"}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5 mt-2.5">
                    <Button size="sm" onClick={() => setApplyTarget(t)} className="h-7 rounded-full bg-emerald-700 text-white hover:bg-emerald-600 text-xs">
                      <Wand2 className="w-3 h-3 mr-1" /> Apply
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => { setEditing(t); setFormOpen(true); }} className="h-7 rounded-full text-xs">
                      <Pencil className="w-3 h-3" />
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => remove(t)} className="h-7 rounded-full text-xs text-rose-600">
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </DialogContent>
      <TemplateFormDialog
        open={formOpen}
        onClose={() => { setFormOpen(false); setEditing(null); }}
        onSave={saveTemplate}
        template={editing}
      />
      <ApplyTemplateDialog
        open={!!applyTarget}
        onClose={() => setApplyTarget(null)}
        template={applyTarget}
        members={members}
        onApplied={onApplied}
      />
    </Dialog>
  );
}