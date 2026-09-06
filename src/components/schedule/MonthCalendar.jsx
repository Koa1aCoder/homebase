import React from "react";
import { cn } from "@/lib/utils";
import {
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  startOfMonth,
  startOfWeek,
} from "date-fns";

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

export default function MonthCalendar({ monthDate, selected, events, onSelect }) {
  const start = startOfWeek(startOfMonth(monthDate), { weekStartsOn: 0 });
  const end = endOfWeek(endOfMonth(monthDate), { weekStartsOn: 0 });
  const days = eachDayOfInterval({ start, end });
  const today = new Date();

  const byDate = events.reduce((acc, e) => {
    if (!e.date) return acc;
    (acc[e.date] = acc[e.date] || []).push(e);
    return acc;
  }, {});

  return (
    <div>
      <div className="grid grid-cols-7 mb-1">
        {WEEKDAYS.map((d) => (
          <div key={d} className="text-center text-xs font-medium text-emerald-900/40 py-1">{d}</div>
        ))}
      </div>
      <div className="grid grid-cols-7">
        {days.map((day) => {
          const key = format(day, "yyyy-MM-dd");
          const inMonth = isSameMonth(day, monthDate);
          const isToday = isSameDay(day, today);
          const isSelected = selected && isSameDay(day, selected);
          const count = (byDate[key] || []).length;
          return (
            <button
              key={key}
              type="button"
              onClick={() => onSelect(day)}
              className="flex flex-col items-center justify-center py-1 rounded-lg hover:bg-emerald-50"
            >
              <span
                className={cn(
                  "flex items-center justify-center w-9 h-9 rounded-full text-sm transition-colors",
                  !inMonth && "text-emerald-900/25",
                  inMonth && !isToday && !isSelected && "text-emerald-950",
                  isToday && "bg-emerald-600 text-white font-semibold",
                  isSelected && !isToday && "bg-emerald-100 text-emerald-900 font-medium"
                )}
              >
                {format(day, "d")}
              </span>
              <span className="mt-1 h-1 flex gap-0.5">
                {count > 0 && inMonth && (
                  <>
                    <span className="h-1 w-1 rounded-full bg-emerald-500" />
                    {count > 1 && <span className="h-1 w-1 rounded-full bg-emerald-400" />}
                    {count > 2 && <span className="h-1 w-1 rounded-full bg-emerald-300" />}
                  </>
                )}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}