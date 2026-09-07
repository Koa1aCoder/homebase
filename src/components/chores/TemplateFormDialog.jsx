import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Trash2 } from "lucide-react";

const CATEGORIES = [
  { value: "kitchen", label: "Kitchen" },
  { value: "bedroom", label: "Bedroom" },
  { value: "bathroom", label: "Bathroom" },
  { value: "outdoor", label: "Outdoor" },
  { value: "pets", label: "Pets" },
  { value: "other", label: "Other" },
];
const DIFFICULTY = [
  { value: "easy", label: "Easy · 10 pts" },
  { value: "medium", label: "Medium · 20 pts" },
  { value: "hard", label: "Hard · 30 pts" },
];
const POINTS_BY_DIFF = { easy: 10, medium: 20, hard: 30 };
const blank = () => ({ title: "", category: "other", difficulty: "easy", points: 10 });

export default function TemplateFormDialog({ open, onClose, onSave, template }) {
  const [name, setName] = useState("");
  const [emoji, setEmoji] = useState("📋");
  const [items, setItems] = useState([blank()]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setName(template?.name || "");
      setEmoji(template?.emoji || "📋");
      setItems(template?.items?.length ? template.items.map((i) => ({ ...i })) : [blank()]);
    }
  }, [open, template]);

  const updateItem = (idx, patch) =>
    setItems((p) => p.map((it, i) => (i === idx ? { ...it, ...patch } : it)));
  const onDifficulty = (idx, v) => updateItem(idx, { difficulty: v, points: POINTS_BY_DIFF[v] });
  const addItem = () => setItems((p) => [...p, blank()]);
  const removeItem = (idx) => setItems((p) => p.filter((_, i) => i !== idx));

  const submit = async () => {
    if (!name.trim()) return;
    const clean = items
      .map((it) => ({ ...it, title: it.title.trim(), points: Number(it.points) || 0 }))
      .filter((it) => it.title);
    if (!clean.length) return;
    setSaving(true);
    try {
      await onSave({ name: name.trim(), emoji: emoji.trim() || "📋", items: clean });
    } finally {
      setSaving(false);
      onClose();
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{template ? "Edit routine" : "New routine"}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2 max-h-[60vh] overflow-y-auto pr-1">
          <div className="grid grid-cols-[1fr_80px] gap-3">
            <div>
              <Label>Routine name</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Morning routine" className="mt-1.5" />
            </div>
            <div>
              <Label>Icon</Label>
              <Input value={emoji} onChange={(e) => setEmoji(e.target.value)} className="mt-1.5" />
            </div>
          </div>
          <div className="space-y-2.5">
            <Label>Chores in this routine</Label>
            {items.map((it, idx) => (
              <div key={idx} className="rounded-2xl bg-[#F7F5EF] p-3 space-y-2.5">
                <div className="flex gap-2">
                  <Input
                    value={it.title}
                    onChange={(e) => updateItem(idx, { title: e.target.value })}
                    placeholder="Chore title"
                    className="bg-white"
                  />
                  <Button size="icon" variant="outline" onClick={() => removeItem(idx)} className="shrink-0 text-rose-600" disabled={items.length === 1}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <Select value={it.category} onValueChange={(v) => updateItem(idx, { category: v })}>
                    <SelectTrigger className="bg-white"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {CATEGORIES.map((c) => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <Select value={it.difficulty} onValueChange={(v) => onDifficulty(idx, v)}>
                    <SelectTrigger className="bg-white"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {DIFFICULTY.map((d) => <SelectItem key={d.value} value={d.value}>{d.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            ))}
            <Button variant="outline" onClick={addItem} className="w-full rounded-full">
              <Plus className="w-4 h-4 mr-1" /> Add chore
            </Button>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={submit} disabled={saving || !name.trim()} className="bg-emerald-900 text-emerald-50 hover:bg-emerald-800">
            {saving ? "Saving..." : "Save routine"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}