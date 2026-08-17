import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import PageHeader from "@/components/homebase/PageHeader";
import Card from "@/components/homebase/Card";
import Empty from "@/components/homebase/Empty";
import Loading from "@/components/homebase/Loading";

export default function Tasks() {
  const [loading, setLoading] = useState(true);
  const [tasks, setTasks] = useState([]);

  useEffect(() => {
    (async () => {
      setTasks(await base44.entities.Task.list("due_date"));
      setLoading(false);
    })();
  }, []);

  const toggle = async (task) => {
    setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, completed: !t.completed } : t)));
    await base44.entities.Task.update(task.id, { completed: !task.completed });
  };

  if (loading) return <Loading text="Loading tasks..." />;

  const open = tasks.filter((t) => !t.completed);
  const done = tasks.filter((t) => t.completed);

  const row = (t) => (
    <li key={t.id} className="flex items-center gap-3 rounded-2xl bg-[#F7F5EF] px-3.5 py-3">
      <button
        onClick={() => toggle(t)}
        className={`w-5 h-5 shrink-0 rounded-md border-2 transition-all duration-300 ${
          t.completed ? "border-emerald-800 bg-emerald-800" : "border-emerald-800/40 hover:border-emerald-800 hover:scale-110"
        }`}
        aria-label={`Toggle ${t.title}`}
      />
      <div className="min-w-0 flex-1">
        <p className={`text-sm font-medium ${t.completed ? "text-emerald-900/40 line-through" : "text-emerald-950"}`}>{t.title}</p>
        <p className="text-xs text-emerald-900/45">{[t.category, t.due_date, t.priority].filter(Boolean).join(" · ")}</p>
      </div>
    </li>
  );

  return (
    <div>
      <PageHeader emoji="📝" title="Tasks" subtitle="Projects, homework and one-off to-dos." />
      <div className="grid gap-5 md:grid-cols-2">
        <Card title="Open" emoji="📌">
          {open.length === 0 ? <Empty text="Nothing open." /> : <ul className="space-y-2.5">{open.map(row)}</ul>}
        </Card>
        <Card title="Completed" emoji="🎉">
          {done.length === 0 ? <Empty emoji="—" text="No completed tasks yet." /> : <ul className="space-y-2.5">{done.map(row)}</ul>}
        </Card>
      </div>
    </div>
  );
}