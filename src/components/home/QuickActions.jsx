import React from "react";
import { Link } from "react-router-dom";

const actions = [
  { to: "/chores", label: "Add chore", emoji: "✅" },
  { to: "/tasks", label: "Add task", emoji: "📝" },
  { to: "/schedule", label: "Add event", emoji: "📅" },
  { to: "/family", label: "Family", emoji: "🏆" },
];

export default function QuickActions() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
      {actions.map((a) => (
        <Link
          key={a.to}
          to={a.to}
          className="group rounded-2xl bg-white border border-emerald-900/8 px-4 py-3.5 flex items-center gap-2.5 hover:-translate-y-0.5 hover:shadow-[0_16px_32px_-24px_rgba(6,46,33,0.4)] transition-all duration-300"
        >
          <span className="text-lg">{a.emoji}</span>
          <span className="text-sm font-medium text-emerald-950">{a.label}</span>
        </Link>
      ))}
    </div>
  );
}