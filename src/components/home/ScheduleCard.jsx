import React from "react";
import Card from "@/components/homebase/Card";
import Empty from "@/components/homebase/Empty";
import usePreferences from "@/hooks/usePreferences";
import { formatTime } from "@/lib/time";

export default function ScheduleCard({ events, members }) {
  const { prefs } = usePreferences();
  const nameOf = (id) => members.find((m) => m.id === id)?.name;
  return (
    <Card title="Today's schedule" emoji="📅" to="/schedule">
      {events.length === 0 ? (
        <Empty emoji="🌤️" text="Nothing on the calendar today." />
      ) : (
        <ul className="space-y-3">
          {events.map((e) => (
            <li key={e.id} className="flex items-start gap-4">
              <span className="w-14 shrink-0 text-xs font-medium text-emerald-800 pt-0.5">
                {formatTime(e.start_time, prefs.timeFormat)}
              </span>
              <div>
                <p className="text-sm font-medium text-emerald-950">{e.title}</p>
                <p className="text-xs text-emerald-900/45">
                  {[nameOf(e.member), e.location, e.kind].filter(Boolean).join(" · ")}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}