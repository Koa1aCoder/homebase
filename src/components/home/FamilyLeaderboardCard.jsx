import React from "react";
import Card from "@/components/homebase/Card";
import Empty from "@/components/homebase/Empty";
import useCurrentUser from "@/hooks/useCurrentUser";

const MEDALS = ["🥇", "🥈", "🥉"];

export default function FamilyLeaderboardCard() {
  const { member, members, familyKey, loading } = useCurrentUser();

  if (loading || !members) return null;

  const groups = {};
  members.forEach((m) => {
    if (!m.created_by_id) return;
    (groups[m.created_by_id] = groups[m.created_by_id] || []).push(m);
  });

  const families = Object.entries(groups)
    .map(([key, list]) => {
      const total = list.reduce((s, m) => s + (m.points || 0), 0);
      const parent = list.find((m) => m.role === "parent");
      const label = parent?.name || list[0]?.name || "Family";
      // Own family is the one matching the resolved family key. When the user
      // has no linked member and only one family exists, treat it as theirs so
      // their own family isn't shown as "<parent>'s family".
      const isOwn = key === familyKey || (!member && Object.keys(groups).length === 1);
      return { key, total, label, isOwn };
    })
    .sort((a, b) => b.total - a.total);

  return (
    <Card title="Family leaderboard" emoji="🏆" to="/leaderboard" action="Leaderboard">
      {families.length === 0 ? (
        <Empty emoji="👨‍👩‍👧" text="No families yet." />
      ) : (
        <ul className="space-y-2.5">
          {families.map((f, i) => (
            <li
              key={f.key}
              className={`flex items-center justify-between rounded-2xl px-3.5 py-3 ${
                f.isOwn ? "bg-emerald-900/8 ring-1 ring-emerald-900/15" : "bg-[#F7F5EF]"
              }`}
            >
              <span className="flex items-center gap-2 text-sm text-emerald-900/75">
                <span className="w-5 text-center">{MEDALS[i] || i + 1}</span>
                <span className="font-medium text-emerald-950">
                  {f.isOwn ? "Your family" : `${f.label}'s family`}
                </span>
              </span>
              <span className="font-medium text-emerald-950">{f.total.toLocaleString()} ⭐</span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}