import { useState, useCallback } from "react";

const KEY = "homebase_prefs";

const defaults = {
  themeMode: "system",
  accent: "slate",
  textSize: "default",
  reducedMotion: false,
  compact: false,
  highContrast: false,
  largeTouch: false,
  avatarEmoji: "🙂",
  displayName: "",
  householdName: "Our Family",
  householdEmoji: "🏠",
  familyCode: "",
  defaultHome: "home",
  defaultCalendarView: "week",
  card_schedule: true,
  card_chores: true,
  card_tasks: true,
  card_goals: true,
  card_points: true,
  card_notifications: true,
  notif_chores: true,
  notif_tasks: true,
  notif_rewards: true,
  notif_approvals: true,
  notif_schedule: true,
  notif_announcements: true,
  notif_goals: true,
  quietStart: "22:00",
  quietEnd: "07:00",
  approvalRequired: true,
  defaultChorePoints: 10,
  pointLimit: 500,
  rewardApproval: true,
  profileVisibility: "family",
  language: "en",
  timezone: "auto",
  dateFormat: "MM/DD/YYYY",
  timeFormat: "12h",
  startOfWeek: "sunday",
};

export default function usePreferences() {
  const [prefs, setPrefs] = useState(() => {
    try {
      const raw = localStorage.getItem(KEY);
      const stored = raw ? JSON.parse(raw) : {};
      if (stored.parentPin) {
        delete stored.parentPin;
        localStorage.setItem(KEY, JSON.stringify(stored));
      }
      return { ...defaults, ...stored };
    } catch {
      return defaults;
    }
  });

  const setPref = useCallback((key, value) => {
    setPrefs((prev) => {
      const next = { ...prev, [key]: value };
      try { localStorage.setItem(KEY, JSON.stringify(next)); } catch {}
      return next;
    });
  }, []);

  return { prefs, setPref };
}