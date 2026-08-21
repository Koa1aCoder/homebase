import React from "react";
import { Link } from "react-router-dom";
import {
  SettingsCard,
  Row,
  Toggle,
  NumberField,
  InfoList,
} from "@/components/settings/SettingsShared";

export default function PointsRewardsSection({ prefs, setPref, isParent }) {
  return (
    <div className="space-y-5">
      <SettingsCard
        emoji="⭐"
        title="Points & Rewards"
        description="How your family earns and spends points."
      >
        {isParent ? (
          <>
            <Row label="Parent settings" description="Visible only to parents">
              <span className="text-xs font-medium text-emerald-700">Enabled</span>
            </Row>
            <Row label="Points system" description="Points are earned by completing chores">
              <span className="text-xs text-emerald-900/50">Active</span>
            </Row>
            <Row label="Approval required" description="Parents approve chore completions">
              <Toggle
                checked={!!prefs.approvalRequired}
                onChange={(v) => setPref("approvalRequired", v)}
              />
            </Row>
            <Row label="Default chore points" description="Points for a new chore">
              <NumberField
                value={prefs.defaultChorePoints}
                onChange={(v) => setPref("defaultChorePoints", v)}
                min={1}
                max={500}
              />
            </Row>
            <Row label="Point limit" description="Max points a kid can hold">
              <NumberField
                value={prefs.pointLimit}
                onChange={(v) => setPref("pointLimit", v)}
                min={10}
                max={10000}
                step={10}
              />
            </Row>
            <Row label="Reward redemption rules" description="Stock and cost per reward">
              <span className="text-xs text-emerald-900/50">Per reward</span>
            </Row>
            <Row label="Reward request approval" description="Parents approve redemptions">
              <Toggle
                checked={!!prefs.rewardApproval}
                onChange={(v) => setPref("rewardApproval", v)}
              />
            </Row>
          </>
        ) : (
          <InfoList
            items={[
              { emoji: "⭐", label: "Your points", value: "See dashboard" },
              { emoji: "🎁", label: "Rewards", value: "Visit the shop" },
            ]}
          />
        )}
        <Row label="Reward history" description="View past redemptions">
          <Link
            to="/rewards"
            className="text-xs font-medium text-emerald-700 hover:text-emerald-900"
          >
            Open
          </Link>
        </Row>
      </SettingsCard>
    </div>
  );
}