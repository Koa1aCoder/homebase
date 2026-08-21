import React from "react";
import { SettingsCard, InfoList, ActionRow } from "@/components/settings/SettingsShared";

export default function AboutSection({ onToast }) {
  return (
    <div className="space-y-5">
      <SettingsCard emoji="ℹ️" title="About HomeBase" description="The family management hub.">
        <InfoList
          items={[
            { emoji: "🏷️", label: "App version", value: "1.0.0" },
            { emoji: "🆕", label: "What's new", value: "Rewards Store" },
            { emoji: "🏗️", label: "Build", value: "2026.08" },
          ]}
        />
      </SettingsCard>
      <SettingsCard emoji="📜" title="Legal" description="Policies and credits.">
        <ActionRow label="Terms of Service" description="Read the terms" buttonLabel="Open" onClick={() => onToast("Opening Terms...")} />
        <ActionRow label="Privacy Policy" description="How we handle data" buttonLabel="Open" onClick={() => onToast("Opening Privacy Policy...")} />
        <ActionRow label="Licenses" description="Open-source credits" buttonLabel="View" onClick={() => onToast("Opening Licenses...")} />
      </SettingsCard>
    </div>
  );
}