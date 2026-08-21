import React from "react";

export const SETTINGS_SECTIONS = [
  { id: "account", emoji: "👤", label: "My Account" },
  { id: "family", emoji: "👨‍👩‍👧", label: "Family & Household" },
  { id: "appearance", emoji: "🎨", label: "Appearance" },
  { id: "dashboard", emoji: "🏠", label: "Dashboard" },
  { id: "notifications", emoji: "🔔", label: "Notifications" },
  { id: "points", emoji: "⭐", label: "Points & Rewards" },
  { id: "privacy", emoji: "🔒", label: "Privacy & Safety" },
  { id: "accessibility", emoji: "♿", label: "Accessibility" },
  { id: "appdata", emoji: "🛠️", label: "App & Data" },
  { id: "help", emoji: "🆘", label: "Help & Support" },
  { id: "about", emoji: "ℹ️", label: "About" },
];

export default function SettingsNav({ active, onSelect }) {
  return (
    <>
      <nav className="hidden md:block sticky top-4">
        <ul className="space-y-1">
          {SETTINGS_SECTIONS.map((s) => (
            <li key={s.id}>
              <button
                onClick={() => onSelect(s.id)}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium transition-colors ${
                  active === s.id
                    ? "bg-emerald-900 text-emerald-50"
                    : "text-emerald-900/70 hover:bg-emerald-50"
                }`}
              >
                <span>{s.emoji}</span>
                {s.label}
              </button>
            </li>
          ))}
        </ul>
      </nav>
      <nav className="md:hidden -mx-4 px-4 mb-2">
        <div className="flex gap-2 overflow-x-auto pb-2">
          {SETTINGS_SECTIONS.map((s) => (
            <button
              key={s.id}
              onClick={() => onSelect(s.id)}
              className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
                active === s.id
                  ? "bg-emerald-900 text-emerald-50"
                  : "bg-emerald-50 text-emerald-900/70"
              }`}
            >
              {s.emoji} {s.label}
            </button>
          ))}
        </div>
      </nav>
    </>
  );
}