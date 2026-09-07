import React from "react";
import { format } from "date-fns";
import { Pencil, Trash2 } from "lucide-react";
import Empty from "@/components/homebase/Empty";
import usePreferences from "@/hooks/usePreferences";
import { formatTime } from "@/lib/time";

const KIND_EMOJI = {
  school: "🎒",
  sports: "⚽",
  appointment: "🩺",
  family: "🏡",
  activity: "🎨",
  other: "📌",
};

export default function DayAgenda({ day, events, members, onEdit, onDelete }) {
  const { prefs } = usePreferences();
  const nameOf = (id) => members.find((m) => m.id === id)?.name;
  const key = format(day, "yyyy-MM-dd");
  const items = events
    .filter((e) => e.date === key)
    .sort((a, b) => (a.start_time || "99").localeCompare(b.start_time || "99"));

  return (
    <div>
      <div className="flex items-baseline justify-between mb-4">
        <p className="font-display text-lg text-emerald-950">{format(day, "EEEE")}</p>
        <p className="text-sm text-emerald-900/50">{format(day, "MMM d")}</p>
      </div>
      {items.length === 0 ? (
        <Empty emoji="🌤️" text="No events this day. Tap “Add event” to schedule one." />
      ) : (
        <ul className="space-y-2.5">
          {items.map((e) => (
            <li key={e.id} className="flex gap-3 rounded-2xl bg-[#F7F5EF] px-4 py-3">
              <div className="w-14 shrink-0 pt-0.5">
                <p className="text-xs font-semibold text-emerald-800">{formatTime(e.start_time, prefs.timeFormat)}</p>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-emerald-950 flex items-center gap-1.5">
                  <span>{KIND_EMOJI[e.kind] || "📌"}</span>
                  {e.title}
                </p>
                <p className="text-xs text-emerald-900/45 mt-0.5">
                  {[nameOf(e.member), e.location].filter(Boolean).join(" · ")}
                </p>
              </div>
              <div className="flex gap-1">
                <button onClick={() => onEdit(e)} className="p-1.5 rounded-lg text-emerald-900/50 hover:bg-emerald-900/10 hover:text-emerald-900">
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => onDelete(e)} className="p-1.5 rounded-lg text-rose-500/70 hover:bg-rose-50 hover:text-rose-600">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}