import React from "react";
import {
  SettingsCard,
  Row,
  Toggle,
  SelectField,
} from "@/components/settings/SettingsShared";

const CARDS = [
  { key: "card_schedule", label: "Schedule", emoji: "📅" },
  { key: "card_chores", label: "Chores", emoji: "🧹" },
  { key: "card_tasks", label: "Tasks", emoji: "✅" },
  { key: "card_goals", label: "Family goals", emoji: "🎯" },
  { key: "card_points", label: "Points", emoji: "⭐" },
  { key: "card_notifications", label: "Notifications", emoji: "🔔" },
];

export default function DashboardSection({ prefs, setPref }) {
  return (
    <div className="space-y-5">
      <SettingsCard emoji="🏠" title="Dashboard" description="Choose what your home screen shows.">
        {CARDS.map((c) => (
          <Row key={c.key} label={`${c.emoji} ${c.label}`} description="Show on the home screen">
            <Toggle
              checked={!!prefs[c.key]}
              onChange={(v) => setPref(c.key, v)}
            />
          </Row>
        ))}
        <Row label="Rearrange sections" description="Drag to reorder (coming soon)">
          <span className="text-xs text-emerald-900/40">Soon</span>
        </Row>
        <Row label="Default home screen" description="Where the app opens">
          <SelectField
            value={prefs.defaultHome}
            onChange={(v) => setPref("defaultHome", v)}
            options={[
              { value: "home", label: "Dashboard" },
              { value: "chores", label: "Chores" },
              { value: "schedule", label: "Schedule" },
              { value: "rewards", label: "Rewards" },
            ]}
          />
        </Row>
        <Row label="Default calendar view" description="How the schedule appears">
          <SelectField
            value={prefs.defaultCalendarView}
            onChange={(v) => setPref("defaultCalendarView", v)}
            options={[
              { value: "day", label: "Day" },
              { value: "week", label: "Week" },
              { value: "month", label: "Month" },
            ]}
          />
        </Row>
      </SettingsCard>
    </div>
  );
}