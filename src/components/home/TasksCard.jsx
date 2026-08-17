import React from "react";
import Card from "@/components/homebase/Card";
import Empty from "@/components/homebase/Empty";

const priorityStyles = {
  high: "bg-rose-50 text-rose-700",
  medium: "bg-amber-50 text-amber-700",
  low: "bg-emerald-50 text-emerald-700",
};

export default function TasksCard({ tasks, onToggle }) {
  return (
    <Card title="Tasks" emoji="📝" to="/tasks">
      {tasks.length === 0 ? (
        <Empty text="No open tasks. Nice." />
      ) : (
        <ul className="space-y-2">
          {tasks.map((t) => (
            <li key={t.id} className="flex items-center gap-3">
              <button
                onClick={() => onToggle(t)}
                className="w-5 h-5 shrink-0 rounded-md border-2 border-emerald-800/40 hover:border-emerald-800 hover:scale-110 transition-all duration-300"
                aria-label={`Complete ${t.title}`}
              />
              <p className="min-w-0 flex-1 text-sm text-emerald-950 truncate">{t.title}</p>
              <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide ${priorityStyles[t.priority] || priorityStyles.low}`}>
                {t.priority}
              </span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}