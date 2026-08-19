import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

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
const NONE = "__none__";

export default function ChoreFormDialog({ open, onClose, onSave, chore, members }) {
  const [title, setTitle] = useState("");
  const [assignedTo, setAssignedTo] = useState(NONE);
  const [category, setCategory] = useState("other");
  const [difficulty, setDifficulty] = useState("easy");
  const [points, setPoints] = useState(10);
  const [dueDate, setDueDate] = useState("");
  const [recurring, setRecurring] = useState("none");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setTitle(chore?.title || "");
      setAssignedTo(chore?.assigned_to || NONE);
      setCategory(chore?.category || "other");
      setDifficulty(chore?.difficulty || "easy");
      setPoints(chore?.points ?? 10);
      setDueDate(chore?.due_date || "");
      setRecurring(chore?.recurring || "none");
    }
  }, [open, chore]);

  const onDifficulty = (v) => { setDifficulty(v); setPoints(POINTS_BY_DIFF[v]); };

  const submit = async () => {
    if (!title.trim()) return;
    setSaving(true);
    try {
      await onSave({
        title: title.trim(),
        assigned_to: assignedTo === NONE ? undefined : assignedTo,
        category,
        difficulty,
        points: Number(points) || 0,
        due_date: dueDate || undefined,
        recurring,
      });
    } finally {
      setSaving(false);
      onClose();
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{chore ? "Edit chore" : "Add chore"}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div>
            <Label>Chore</Label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Load the dishwasher" className="mt-1.5" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Assign to</Label>
              <Select value={assignedTo} onValueChange={setAssignedTo}>
                <SelectTrigger className="mt-1.5"><SelectValue placeholder="Unassigned" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value={NONE}>Unassigned</SelectItem>
                  {members.map((m) => (
                    <SelectItem key={m.id} value={m.id}>{m.emoji} {m.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Category</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((c) => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Difficulty</Label>
              <Select value={difficulty} onValueChange={onDifficulty}>
                <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {DIFFICULTY.map((d) => <SelectItem key={d.value} value={d.value}>{d.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Points</Label>
              <Input type="number" min="0" value={points} onChange={(e) => setPoints(e.target.value)} className="mt-1.5" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Due date</Label>
              <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="mt-1.5" />
            </div>
            <div>
              <Label>Repeats</Label>
              <Select value={recurring} onValueChange={setRecurring}>
                <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Never</SelectItem>
                  <SelectItem value="daily">Daily</SelectItem>
                  <SelectItem value="weekly">Weekly</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={submit} disabled={saving || !title.trim()} className="bg-emerald-900 text-emerald-50 hover:bg-emerald-800">
            {saving ? "Saving..." : "Save"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}