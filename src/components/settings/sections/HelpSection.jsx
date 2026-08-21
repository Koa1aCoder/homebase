import React from "react";
import { SettingsCard, ActionRow } from "@/components/settings/SettingsShared";

export default function HelpSection({ onToast }) {
  const soon = (label) => onToast(`${label} — coming soon`);
  return (
    <div className="space-y-5">
      <SettingsCard emoji="🆘" title="Help & Support" description="We're here to help.">
        <ActionRow label="Help Center" description="Browse guides and FAQs" buttonLabel="Open" onClick={() => soon("Help Center")} />
        <ActionRow label="Tutorials" description="Learn how HomeBase works" buttonLabel="View" onClick={() => soon("Tutorials")} />
        <ActionRow label="Contact support" description="Reach the HomeBase team" buttonLabel="Contact" onClick={() => soon("Contact support")} />
        <ActionRow label="Report a bug" description="Something broken?" buttonLabel="Report" onClick={() => soon("Bug report")} />
        <ActionRow label="Send feedback" description="Share your thoughts" buttonLabel="Send" onClick={() => soon("Feedback")} />
        <ActionRow label="Feature request" description="Suggest a new feature" buttonLabel="Suggest" onClick={() => soon("Feature request")} />
      </SettingsCard>
    </div>
  );
}