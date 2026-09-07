import React from "react";
import {
  SettingsCard,
  Row,
  Toggle,
  Segmented,
} from "@/components/settings/SettingsShared";

const ACCENTS = [
  { id: "slate", label: "Slate", hex: "#1f2937" },
  { id: "emerald", label: "Emerald", hex: "#059669" },
  { id: "blue", label: "Blue", hex: "#2563eb" },
  { id: "violet", label: "Violet", hex: "#7c3aed" },
  { id: "rose", label: "Rose", hex: "#e11d48" },
  { id: "amber", label: "Amber", hex: "#f59e0b" },
];

export default function AppearanceSection({ prefs, setPref }) {
  return (
    <div className="space-y-5">
      <SettingsCard emoji="🎨" title="Appearance" description="Make HomeBase feel like yours.">
        <Row label="Color mode" description="Light, dark, or follow your system">
          <Segmented
            value={prefs.themeMode}
            onChange={(v) => setPref("themeMode", v)}
            options={[
              { value: "light", label: "Light" },
              { value: "dark", label: "Dark" },
              { value: "system", label: "System" },
            ]}
          />
        </Row>
        <Row label="Accent color" description="Used for buttons and highlights">
          <div className="flex gap-2">
            {ACCENTS.map((a) => (
              <button
                key={a.id}
                onClick={() => setPref("accent", a.id)}
                title={a.label}
                className={`h-7 w-7 rounded-full border-2 transition-transform ${
                  prefs.accent === a.id
                    ? "border-emerald-900 scale-110"
                    : "border-transparent"
                }`}
                style={{ backgroundColor: a.hex }}
              />
            ))}
          </div>
        </Row>
        <Row label="Theme" description="Overall look preset">
          <Segmented
            value={prefs.themeMode === "dark" ? "dark" : "light"}
            onChange={(v) => setPref("themeMode", v)}
            options={[
              { value: "light", label: "Bright" },
              { value: "dark", label: "Cozy" },
            ]}
          />
        </Row>
        <Row label="Text size" description="Scale the whole interface">
          <Segmented
            value={prefs.textSize}
            onChange={(v) => setPref("textSize", v)}
            options={[
              { value: "small", label: "S" },
              { value: "default", label: "M" },
              { value: "large", label: "L" },
              { value: "xlarge", label: "XL" },
            ]}
          />
        </Row>
        <Row label="Reduced motion" description="Minimize animations">
          <Toggle
            checked={!!prefs.reducedMotion}
            onChange={(v) => setPref("reducedMotion", v)}
          />
        </Row>
        <Row label="Compact layout" description="Tighter spacing">
          <Toggle checked={!!prefs.compact} onChange={(v) => setPref("compact", v)} />
        </Row>
        <Row label="Time format" description="12-hour or 24-hour clock">
          <Segmented
            value={prefs.timeFormat}
            onChange={(v) => setPref("timeFormat", v)}
            options={[
              { value: "12h", label: "12h" },
              { value: "24h", label: "24h" },
            ]}
          />
        </Row>
      </SettingsCard>
    </div>
  );
}