import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import PageHeader from "@/components/homebase/PageHeader";
import Card from "@/components/homebase/Card";
import Empty from "@/components/homebase/Empty";
import Loading from "@/components/homebase/Loading";

const columns = [
  { key: "todo", label: "To do", emoji: "🧹" },
  { key: "awaiting_approval", label: "Waiting for approval", emoji: "⏳" },
  { key: "done", label: "Done", emoji: "🎉" },
];

export default function Chores() {
  const [loading, setLoading] = useState(true);
  const [chores, setChores] = useState([]);
  const [members, setMembers] = useState([]);

  useEffect(() => {
    (async () => {
      const [ch, mem] = await Promise.all([
        base44.entities.Chore.list("-created_date"),
        base44.entities.FamilyMember.list(),
      ]);
      setChores(ch);
      setMembers(mem);
      setLoading(false);
    })();
  }, []);

  const nameOf = (id) => members.find((m) => m.id === id)?.name || "Unassigned";

  if (loading) return <Loading text="Loading chores..." />;

  return (
    <div>
      <PageHeader emoji="✅" title="Chores" subtitle="Everything the family is taking care of." />
      <div className="grid gap-5 md:grid-cols-3">
        {columns.map((col) => {
          const items = chores.filter((c) => (c.status || "todo") === col.key);
          return (
            <Card key={col.key} title={col.label} emoji={col.emoji}>
              {items.length === 0 ? (
                <Empty emoji="—" text="Nothing here yet." />
              ) : (
                <ul className="space-y-2.5">
                  {items.map((c) => (
                    <li key={c.id} className="rounded-2xl bg-[#F7F5EF] px-3.5 py-3">
                      <p className="text-sm font-medium text-emerald-950">{c.title}</p>
                      <p className="text-xs text-emerald-900/45 mt-0.5">
                        {nameOf(c.assigned_to)} · {c.category} · +{c.points} ⭐
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}