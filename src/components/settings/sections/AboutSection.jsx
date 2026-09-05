import React, { useState } from "react";
import { SettingsCard, InfoList, ActionRow } from "@/components/settings/SettingsShared";
import InfoDialog from "@/components/settings/InfoDialog";

const TERMS = (
  <>
    <p>HomeBase is a family management app provided by Base44. By using the app you agree to use it for personal, household purposes and to keep your family's data accurate.</p>
    <p>You are responsible for the chores, tasks, events, and rewards you create. The app is provided "as is" without warranties. Points and rewards have no monetary value and are managed by your household.</p>
  </>
);

const PRIVACY = (
  <>
    <p>HomeBase stores your family's data — members, chores, tasks, events, rewards, and notifications — securely in your Base44 app database.</p>
    <p>Only members of your household can see your data. Parents can manage members and remove access at any time. Your data is not sold or shared with third parties.</p>
    <p>You can export or clear your local data anytime from the App & Data section of Settings.</p>
  </>
);

const LICENSES = (
  <>
    <p>HomeBase is built on the Base44 platform and uses open-source software including React, Tailwind CSS, Radix UI, lucide-react, and Recharts, under their respective licenses.</p>
  </>
);

const WHATS_NEW = (
  <>
    <div>
      <p className="font-medium text-emerald-950">🏡 Homey assistant</p>
      <p>Ask Homey about your week, points, and chores — it can add items for you too.</p>
    </div>
    <div>
      <p className="font-medium text-emerald-950">🎁 Rewards Store</p>
      <p>A categorized catalog with 350+ rewards and parent-managed redemptions.</p>
    </div>
    <div>
      <p className="font-medium text-emerald-950">⚙️ Full Settings</p>
      <p>Appearance, accessibility, notifications, privacy, and data export.</p>
    </div>
  </>
);

export default function AboutSection({ onToast }) {
  const [info, setInfo] = useState(null);

  return (
    <div className="space-y-5">
      <SettingsCard emoji="ℹ️" title="About HomeBase" description="The family management hub.">
        <InfoList
          items={[
            { emoji: "🏷️", label: "App version", value: "1.0.0" },
            { emoji: "🏗️", label: "Build", value: "2026.09" },
          ]}
        />
        <ActionRow label="What's new" description="Latest changes" buttonLabel="View" onClick={() => setInfo({ emoji: "🆕", title: "What's new", description: "What's in this version.", body: WHATS_NEW })} />
      </SettingsCard>
      <SettingsCard emoji="📜" title="Legal" description="Policies and credits.">
        <ActionRow label="Terms of Service" description="Read the terms" buttonLabel="Open" onClick={() => setInfo({ emoji: "📜", title: "Terms of Service", description: "How HomeBase may be used.", body: TERMS })} />
        <ActionRow label="Privacy Policy" description="How we handle data" buttonLabel="Open" onClick={() => setInfo({ emoji: "🔒", title: "Privacy Policy", description: "Your data, your control.", body: PRIVACY })} />
        <ActionRow label="Licenses" description="Open-source credits" buttonLabel="View" onClick={() => setInfo({ emoji: "🧩", title: "Licenses", description: "Open-source software we use.", body: LICENSES })} />
      </SettingsCard>

      <InfoDialog
        open={!!info}
        onOpenChange={(o) => !o && setInfo(null)}
        emoji={info?.emoji}
        title={info?.title}
        description={info?.description}
      >
        {info?.body}
      </InfoDialog>
    </div>
  );
}