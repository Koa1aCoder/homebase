import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useToast } from "@/components/ui/use-toast";
import useCurrentUser from "@/hooks/useCurrentUser";
import usePreferences from "@/hooks/usePreferences";
import PageHeader from "@/components/homebase/PageHeader";
import Loading from "@/components/homebase/Loading";
import SettingsNav from "@/components/settings/SettingsNav";
import AccountSection from "@/components/settings/sections/AccountSection";
import FamilySection from "@/components/settings/sections/FamilySection";
import AppearanceSection from "@/components/settings/sections/AppearanceSection";
import DashboardSection from "@/components/settings/sections/DashboardSection";
import NotificationsSection from "@/components/settings/sections/NotificationsSection";
import PointsRewardsSection from "@/components/settings/sections/PointsRewardsSection";
import PrivacySection from "@/components/settings/sections/PrivacySection";
import AccessibilitySection from "@/components/settings/sections/AccessibilitySection";
import AppDataSection from "@/components/settings/sections/AppDataSection";
import HelpSection from "@/components/settings/sections/HelpSection";
import AboutSection from "@/components/settings/sections/AboutSection";

const ACCENTS = {
  slate: "0 0% 9%",
  emerald: "152 60% 38%",
  blue: "217 91% 55%",
  violet: "262 83% 58%",
  rose: "347 77% 55%",
  amber: "38 92% 45%",
};

const FONT_SIZES = { small: "15px", default: "16px", large: "18px", xlarge: "20px" };

export default function Settings() {
  const { user, isParent, members, loading } = useCurrentUser();
  const { prefs, setPref } = usePreferences();
  const { toast } = useToast();
  const [active, setActive] = useState("account");

  const onToast = (msg) => toast({ title: msg });

  // Color mode
  useEffect(() => {
    const root = document.documentElement;
    const mode = prefs.themeMode || "system";
    const dark =
      mode === "dark" ||
      (mode === "system" &&
        window.matchMedia("(prefers-color-scheme: dark)").matches);
    root.classList.toggle("dark", dark);
  }, [prefs.themeMode]);

  // Text size
  useEffect(() => {
    document.documentElement.style.fontSize =
      FONT_SIZES[prefs.textSize] || "16px";
  }, [prefs.textSize]);

  // Accent
  useEffect(() => {
    const v = ACCENTS[prefs.accent] || ACCENTS.slate;
    document.documentElement.style.setProperty("--primary", v);
    document.documentElement.style.setProperty("--ring", v);
  }, [prefs.accent]);

  // Toggles
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("reduce-motion", !!prefs.reducedMotion);
    root.classList.toggle("compact", !!prefs.compact);
    root.classList.toggle("high-contrast", !!prefs.highContrast);
    root.classList.toggle("large-touch", !!prefs.largeTouch);
  }, [prefs.reducedMotion, prefs.compact, prefs.highContrast, prefs.largeTouch]);

  const invite = async (email) => {
    try {
      await base44.users.inviteUser(email, "user");
      onToast(`Invite sent to ${email}`);
    } catch {
      onToast("Could not send invite");
    }
  };

  const exportData = async () => {
    try {
      const [chores, tasks, events, rewards, redemptions, goals, notifications] =
        await Promise.all([
          base44.entities.Chore.list(),
          base44.entities.Task.list(),
          base44.entities.FamilyEvent.list(),
          base44.entities.Reward.list(),
          base44.entities.Redemption.list(),
          base44.entities.FamilyGoal.list(),
          base44.entities.Notification.list(),
        ]);
      const blob = new Blob(
        [
          JSON.stringify(
            {
              exported_at: new Date().toISOString(),
              members,
              chores,
              tasks,
              events,
              rewards,
              redemptions,
              goals,
              notifications,
            },
            null,
            2
          ),
        ],
        { type: "application/json" }
      );
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "homebase-export.json";
      a.click();
      URL.revokeObjectURL(url);
      onToast("Export downloaded");
    } catch {
      onToast("Export failed");
    }
  };

  const clearCache = () => {
    try {
      localStorage.removeItem("homebase_prefs");
    } catch {}
    onToast("Cache cleared — reload to reset");
  };

  if (loading) return <Loading text="Loading settings..." />;

  const sectionProps = {
    prefs,
    setPref,
    user,
    members,
    isParent,
    onToast,
    onInvite: invite,
    onExport: exportData,
    onClearCache: clearCache,
  };

  const renderSection = () => {
    switch (active) {
      case "account":
        return <AccountSection {...sectionProps} />;
      case "family":
        return <FamilySection {...sectionProps} />;
      case "appearance":
        return <AppearanceSection {...sectionProps} />;
      case "dashboard":
        return <DashboardSection {...sectionProps} />;
      case "notifications":
        return <NotificationsSection {...sectionProps} />;
      case "points":
        return <PointsRewardsSection {...sectionProps} />;
      case "privacy":
        return <PrivacySection {...sectionProps} />;
      case "accessibility":
        return <AccessibilitySection {...sectionProps} />;
      case "appdata":
        return <AppDataSection {...sectionProps} />;
      case "help":
        return <HelpSection {...sectionProps} />;
      case "about":
        return <AboutSection {...sectionProps} />;
      default:
        return null;
    }
  };

  return (
    <div>
      <PageHeader emoji="⚙️" title="Settings" subtitle="Manage your HomeBase experience." />
      <div className="md:flex md:gap-6">
        <div className="md:w-64 md:shrink-0">
          <SettingsNav active={active} onSelect={setActive} />
        </div>
        <div className="flex-1 min-w-0 max-w-2xl pb-10">{renderSection()}</div>
      </div>
    </div>
  );
}