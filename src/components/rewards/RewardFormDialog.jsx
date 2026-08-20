import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CATEGORIES } from "./rewardCategories";

const EMOJIS = ["🎁", "🎮", "🍦", "🎬", "🍪", "⚽", "🎨", "🕹️", "🍫", "🎢", "🚲", "📚", "🧸", "🎟️", "🍕", "🛒", "🌟", "🏆", "🏠", "👨‍👩‍👧"];

export default function RewardFormDialog({ open, onClose, onSave, reward }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [cost, setCost] = useState(10);
  const [emoji, setEmoji] = useState("🎁");
  const [category, setCategory] = useState("custom");
  const [stock, setStock] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setTitle(reward?.title || "");
      setDescription(reward?.description || "");
      setCost(reward?.cost ?? 10);
      setEmoji(reward?.emoji || "🎁");
      setCategory(reward?.category || "custom");
      setStock(reward?.stock != null ? String(reward.stock) : "");
    }
  }, [open, reward]);

  const submit = async () => {
    if (!title.trim()) return;
    setSaving(true);
    try {
      await onSave({
        title: title.trim(),
        description: description.trim(),
        cost: Number(cost) || 0,
        emoji,
        category,
        stock: stock === "" ? null : Number(stock),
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
          <DialogTitle>{reward ? "Edit reward" : "Add reward"}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div>
            <Label>Reward</Label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. 30 min extra screen time" className="mt-1.5" />
          </div>
          <div>
            <Label>Description</Label>
            <Textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What the kid gets…" className="mt-1.5" rows={2} />
          </div>
          <div>
            <Label>Category</Label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
              <SelectContent>
                {CATEGORIES.map((c) => (
                  <SelectItem key={c.id} value={c.id}>{c.emoji} {c.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Emoji</Label>
            <div className="flex flex-wrap gap-1.5 mt-1.5">
              {EMOJIS.map((e) => (
                <button
                  key={e}
                  type="button"
                  onClick={() => setEmoji(e)}
                  className={`w-9 h-9 rounded-xl text-lg flex items-center justify-center border transition-colors ${emoji === e ? "bg-emerald-900 border-emerald-900" : "bg-white border-emerald-900/10 hover:bg-emerald-50"}`}
                >
                  {e}
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Cost (points)</Label>
              <Input type="number" min="0" value={cost} onChange={(e) => setCost(e.target.value)} className="mt-1.5" />
            </div>
            <div>
              <Label>Stock</Label>
              <Input type="number" min="0" value={stock} onChange={(e) => setStock(e.target.value)} placeholder="Unlimited" className="mt-1.5" />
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