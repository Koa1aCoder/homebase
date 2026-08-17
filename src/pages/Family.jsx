import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import PageHeader from "@/components/homebase/PageHeader";
import Card from "@/components/homebase/Card";
import Empty from "@/components/homebase/Empty";
import Loading from "@/components/homebase/Loading";
import GoalCard from "@/components/home/GoalCard";

export default function Family() {
  const [loading, setLoading] = useState(true);
  const [members, setMembers] = useState([]);
  const [goal, setGoal] = useState(null);

  useEffect(() => {
    (async () => {
      const [mem, gl] = await Promise.all([
        base44.entities.FamilyMember.list(),
        base44.entities.FamilyGoal.filter({ active: true }, "-created_date", 1),
      ]);
      setMembers(mem);
      setGoal(gl[0] || null);
      setLoading(false);
    })();
  }, []);

  if (loading) return <Loading text="Loading your family..." />;

  const ranked = [...members].sort((a, b) => (b.points || 0) - (a.points || 0));

  return (
    <div>
      <PageHeader emoji="🏆" title="Family" subtitle="Everyone at home, and how the family is doing together." />
      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-2" title="Leaderboard" emoji="⭐">
          {ranked.length === 0 ? (
            <Empty emoji="👨‍👩‍👧" text="No family members yet." />
          ) : (
            <ul className="space-y-2.5">
              {ranked.map((m, i) => (
                <li key={m.id} className="flex items-center gap-4 rounded-2xl bg-[#F7F5EF] px-4 py-3.5">
                  <span className="w-5 text-sm text-emerald-900/40">{i + 1}</span>
                  <span className="text-xl">{m.emoji || "🙂"}</span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-emerald-950">{m.name}</p>
                    <p className="text-xs text-emerald-900/45 capitalize">
                      {m.role}{m.streak_days ? ` · 🔥 ${m.streak_days}-day streak` : ""}
                    </p>
                  </div>
                  <span className="text-sm font-semibold text-emerald-900">{m.points || 0} ⭐</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <GoalCard goal={goal} />
      </div>
    </div>
  );
}