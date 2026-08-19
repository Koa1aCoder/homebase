import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const EMOJIS = ["🙂", "👩", "👨", "🦊", "🐢", "🦉", "🐱", "🐶", "🐰", "🦁", "🐼", "🦄", "🌟", "🌈", "🐲", "🦋"];
const NONE = "__none__";

export default function MemberFormDialog({ open, onClose, onSave, member, users }) {
  const [name, setName] = useState("");
  const [role, setRole] = useState("kid");
  const [emoji, setEmoji] = useState("🙂");
  const [userId, setUserId] = useState(NONE);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setName(member?.name || "");
      setRole(member?.role || "kid");
      setEmoji(member?.emoji || "🙂");
      setUserId(member?.user_id || NONE);
    }
  }, [open, member]);

  const submit = async () => {
    if (!name.trim()) return;
    setSaving(true);
    try {
      await onSave({
        name: name.trim(),
        role,
        emoji,
        user_id: userId === NONE ? undefined : userId,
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
          <DialogTitle>{member ? "Edit family member" : "Add family member"}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div>
            <Label>Name</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Ava" className="mt-1.5" />
          </div>
          <div>
            <Label>Avatar</Label>
            <div className="flex flex-wrap gap-2 mt-1.5">
              {EMOJIS.map((em) => (
                <button
                  key={em}
                  type="button"
                  onClick={() => setEmoji(em)}
                  className={`w-9 h-9 rounded-xl text-lg transition ${emoji === em ? "bg-emerald-900 text-white" : "bg-[#F7F5EF] hover:bg-emerald-900/10"}`}
                >
                  {em}
                </button>
              ))}
            </div>
          </div>
          <div>
            <Label>Role</Label>
            <Select value={role} onValueChange={setRole}>
              <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="parent">Parent</SelectItem>
                <SelectItem value="kid">Kid</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {users && users.length > 0 && (
            <div>
              <Label>Linked account (for kid login)</Label>
              <Select value={userId} onValueChange={setUserId}>
                <SelectTrigger className="mt-1.5"><SelectValue placeholder="None" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value={NONE}>None</SelectItem>
                  {users.map((u) => (
                    <SelectItem key={u.id} value={u.id}>{u.email}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={submit} disabled={saving || !name.trim()} className="bg-emerald-900 text-emerald-50 hover:bg-emerald-800">
            {saving ? "Saving..." : "Save"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}