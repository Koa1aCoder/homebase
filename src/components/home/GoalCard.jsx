import React from "react";
import Card from "@/components/homebase/Card";
import Empty from "@/components/homebase/Empty";

export default function GoalCard({ goal }) {
  if (!goal) {
    return (
      <Card title="Family goal" emoji="🏆">
        <Empty emoji="🎯" text="No family goal yet." />
      </Card>
    );
  }
  const pct = Math.min(100, Math.round(((goal.current_points || 0) / (goal.target_points || 1)) * 100));
  return (
    <Card title="Family goal" emoji="🏆">
      <p className="font-display text-xl tracking-tight text-emerald-950">{goal.title}</p>
      <p className="text-sm text-emerald-900/55 mt-1">🎉 {goal.reward}</p>
      <div className="mt-5 h-2.5 rounded-full bg-emerald-900/8 overflow-hidden">
        <div
          className="h-full rounded-full bg-emerald-800 transition-all duration-700"
          style={{ width: `${pct}%` }}
        />
      </div>
      <p className="mt-2.5 text-xs text-emerald-900/50">
        ⭐ {(goal.current_points || 0).toLocaleString()} / {(goal.target_points || 0).toLocaleString()} points · {pct}%
      </p>
    </Card>
  );
}