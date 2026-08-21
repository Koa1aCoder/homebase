import React from "react";
import {
  SettingsCard,
  Row,
  Toggle,
  TextField,
} from "@/components/settings/SettingsShared";

const NOTIFS = [
  { key: "notif_chores", label: "Chore reminders", emoji: "🧹" },
  { key: "notif_tasks", label: "Task reminders", emoji: "✅" },
  { key: "notif_rewards", label: "Reward updates", emoji: "🎁" },
  { key: "notif_approvals", label: "Parent approval requests", emoji: "📩" },
  { key: "notif_schedule", label: "Schedule reminders", emoji: "📅" },
  { key: "notif_announcements", label: "Announcements", emoji: "📣" },
  { key: "notif_goals", label: "Family goal updates", emoji: "🎯" },
];

export default function NotificationsSection({ prefs, setPref }) {
  return (
    <div className="space-y-5">
      <SettingsCard emoji="🔔" title="Notifications" description="Choose what you're alerted about.">
        {NOTIFS.map((n) => (
          <Row key={n.key} label={`${n.emoji} ${n.label}`} description="">
            <Toggle
              checked={!!prefs[n.key]}
              onChange={(v) => setPref(n.key, v)}
            />
          </Row>
        ))}
        <Row label="Quiet hours" description="Pause non-urgent alerts during these times">
          <div className="flex items-center gap-2">
            <TextField
              type="time"
              value={prefs.quietStart}
              onChange={(v) => setPref("quietStart", v)}
              width={110}
            />
            <span className="text-xs text-emerald-900/40">to</span>
            <TextField
              type="time"
              value={prefs.quietEnd}
              onChange={(v) => setPref("quietEnd", v)}
              width={110}
            />
          </div>
        </Row>
      </SettingsCard>
    </div>
  );
}