import React from "react";
import {
  SettingsCard,
  Row,
  Toggle,
  Segmented,
} from "@/components/settings/SettingsShared";

export default function AccessibilitySection({ prefs, setPref }) {
  return (
    <div className="space-y-5">
      <SettingsCard emoji="♿" title="Accessibility" description="Adjust HomeBase to your needs.">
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
        <Row label="High contrast" description="Stronger borders and text">
          <Toggle
            checked={!!prefs.highContrast}
            onChange={(v) => setPref("highContrast", v)}
          />
        </Row>
        <Row label="Reduced motion" description="Minimize animations">
          <Toggle
            checked={!!prefs.reducedMotion}
            onChange={(v) => setPref("reducedMotion", v)}
          />
        </Row>
        <Row label="Screen-reader labels" description="Extra descriptions for controls">
          <span className="text-xs text-emerald-900/50">On by default</span>
        </Row>
        <Row label="Keyboard navigation" description="Full keyboard support">
          <span className="text-xs text-emerald-900/50">Enabled</span>
        </Row>
        <Row label="Large touch targets" description="Bigger tap areas">
          <Toggle
            checked={!!prefs.largeTouch}
            onChange={(v) => setPref("largeTouch", v)}
          />
        </Row>
      </SettingsCard>
    </div>
  );
}