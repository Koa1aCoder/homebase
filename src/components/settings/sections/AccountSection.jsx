import React from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import {
  SettingsCard,
  Row,
  ActionRow,
  InfoList,
  TextField,
} from "@/components/settings/SettingsShared";

export default function AccountSection({ user, prefs, setPref }) {
  return (
    <div className="space-y-5">
      <SettingsCard emoji="👤" title="My Account" description="Your profile and login details.">
        <div className="flex items-center gap-4 mb-4">
          <div className="h-16 w-16 rounded-full bg-emerald-100 flex items-center justify-center text-2xl">
            {prefs.avatarEmoji || "🙂"}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-emerald-950 truncate">
              {prefs.displayName || user?.full_name || "Family member"}
            </p>
            <p className="text-xs text-emerald-900/50 truncate">{user?.email}</p>
            <p className="text-xs text-emerald-700/70 mt-1 capitalize">
              {user?.role === "admin" ? "Parent" : "Kid"}
            </p>
          </div>
        </div>
        <Row label="Profile emoji" description="Pick an emoji for your avatar">
          <input
            value={prefs.avatarEmoji || "🙂"}
            onChange={(e) => setPref("avatarEmoji", e.target.value)}
            className="w-16 text-center text-xl rounded-lg border border-emerald-900/15 px-2 py-1.5"
          />
        </Row>
        <Row label="Display name" description="Shown across HomeBase">
          <TextField
            value={prefs.displayName || user?.full_name || ""}
            onChange={(v) => setPref("displayName", v)}
            placeholder="Your name"
          />
        </Row>
        <Row label="Username" description="Unique handle (coming soon)">
          <span className="text-sm text-emerald-900/40">—</span>
        </Row>
        <Row label="Email / login" description="Your sign-in email">
          <span className="text-sm font-medium text-emerald-950 truncate max-w-[220px]">
            {user?.email}
          </span>
        </Row>
        <Row label="Password & security" description="Reset your password">
          <Link
            to="/forgot-password"
            className="text-xs font-medium text-emerald-700 hover:text-emerald-900"
          >
            Reset password
          </Link>
        </Row>
      </SettingsCard>

      <SettingsCard emoji="🔗" title="Connected devices" description="Where you're signed in.">
        <InfoList
          items={[
            { emoji: "💻", label: "This browser", value: "Active now" },
            { emoji: "📱", label: "Mobile app", value: "Not connected" },
          ]}
        />
      </SettingsCard>

      <SettingsCard emoji="↩️" title="Sign out" description="End your session on this device.">
        <ActionRow
          label="Log out"
          description="You'll return to the login screen"
          buttonLabel="Log out"
          danger
          onClick={() => base44.auth.logout()}
        />
      </SettingsCard>
    </div>
  );
}