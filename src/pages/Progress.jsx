import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { format, subDays, isSameDay, parseISO } from "date-fns";
import PageHeader from "@/components/homebase/PageHeader";
import Card from "@/components/homebase/Card";
import Empty from "@/components/homebase/Empty";
import Loading from "@/components/homebase/Loading";
import useCurrentUser from "@/hooks/useCurrentUser";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from "recharts";

const COLORS = ["#047857", "#0891b2", "#d97706", "#be185d", "#7c3aed", "#65a30d"];

export default function Progress() {
  const { familyMembers, familyMemberIds, familyKey, loading: userLoading } = useCurrentUser();
  const [loading, setLoading] = useState(true);
  const [members, setMembers] = useState([]);
  const [chores, setChores] = useState([]);

  useEffect(() => {
    if (userLoading) return;
    (async () => {
      const ch = await base44.entities.Chore.list("-created_date");
      setChores(ch.filter((c) => familyMemberIds.has(c.assigned_to) || c.created_by_id === familyKey));
      setMembers(familyMembers.filter((m) => m.role === "kid"));
      setLoading(false);
    })();
  }, [userLoading]);

  if (userLoading || loading) return <Loading text="Loading progress..." />;

  const today = new Date();
  const days = [...Array(7)].map((_, i) => subDays(today, 6 - i));

  const chartData = days.map((d) => {
    const entry = { day: format(d, "EEE") };
    members.forEach((m) => {
      entry[m.name] = chores
        .filter(
          (c) =>
            c.status === "done" &&
            c.completed_date &&
            isSameDay(parseISO(c.completed_date), d) &&
            c.assigned_to === m.id
        )
        .reduce((s, c) => s + (c.points || 0), 0);
    });
    return entry;
  });

  const weekPoints = (m) =>
    chores
      .filter(
        (c) =>
          c.status === "done" &&
          c.completed_date &&
          c.assigned_to === m.id &&
          days.some((d) => isSameDay(parseISO(c.completed_date), d))
      )
      .reduce((s, c) => s + (c.points || 0), 0);

  const ranked = [...members].sort((a, b) => (b.points || 0) - (a.points || 0));

  return (
    <div>
      <PageHeader emoji="📊" title="Weekly progress" subtitle="Points earned and streaks over the last 7 days." />
      <Card title="Points earned this week" emoji="📈" className="mb-5">
        {members.length === 0 ? (
          <Empty emoji="👨‍👩‍👧" text="Add family members to see progress." />
        ) : (
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e6e8e3" />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: "#0f3d2e99" }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "#0f3d2e99" }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ borderRadius: 16, border: "1px solid #e6e8e3", fontSize: 13 }}
                  cursor={{ fill: "#0478570d" }}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                {members.map((m, i) => (
                  <Bar key={m.id} dataKey={m.name} stackId="a" fill={COLORS[i % COLORS.length]} radius={[4, 4, 0, 0]} />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </Card>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {ranked.map((m) => (
          <Card key={m.id} title={m.name} emoji={m.emoji}>
            <div className="flex items-end justify-between">
              <div>
                <p className="font-display text-3xl tracking-tight text-emerald-950">{m.points || 0} ⭐</p>
                <p className="text-xs text-emerald-900/45 mt-1">total points earned</p>
              </div>
              <div className="text-right">
                <p className="font-display text-3xl tracking-tight text-emerald-950">🔥 {m.streak_days || 0}</p>
                <p className="text-xs text-emerald-900/45 mt-1">day streak</p>
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-emerald-900/8 flex items-center justify-between text-sm">
              <span className="text-emerald-900/55">This week</span>
              <span className="font-medium text-emerald-900">+{weekPoints(m)} ⭐</span>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}