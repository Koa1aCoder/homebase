import React, { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const EMOJIS = ["🔔", "⭐", "🎉", "📌", "⚠️", "❤️", "📅", "🏆"];

export default function NotificationFormDialog({ open, onClose, onSave }) {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [icon, setIcon] = useState("🔔");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) { setTitle(""); setBody(""); setIcon("🔔"); }
  }, [open]);

  const submit = async () => {
    if (!title.trim()) return;
    setSaving(true);
    try {
      await onSave({ title: title.trim(), body: body.trim(), icon });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="rounded-3xl">
        <DialogHeader>
          <DialogTitle className="font-heading text-emerald-950">Send a notification</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label className="text-xs font-semibold text-emerald-900/60">Icon</Label>
            <div className="flex flex-wrap gap-2 mt-2">
              {EMOJIS.map((e) => (
                <button
                  key={e}
                  type="button"
                  onClick={() => setIcon(e)}
                  className={`w-9 h-9 rounded-xl text-lg grid place-items-center border transition-colors ${icon === e ? "border-emerald-700 bg-emerald-50" : "border-emerald-900/10 bg-white hover:bg-emerald-50/60"}`}
                >
                  {e}
                </button>
              ))}
            </div>
          </div>
          <div>
            <Label htmlFor="nt-title" className="text-xs font-semibold text-emerald-900/60">Title</Label>
            <Input id="nt-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Family meeting tonight" className="mt-1.5" />
          </div>
          <div>
            <Label htmlFor="nt-body" className="text-xs font-semibold text-emerald-900/60">Message (optional)</Label>
            <Textarea id="nt-body" value={body} onChange={(e) => setBody(e.target.value)} placeholder="Add a few details..." className="mt-1.5" rows={3} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button onClick={submit} disabled={saving || !title.trim()} className="bg-emerald-900 text-emerald-50 hover:bg-emerald-800 rounded-full">
            {saving ? "Sending..." : "Send notification"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}