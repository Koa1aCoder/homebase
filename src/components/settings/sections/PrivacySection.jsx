import React from "react";
import { Link } from "react-router-dom";
import {
  SettingsCard,
  Row,
  ActionRow,
  SelectField,
  TextField,
} from "@/components/settings/SettingsShared";

export default function PrivacySection({ prefs, setPref, isParent, onToast }) {
  return (
    <div className="space-y-5">
      <SettingsCard emoji="🔒" title="Privacy & Safety" description="Keep your family secure.">
        {isParent && (
          <ActionRow
            label="Parent PIN"
            description="Approval PIN on this device (parent actions are enforced by your account role)"
            buttonLabel="Reset"
            onClick={() => {
              localStorage.removeItem("homebase_parent_pin_hash");
              localStorage.removeItem("homebase_parent_pin");
              onToast("Parent PIN cleared — you'll set a new one at your next approval");
            }}
          />
        )}
        <Row label="Kid permissions" description="What kids can do without approval">
          <span className="text-xs text-emerald-900/50">Redeem with approval</span>
        </Row>
        <Row label="Profile visibility" description="Who can see your profile">
          <SelectField
            value={prefs.profileVisibility}
            onChange={(v) => setPref("profileVisibility", v)}
            options={[
              { value: "family", label: "Family only" },
              { value: "private", label: "Private" },
            ]}
          />
        </Row>
        <Row label="Data & privacy controls" description="Manage stored data">
          <span className="text-xs text-emerald-900/50">See App & Data</span>
        </Row>
        <Row label="Blocked / removed members" description="Review blocked accounts">
          <Link
            to="/family"
            className="text-xs font-medium text-emerald-700 hover:text-emerald-900"
          >
            Manage
          </Link>
        </Row>
        <ActionRow
          label="Report a problem"
          description="Tell us if something looks wrong"
          buttonLabel="Report"
          onClick={() => onToast("Thanks — we'll take a look")}
        />
      </SettingsCard>
    </div>
  );
}