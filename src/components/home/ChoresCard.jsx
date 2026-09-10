import React from "react";
import Card from "@/components/homebase/Card";
import Empty from "@/components/homebase/Empty";

export default function ChoresCard({ chores, members, onComplete }) {
  const nameOf = (id) => members.find((m) => m.id === id)?.name;
  return (
    <Card title="Today's chores" emoji="✅" to="/chores">
      {chores.length === 0 ? (
        <Empty emoji="📝" text="No chores yet — add some to get started!" />
      ) : (
        <ul className="space-y-2">
          {chores.map((c) => (
            <li
              key={c.id}
              className="flex items-center gap-3 rounded-2xl bg-[#F7F5EF] px-3.5 py-3"
            >
              <button
                onClick={() => onComplete(c)}
                disabled={c.status !== "todo"}
                className={`w-5 h-5 shrink-0 rounded-full border-2 transition-all duration-300 ${
                  c.status === "todo"
                    ? "border-emerald-800/40 hover:border-emerald-800 hover:scale-110"
                    : "border-emerald-800 bg-emerald-800"
                }`}
                aria-label={`Complete ${c.title}`}
              />
              <div className="min-w-0 flex-1">
                <p className={`text-sm font-medium truncate ${c.status === "done" ? "text-emerald-900/40 line-through" : "text-emerald-950"}`}>
                  {c.title}
                </p>
                <p className="text-xs text-emerald-900/45">
                  {nameOf(c.assigned_to) || "Unassigned"}
                  {c.status === "awaiting_approval" && " · waiting for approval"}
                </p>
              </div>
              <span className="text-xs font-medium text-emerald-800 shrink-0">+{c.points} ⭐</span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}