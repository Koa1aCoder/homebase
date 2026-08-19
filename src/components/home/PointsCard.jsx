import React from "react";
import Card from "@/components/homebase/Card";
import Empty from "@/components/homebase/Empty";

export default function PointsCard({ members }) {
  const total = members.reduce((s, m) => s + (m.points || 0), 0);
  return (
    <Card title="Family points" emoji="⭐" to="/leaderboard" action="Leaderboard">
      <p className="font-display text-4xl tracking-tight text-emerald-950">{total.toLocaleString()} ⭐</p>
      <p className="text-xs text-emerald-900/45 mt-1">earned together this season</p>
      {members.length === 0 ? (
        <Empty emoji="👨‍👩‍👧" text="Add family members to start earning." />
      ) : (
        <ul className="mt-5 space-y-2.5">
          {[...members].sort((a, b) => (b.points || 0) - (a.points || 0)).slice(0, 4).map((m) => (
            <li key={m.id} className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2 text-emerald-900/75">
                <span>{m.emoji || "🙂"}</span> {m.name}
              </span>
              <span className="font-medium text-emerald-950">{m.points || 0} ⭐</span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}