import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { base44 } from "@/api/base44Client";
import PageHeader from "@/components/homebase/PageHeader";
import Card from "@/components/homebase/Card";
import Empty from "@/components/homebase/Empty";
import Loading from "@/components/homebase/Loading";
import useCurrentUser from "@/hooks/useCurrentUser";

const COLORS = ["#047857", "#0891b2", "#d97706", "#be185d", "#7c3aed", "#65a30d", "#dc2626", "#0d9488"];
const MEDALS = ["🥇", "🥈", "🥉"];
const PODIUM = [1, 0, 2]; // display order: 2nd, 1st, 3rd
const STEP_HEIGHTS = ["h-20", "h-28", "h-16"];

export default function Leaderboard() {
  const [loading, setLoading] = useState(true);
  const [members, setMembers] = useState([]);
  const [chores, setChores] = useState([]);
  const { member: linkedMember, familyKey } = useCurrentUser();

  useEffect(() => {
    (async () => {
      const [mem, ch] = await Promise.all([
        base44.entities.FamilyMember.list(),
        base44.entities.Chore.list("-created_date"),
      ]);
      setMembers(mem);
      setChores(ch);
      setLoading(false);
    })();
  }, []);

  if (loading) return <Loading text="Loading the star board..." />;

  const kids = members.filter((m) => m.role === "kid");
  const ranked = [...kids].sort((a, b) => (b.points || 0) - (a.points || 0));
  const doneCount = (id) => chores.filter((c) => c.assigned_to === id && c.status === "done").length;
  const maxPoints = Math.max(1, ...ranked.map((m) => m.points || 0));

  const distinctFamilies = new Set(members.map((m) => m.created_by_id).filter(Boolean));
  const onlyFamily = distinctFamilies.size === 1;
  const isOwnFamily = (m) => m.created_by_id === familyKey || (!linkedMember && onlyFamily);
  const familyLabel = (m) => {
    if (isOwnFamily(m)) return "Your family";
    const parent = members.find((x) => x.created_by_id === m.created_by_id && x.role === "parent");
    return parent ? `${parent.name}'s family` : "Another family";
  };

  if (ranked.length === 0) {
    return (
      <div>
        <PageHeader emoji="⭐" title="Star leaderboard" subtitle="See how the kids stack up by stars earned." />
        <Card title="Leaderboard" emoji="⭐">
          <Empty emoji="🧒" text="No kids on the board yet. Add child profiles to start the competition!" />
        </Card>
      </div>
    );
  }

  return (
    <div>
      <PageHeader emoji="⭐" title="Star leaderboard" subtitle="See how the kids stack up by stars earned from chores." />

      {ranked.length >= 1 && (
        <Card title="Podium" emoji="🏆" className="mb-5">
          <div className="flex items-end justify-center gap-3 sm:gap-6 pt-2">
            {PODIUM.map((idx, pos) => {
              const kid = ranked[idx];
              if (!kid) return <div key={pos} className="flex-1 max-w-[120px]" />;
              return (
                <div key={kid.id} className="flex flex-1 max-w-[140px] flex-col items-center">
                  <div className="text-2xl sm:text-3xl">{MEDALS[idx] || "🎖️"}</div>
                  <div className="mt-1 text-3xl sm:text-4xl">{kid.emoji || "🧒"}</div>
                  <p className="mt-1 text-sm font-medium text-emerald-950 text-center truncate w-full">{kid.name}</p>
                  <p className="text-[11px] text-emerald-900/45 text-center truncate w-full">{familyLabel(kid)}</p>
                  <p className="text-xs text-emerald-900/55">{kid.points || 0} ⭐</p>
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: "auto" }}
                    transition={{ duration: 0.5, delay: pos * 0.15 }}
                    className={`mt-3 w-full ${STEP_HEIGHTS[pos]} rounded-t-2xl flex items-start justify-center pt-2`}
                    style={{ backgroundColor: `${COLORS[idx % COLORS.length]}22` }}
                  >
                    <span className="text-xs font-semibold" style={{ color: COLORS[idx % COLORS.length] }}>
                      {idx + 1}
                    </span>
                  </motion.div>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      <Card title="Star comparison" emoji="📊">
        <ul className="space-y-4">
          {ranked.map((kid, i) => {
            const pct = Math.round(((kid.points || 0) / maxPoints) * 100);
            const color = COLORS[i % COLORS.length];
            return (
              <li key={kid.id} className={`flex items-center gap-3 rounded-2xl px-2.5 py-2 ${isOwnFamily(kid) ? "bg-emerald-50 ring-1 ring-emerald-900/15" : ""}`}>
                <span className="w-6 text-center text-sm font-semibold text-emerald-900/45">{i + 1}</span>
                <span className="text-2xl shrink-0">{kid.emoji || "🧒"}</span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between mb-1">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-emerald-950 truncate">{kid.name}</p>
                      <p className="text-[11px] text-emerald-900/45 truncate">{familyLabel(kid)}</p>
                    </div>
                    <p className="text-xs text-emerald-900/55 shrink-0 ml-2">
                      {doneCount(kid.id)} chores · {kid.points || 0} ⭐
                    </p>
                  </div>
                  <div className="h-7 rounded-full bg-emerald-900/5 overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.8, ease: "easeOut", delay: i * 0.08 }}
                      className="h-full rounded-full flex items-center justify-end pr-2"
                      style={{ backgroundColor: color }}
                    >
                      <span className="text-[11px] font-semibold text-white drop-shadow-sm">{kid.points || 0}</span>
                    </motion.div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </Card>
    </div>
  );
}