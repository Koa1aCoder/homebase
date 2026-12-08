import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import Card from "@/components/homebase/Card";
import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";

export default function LinkRequestsCard({ user, linkedUserIds, onLinked }) {
  const [requests, setRequests] = useState([]);
  const [busy, setBusy] = useState("");

  useEffect(() => {
    let mounted = true;
    (async () => {
      if (!user?.email) return;
      const users = await base44.entities.User.list();
      const email = user.email.toLowerCase();
      const pending = users.filter(
        (u) => u.parent_email && u.parent_email.toLowerCase() === email && !linkedUserIds.has(u.id)
      );
      if (mounted) setRequests(pending);
    })();
    return () => { mounted = false; };
  }, [user?.email]);

  const approve = async (u) => {
    setBusy(u.id);
    try {
      await base44.entities.FamilyMember.create({
        name: u.full_name || u.email.split("@")[0],
        role: "kid",
        emoji: "🙂",
        user_id: u.id,
      });
      await base44.entities.User.update(u.id, { parent_email: "" });
      setRequests((prev) => prev.filter((r) => r.id !== u.id));
      onLinked?.();
    } finally {
      setBusy("");
    }
  };

  if (requests.length === 0) return null;

  return (
    <Card title="Link requests" emoji="🔗">
      <ul className="space-y-2.5">
        {requests.map((u) => (
          <li key={u.id} className="flex items-center gap-3 rounded-2xl bg-emerald-50 ring-1 ring-emerald-900/15 px-4 py-3.5">
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-emerald-950">{u.full_name || u.email}</p>
              <p className="text-xs text-emerald-900/45">Asked to join your family · {u.email}</p>
            </div>
            <Button
              size="sm"
              onClick={() => approve(u)}
              disabled={busy === u.id}
              className="bg-emerald-900 text-emerald-50 hover:bg-emerald-800 rounded-full"
            >
              <Check className="w-3.5 h-3.5 mr-1" />
              {busy === u.id ? "Linking..." : "Approve"}
            </Button>
          </li>
        ))}
      </ul>
    </Card>
  );
}