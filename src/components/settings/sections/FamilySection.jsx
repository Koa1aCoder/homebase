import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  SettingsCard,
  Row,
  ActionRow,
  InfoList,
  TextField,
} from "@/components/settings/SettingsShared";

export default function FamilySection({ members, prefs, setPref, onInvite, onToast }) {
  const [email, setEmail] = useState("");

  const sendInvite = () => {
    if (!email) return;
    onInvite(email);
    setEmail("");
  };

  const regenCode = () => {
    const code = Math.random().toString(36).slice(2, 8).toUpperCase();
    setPref("familyCode", code);
    onToast("New family code generated");
  };

  return (
    <div className="space-y-5">
      <SettingsCard emoji="🏠" title="Household" description="Your family's identity in HomeBase.">
        <Row label="Household name" description="Displayed on the dashboard">
          <TextField value={prefs.householdName} onChange={(v) => setPref("householdName", v)} />
        </Row>
        <Row label="Household emoji" description="A little icon for your home">
          <input
            value={prefs.householdEmoji || "🏠"}
            onChange={(e) => setPref("householdEmoji", e.target.value)}
            className="w-16 text-center text-xl rounded-lg border border-emerald-900/15 px-2 py-1.5"
          />
        </Row>
      </SettingsCard>

      <SettingsCard emoji="👨‍👩‍👧" title="Family members" description="Everyone in your household.">
        {members && members.length > 0 ? (
          <ul className="space-y-2 mb-4">
            {members.map((m) => (
              <li
                key={m.id}
                className="flex items-center justify-between rounded-xl bg-emerald-50/60 px-3 py-2"
              >
                <span className="flex items-center gap-2 text-sm text-emerald-950">
                  <span>{m.emoji}</span>
                  {m.name}
                </span>
                <span className="text-xs font-medium text-emerald-700/70 capitalize">
                  {m.role}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-emerald-900/50 mb-4">No members yet.</p>
        )}
        <Row label="Manage members" description="Add, edit, or remove family members">
          <Link
            to="/family"
            className="text-xs font-medium text-emerald-700 hover:text-emerald-900"
          >
            Open
          </Link>
        </Row>
        <Row label="Invite family member" description="Send an invite by email">
          <div className="flex gap-2">
            <TextField
              value={email}
              onChange={setEmail}
              placeholder="name@email.com"
              type="email"
              width={200}
            />
            <button
              onClick={sendInvite}
              className="px-3 py-1.5 text-xs font-medium rounded-full bg-emerald-900 text-emerald-50"
            >
              Invite
            </button>
          </div>
        </Row>
        <Row label="Remove member" description="Remove someone from the household">
          <Link
            to="/family"
            className="text-xs font-medium text-rose-600 hover:text-rose-700"
          >
            Manage
          </Link>
        </Row>
      </SettingsCard>

      <SettingsCard emoji="🛡️" title="Roles & permissions" description="Who can do what.">
        <InfoList
          items={[
            { emoji: "🧑‍🏫", label: "Parent", value: "Full access" },
            { emoji: "🧒", label: "Kid", value: "Limited access" },
          ]}
        />
        <Row label="Parent/kid permissions" description="Per-role capabilities">
          <span className="text-xs text-emerald-900/40">Default</span>
        </Row>
        <Row label="Switch household" description="Move to another household (coming soon)">
          <span className="text-xs text-emerald-900/40">Soon</span>
        </Row>
      </SettingsCard>

      <SettingsCard emoji="🔑" title="Family code" description="Share this code to let others join.">
        <Row label="Your family code" description="Use it on the join screen">
          <span className="font-mono text-sm font-semibold tracking-widest text-emerald-900">
            {prefs.familyCode || "—"}
          </span>
        </Row>
        <ActionRow
          label="Regenerate code"
          description="Create a new join code"
          buttonLabel={prefs.familyCode ? "Regenerate" : "Generate"}
          onClick={regenCode}
        />
      </SettingsCard>
    </div>
  );
}