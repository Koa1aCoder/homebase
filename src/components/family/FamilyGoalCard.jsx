import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import Card from "@/components/homebase/Card";
import Empty from "@/components/homebase/Empty";
import Loading from "@/components/homebase/Loading";
import useCurrentUser from "@/hooks/useCurrentUser";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function FamilyGoalCard() {
  const { isParent, familyKey, loading: userLoading } = useCurrentUser();
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    const gl = await base44.entities.FamilyGoal.list("-created_date");
    setGoals(gl.filter((g) => g.created_by_id === familyKey));
    setLoading(false);
  };

  useEffect(() => { if (!userLoading) load(); }, [userLoading]);

  const active = goals.find((g) => g.active);
  const pct = active
    ? Math.min(100, Math.round(((active.current_points || 0) / (active.target_points || 1)) * 100))
    : 0;

  const pickGoal = async (id) => {
    await Promise.all(
      goals.map((g) =>
        g.id === id
          ? base44.entities.FamilyGoal.update(g.id, { active: true })
          : g.active
          ? base44.entities.FamilyGoal.update(g.id, { active: false })
          : Promise.resolve()
      )
    );
    await load();
  };

  if (userLoading || loading) return <Loading text="Loading family goal..." />;

  return (
    <Card title="Family goal" emoji="🏆">
      {goals.length === 0 ? (
        <Empty emoji="🎯" text="No family goals yet — create one to get started!" />
      ) : (
        <>
          {active ? (
            <>
              <p className="font-display text-xl tracking-tight text-emerald-950">{active.title}</p>
              <p className="text-sm text-emerald-900/55 mt-1">🎉 {active.reward}</p>
              <div className="mt-5 h-2.5 rounded-full bg-emerald-900/8 overflow-hidden">
                <div
                  className="h-full rounded-full bg-emerald-800 transition-all duration-700"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <p className="mt-2.5 text-xs text-emerald-900/50">
                ⭐ {(active.current_points || 0).toLocaleString()} / {(active.target_points || 0).toLocaleString()} points · {pct}%
              </p>
            </>
          ) : (
            <Empty emoji="🎯" text="Pick a goal for the family to work toward." />
          )}
          {isParent && (
            <div className="mt-4 pt-4 border-t border-emerald-900/8">
              <p className="text-xs text-emerald-900/50 mb-2">Choose the family goal</p>
              <Select value={active?.id || ""} onValueChange={pickGoal}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select a goal" />
                </SelectTrigger>
                <SelectContent>
                  {goals.map((g) => (
                    <SelectItem key={g.id} value={g.id}>{g.title}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </>
      )}
    </Card>
  );
}