import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import PageHeader from "@/components/homebase/PageHeader";
import Card from "@/components/homebase/Card";
import Empty from "@/components/homebase/Empty";
import Loading from "@/components/homebase/Loading";
import useCurrentUser from "@/hooks/useCurrentUser";
import TaskFormDialog from "@/components/tasks/TaskFormDialog";
import { Button } from "@/components/ui/button";
import { Plus, Pencil, Trash2 } from "lucide-react";

const priorityStyles = {
  high: "bg-rose-50 text-rose-700",
  medium: "bg-amber-50 text-amber-700",
  low: "bg-emerald-50 text-emerald-700",
};

export default function Tasks() {
  const { isParent, member, loading: userLoading } = useCurrentUser();
  const [loading, setLoading] = useState(true);
  const [tasks, setTasks] = useState([]);
  const [members, setMembers] = useState([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const load = async () => {
    const [tk, mem] = await Promise.all([
      base44.entities.Task.list("due_date"),
      base44.entities.FamilyMember.list(),
    ]);
    setTasks(tk);
    setMembers(mem);
    setLoading(false);
  };

  useEffect(() => { if (!userLoading) load(); }, [userLoading]);

  const visible = isParent ? tasks : tasks.filter((t) => t.assigned_to === member?.id);

  const toggle = async (task) => {
    setTasks((p) => p.map((t) => (t.id === task.id ? { ...t, completed: !t.completed } : t)));
    await base44.entities.Task.update(task.id, { completed: !task.completed });
  };

  const remove = async (task) => {
    setTasks((p) => p.filter((t) => t.id !== task.id));
    await base44.entities.Task.delete(task.id);
  };

  const saveTask = async (data) => {
    if (editing) await base44.entities.Task.update(editing.id, data);
    else await base44.entities.Task.create({ ...data, completed: false });
    setEditing(null);
    load();
  };

  if (userLoading || loading) return <Loading text="Loading tasks..." />;

  if (!isParent && !member) {
    return (
      <div>
        <PageHeader emoji="📝" title="My tasks" />
        <Card title="Your tasks" emoji="📌">
          <Empty emoji="🔗" text="Ask a parent to link your profile, then your tasks will appear here." />
        </Card>
      </div>
    );
  }

  const open = visible.filter((t) => !t.completed);
  const done = visible.filter((t) => t.completed);

  const row = (t) => (
    <li key={t.id} className="flex items-center gap-3 rounded-2xl bg-[#F7F5EF] px-3.5 py-3">
      <button
        onClick={() => toggle(t)}
        className={`w-5 h-5 shrink-0 rounded-md border-2 transition-all duration-300 ${t.completed ? "border-emerald-800 bg-emerald-800" : "border-emerald-800/40 hover:border-emerald-800 hover:scale-110"}`}
        aria-label={`Toggle ${t.title}`}
      />
      <div className="min-w-0 flex-1">
        <p className={`text-sm font-medium ${t.completed ? "text-emerald-900/40 line-through" : "text-emerald-950"}`}>{t.title}</p>
        <p className="text-xs text-emerald-900/45">{[t.category, t.due_date].filter(Boolean).join(" · ")}</p>
      </div>
      <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide ${priorityStyles[t.priority] || priorityStyles.low}`}>
        {t.priority}
      </span>
      {isParent && (
        <div className="flex gap-1 shrink-0">
          <button onClick={() => { setEditing(t); setDialogOpen(true); }} className="p-1.5 rounded-lg text-emerald-900/50 hover:bg-emerald-900/10 hover:text-emerald-900">
            <Pencil className="w-3.5 h-3.5" />
          </button>
          <button onClick={() => remove(t)} className="p-1.5 rounded-lg text-rose-500/70 hover:bg-rose-50 hover:text-rose-600">
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </li>
  );

  return (
    <div>
      <PageHeader
        emoji="📝"
        title={isParent ? "Tasks" : "My tasks"}
        subtitle={isParent ? "Projects, homework and one-off to-dos." : "Your assignments and to-dos."}
      >
        {isParent && (
          <Button onClick={() => { setEditing(null); setDialogOpen(true); }} className="bg-emerald-900 text-emerald-50 hover:bg-emerald-800 rounded-full">
            <Plus className="w-4 h-4 mr-1" /> Add task
          </Button>
        )}
      </PageHeader>
      <div className="grid gap-5 md:grid-cols-2">
        <Card title="Open" emoji="📌">
          {open.length === 0 ? <Empty text="Nothing open." /> : <ul className="space-y-2.5">{open.map(row)}</ul>}
        </Card>
        <Card title="Completed" emoji="🎉">
          {done.length === 0 ? <Empty emoji="—" text="No completed tasks yet." /> : <ul className="space-y-2.5">{done.map(row)}</ul>}
        </Card>
      </div>
      <TaskFormDialog
        open={dialogOpen}
        onClose={() => { setDialogOpen(false); setEditing(null); }}
        onSave={saveTask}
        task={editing}
        members={members}
      />
    </div>
  );
}