import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import useCurrentUser from "@/hooks/useCurrentUser";
import PageHeader from "@/components/homebase/PageHeader";
import Loading from "@/components/homebase/Loading";
import Empty from "@/components/homebase/Empty";
import Card from "@/components/homebase/Card";
import RewardFormDialog from "@/components/rewards/RewardFormDialog";
import { CATEGORIES, CAT_MAP } from "@/components/rewards/rewardCategories";
import { Button } from "@/components/ui/button";

export default function RewardShop() {
  const { user, isParent, isKid, loading } = useCurrentUser();
  const [rewards, setRewards] = useState([]);
  const [redemptions, setRedemptions] = useState([]);
  const [members, setMembers] = useState([]);
  const [busy, setBusy] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [filter, setFilter] = useState("all");
  const [redeemFor, setRedeemFor] = useState("");

  const load = async () => {
    const [r, red, mems] = await Promise.all([
      base44.entities.Reward.list("category"),
      base44.entities.Redemption.list("-created_date", 100),
      base44.entities.FamilyMember.list(),
    ]);
    setRewards(r);
    setRedemptions(red);
    setMembers(mems);
    setBusy(false);
  };

  useEffect(() => { load(); }, []);

  const currentMember = members.find((m) => m.user_id === user?.id) || null;
  const myPoints = currentMember?.points || 0;
  const activeRewards = rewards.filter((r) => r.active && (r.stock == null || r.stock > 0));

  const redeem = async (reward, member = currentMember) => {
    if (!member || (member.points || 0) < reward.cost) return;
    setBusy(true);
    try {
      await base44.entities.Redemption.create({
        reward_id: reward.id,
        reward_title: reward.title,
        reward_emoji: reward.emoji || "🎁",
        member_id: member.id,
        member_name: member.name,
        points_spent: reward.cost,
        status: "pending",
      });
      await base44.entities.FamilyMember.update(member.id, { points: (member.points || 0) - reward.cost });
      if (reward.stock != null && reward.stock > 0) {
        const newStock = reward.stock - 1;
        await base44.entities.Reward.update(reward.id, { stock: newStock, active: newStock > 0 });
      }
    } finally {
      await load();
    }
  };

  const saveReward = async (data) => {
    if (editing) await base44.entities.Reward.update(editing.id, data);
    else await base44.entities.Reward.create(data);
    await load();
  };

  const deleteReward = async (reward) => {
    await base44.entities.Reward.delete(reward.id);
    await load();
  };

  const toggleActive = async (reward) => {
    await base44.entities.Reward.update(reward.id, { active: !reward.active });
    await load();
  };

  const fulfill = async (red) => {
    await base44.entities.Redemption.update(red.id, { status: "fulfilled" });
    await load();
  };

  const refund = async (red) => {
    const m = members.find((mm) => mm.id === red.member_id);
    if (m) await base44.entities.FamilyMember.update(m.id, { points: (m.points || 0) + red.points_spent });
    await base44.entities.Redemption.update(red.id, { status: "cancelled" });
    await load();
  };

  if (loading || busy) return <Loading />;

  const redeemMember = members.find((m) => m.id === redeemFor) || members.find((m) => m.role === "kid") || members[0] || null;
  const myRedemptions = redemptions.filter((r) => r.member_id === currentMember?.id);
  const myPending = myRedemptions.filter((r) => r.status === "pending");
  const pendingApprovals = redemptions.filter((r) => r.status === "pending");

  const filtered = filter === "all" ? activeRewards : activeRewards.filter((r) => r.category === filter);
  const parentFiltered = filter === "all" ? rewards : rewards.filter((r) => r.category === filter);

  const FilterChips = () => (
    <div className="flex flex-wrap gap-2 mb-5">
      <button
        onClick={() => setFilter("all")}
        className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors ${filter === "all" ? "bg-emerald-900 text-emerald-50 border-emerald-900" : "bg-white text-emerald-800 border-emerald-900/12 hover:bg-emerald-50"}`}
      >
        ✨ All
      </button>
      {CATEGORIES.map((c) => (
        <button
          key={c.id}
          onClick={() => setFilter(c.id)}
          className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors ${filter === c.id ? "bg-emerald-900 text-emerald-50 border-emerald-900" : "bg-white text-emerald-800 border-emerald-900/12 hover:bg-emerald-50"}`}
        >
          {c.emoji} {c.label}
        </button>
      ))}
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      <PageHeader emoji="🎁" title="Reward Shop" subtitle="Spend your points on fun treats, privileges and experiences.">
        {isParent && (
          <Button onClick={() => { setEditing(null); setDialogOpen(true); }} className="bg-emerald-900 text-emerald-50 hover:bg-emerald-800">
            + Add reward
          </Button>
        )}
      </PageHeader>

      {isKid && (
        <>
          <div className="rounded-3xl bg-gradient-to-br from-emerald-900 to-emerald-700 text-emerald-50 p-5 sm:p-6 mb-6 flex items-center justify-between">
            <div>
              <p className="text-sm text-emerald-100/80">Your points balance</p>
              <p className="text-3xl font-semibold font-heading mt-0.5">{myPoints} pts</p>
            </div>
            <span className="text-4xl">{currentMember?.emoji || "🙂"}</span>
          </div>

          {myPending.length > 0 && (
            <Card title="Waiting for approval" emoji="⏳" className="mb-6 border-amber-300/40">
              <ul className="space-y-2">
                {myPending.map((r) => (
                  <li key={r.id} className="flex items-center gap-3 text-sm">
                    <span className="text-xl">{r.reward_emoji}</span>
                    <span className="font-medium text-emerald-950">{r.reward_title}</span>
                    <span className="text-emerald-900/50">· {r.points_spent} pts</span>
                  </li>
                ))}
              </ul>
            </Card>
          )}

          <FilterChips />
          {filtered.length === 0 ? (
            <Empty emoji="🎁" text="No rewards in this category yet." />
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
              {filtered.map((r) => {
                const affordable = myPoints >= r.cost;
                return (
                  <div key={r.id} className="rounded-3xl bg-white border border-emerald-900/8 p-4 flex flex-col">
                    <div className="text-3xl mb-2">{r.emoji || "🎁"}</div>
                    <h3 className="font-semibold text-emerald-950 text-sm leading-snug">{r.title}</h3>
                    <div className="flex items-center justify-between mt-3 mb-1">
                      <span className="text-sm font-medium text-emerald-800">{r.cost} pts</span>
                      {r.stock != null && <span className="text-[10px] text-emerald-900/50">{r.stock} left</span>}
                    </div>
                    <Button
                      onClick={() => redeem(r)}
                      disabled={!affordable}
                      className={`mt-2 w-full ${affordable ? "bg-emerald-900 text-emerald-50 hover:bg-emerald-800" : "bg-emerald-100 text-emerald-900/40"}`}
                    >
                      {affordable ? "Redeem" : "Need more"}
                    </Button>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {isParent && (
        <div className="space-y-6">
          <Card title="Reward requests" emoji="🔔">
            {pendingApprovals.length === 0 ? (
              <Empty emoji="✅" text="No pending requests right now." />
            ) : (
              <ul className="divide-y divide-emerald-900/8">
                {pendingApprovals.map((red) => (
                  <li key={red.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-xl">{red.reward_emoji || "🎁"}</span>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-emerald-950 truncate">{red.reward_title}</p>
                        <p className="text-xs text-emerald-900/50">{red.member_name} · {red.points_spent} pts</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Button size="sm" onClick={() => fulfill(red)} className="bg-emerald-900 text-emerald-50 hover:bg-emerald-800">Approve</Button>
                      <Button size="sm" variant="ghost" onClick={() => refund(red)} className="text-rose-600">Decline</Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card title="Reward catalog" emoji="🗂️">
            <p className="text-xs text-emerald-900/50 mb-4">Toggle rewards on or off for your family, or edit the cost.</p>
            <div className="flex items-center gap-2 mb-4">
              <span className="text-xs font-medium text-emerald-900/60">Redeem for:</span>
              <select
                value={redeemMember?.id || ""}
                onChange={(e) => setRedeemFor(e.target.value)}
                className="text-sm rounded-lg border border-emerald-900/12 bg-white px-2.5 py-1.5 text-emerald-900 focus:outline-none focus:ring-1 focus:ring-emerald-700"
              >
                {members.filter((m) => m.role === "kid").map((m) => (
                  <option key={m.id} value={m.id}>{m.emoji} {m.name} ({m.points || 0} pts)</option>
                ))}
              </select>
            </div>
            <FilterChips />
            {parentFiltered.length === 0 ? (
              <Empty emoji="🎁" text="No rewards in this category." />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {parentFiltered.map((r) => (
                  <div key={r.id} className={`rounded-2xl border p-4 ${r.active ? "bg-emerald-50/40 border-emerald-900/8" : "bg-slate-50 border-slate-200 opacity-70"}`}>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-2xl">{r.emoji || "🎁"}</span>
                        <div className="min-w-0">
                          <h3 className="font-semibold text-emerald-950 leading-tight text-sm truncate">{r.title}</h3>
                          <span className="text-xs text-emerald-800">{r.cost} pts · {CAT_MAP[r.category]?.label || r.category}</span>
                        </div>
                      </div>
                      <button
                        onClick={() => toggleActive(r)}
                        className={`shrink-0 relative h-5 w-9 rounded-full transition-colors ${r.active ? "bg-emerald-600" : "bg-slate-300"}`}
                        aria-label={r.active ? "Active" : "Inactive"}
                      >
                        <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all ${r.active ? "left-4" : "left-0.5"}`} />
                      </button>
                    </div>
                    {r.description && <p className="text-xs text-emerald-900/60 mt-2">{r.description}</p>}
                    <p className="text-[11px] text-emerald-900/45 mt-2">{r.stock == null ? "Unlimited" : `${r.stock} in stock`}</p>
                    <div className="flex gap-2 mt-2">
                      <Button
                        size="sm"
                        disabled={!redeemMember || !r.active || (redeemMember.points || 0) < r.cost}
                        onClick={() => redeem(r, redeemMember)}
                        className={`${redeemMember && r.active && (redeemMember.points || 0) >= r.cost ? "bg-emerald-900 text-emerald-50 hover:bg-emerald-800" : "bg-emerald-100 text-emerald-900/40"}`}
                      >
                        Redeem
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => { setEditing(r); setDialogOpen(true); }}>Edit</Button>
                      <Button variant="ghost" size="sm" onClick={() => deleteReward(r)} className="text-rose-600 hover:text-rose-700">Delete</Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}

      <RewardFormDialog open={dialogOpen} onClose={() => setDialogOpen(false)} onSave={saveReward} reward={editing} />
    </div>
  );
}