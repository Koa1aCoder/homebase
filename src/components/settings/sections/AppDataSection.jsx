import React from "react";
import {
  SettingsCard,
  Row,
  ActionRow,
  SelectField,
  InfoList,
} from "@/components/settings/SettingsShared";

export default function AppDataSection({ prefs, setPref, onExport, onClearCache }) {
  return (
    <div className="space-y-5">
      <SettingsCard emoji="🛠️" title="App & Data" description="Regional and data preferences.">
        <Row label="Language" description="Interface language">
          <SelectField
            value={prefs.language}
            onChange={(v) => setPref("language", v)}
            options={[
              { value: "en", label: "English" },
              { value: "es", label: "Español" },
              { value: "fr", label: "Français" },
              { value: "de", label: "Deutsch" },
              { value: "pt", label: "Português" },
            ]}
          />
        </Row>
        <Row label="Time zone" description="Used for schedule times">
          <SelectField
            value={prefs.timezone}
            onChange={(v) => setPref("timezone", v)}
            options={[
              { value: "auto", label: "Automatic" },
              { value: "utc", label: "UTC" },
              { value: "est", label: "Eastern" },
              { value: "pst", label: "Pacific" },
            ]}
          />
        </Row>
        <Row label="Date format" description="How dates are shown">
          <SelectField
            value={prefs.dateFormat}
            onChange={(v) => setPref("dateFormat", v)}
            options={[
              { value: "MM/DD/YYYY", label: "MM/DD/YYYY" },
              { value: "DD/MM/YYYY", label: "DD/MM/YYYY" },
              { value: "YYYY-MM-DD", label: "YYYY-MM-DD" },
            ]}
          />
        </Row>
        <Row label="Start of week" description="First day in calendars">
          <SelectField
            value={prefs.startOfWeek}
            onChange={(v) => setPref("startOfWeek", v)}
            options={[
              { value: "sunday", label: "Sunday" },
              { value: "monday", label: "Monday" },
            ]}
          />
        </Row>
      </SettingsCard>

      <SettingsCard emoji="💾" title="Storage" description="Manage your data.">
        <InfoList
          items={[
            { emoji: "📦", label: "Storage used", value: "—" },
            { emoji: "🗂️", label: "Records", value: "Synced" },
          ]}
        />
        <ActionRow
          label="Export family data"
          description="Download a JSON backup"
          buttonLabel="Export"
          onClick={onExport}
        />
        <ActionRow
          label="Backup / restore"
          description="Restore from a backup (coming soon)"
          buttonLabel="Soon"
          disabled
          onClick={() => {}}
        />
        <ActionRow
          label="Clear cache"
          description="Reset local preferences"
          buttonLabel="Clear"
          danger
          onClick={onClearCache}
        />
      </SettingsCard>
    </div>
  );
}