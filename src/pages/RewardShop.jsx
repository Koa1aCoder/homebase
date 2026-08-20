import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import useCurrentUser from "@/hooks/useCurrentUser";
import PageHeader from "@/components/homebase/PageHeader";
import Loading from "@/components/homebase/Loading";
import Empty from "@/components/homebase/Empty";
import Card from "@/components/homebase/Card";
import RewardFormDialog from "@/components/rewards/RewardFormDialog";
import { Button } from "@/components/ui/button";

export default function RewardShop() {
  const { user, isParent, isKid, loading } = useCurrentUser();
  const [rewards, setRewards] = useState([]);
  const [redemptions, setRedemptions] = useState([]);
  const [members, setMembers] = useState([]);
  const [busy, setBusy] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const load = async () => {
    const [r, red, mems] = await Promise.all([
      base44.entities.Reward.list(),
      base44.entities.Redemption.list("-created_date", 50),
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

  const redeem = async (reward) => {
    if (!currentMember || myPoints < reward.cost) return;
    setBusy(true);
    try {
      await base44.entities.Redemption.create({
        reward_id: reward.id,
        reward_title: reward.title,
        reward_emoji: reward.emoji || "🎁",
        member_id: currentMember.id,
        member_name: currentMember.name,
        points_spent: reward.cost,
        status: "pending",
      });
      await base44.entities.FamilyMember.update(currentMember.id, { points: myPoints - reward.cost });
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

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      <PageHeader emoji="🎁" title="Reward Shop">
        {isParent && (
          <Button onClick={() => { setEditing(null); setDialogOpen(true); }} className="bg-emerald-900 text-emerald-50 hover:bg-emerald-800">
            + Add reward
          </Button>
        )}
      </PageHeader>

      {isKid && (
        <div className="rounded-3xl bg-gradient-to-br from-emerald-900 to-emerald-700 text-emerald-50 p-5 sm:p-6 mb-6 flex items-center justify-between">
          <div>
            <p className="text-sm text-emerald-100/80">Your points balance</p>
            <p className="text-3xl font-semibold font-heading mt-0.5">{myPoints} pts</p>
          </div>
          <span className="text-4xl">{currentMember?.emoji || "🙂"}</span>
        </div>
      )}

      {isKid && (
        <section>
          {activeRewards.length === 0 ? (
            <Empty emoji="🎁" text="No rewards in the shop yet — check back soon!" />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {activeRewards.map((r) => {
                const affordable = myPoints >= r.cost;
                return (
                  <div key={r.id} className="rounded-3xl bg-white border border-emerald-900/8 p-5 flex flex-col">
                    <div className="text-3xl mb-2">{r.emoji || "🎁"}</div>
                    <h3 className="font-semibold text-emerald-950">{r.title}</h3>
                    {r.description && <p className="text-sm text-emerald-900/60 mt-1 flex-1">{r.description}</p>}
                    <div className="flex items-center justify-between mt-4">
                      <span className="text-sm font-medium text-emerald-800">{r.cost} pts</span>
                      {r.stock != null && <span className="text-xs text-emerald-900/50">{r.stock} left</span>}
                    </div>
                    <Button
                      onClick={() => redeem(r)}
                      disabled={!affordable}
                      className={`mt-3 w-full ${affordable ? "bg-emerald-900 text-emerald-50 hover:bg-emerald-800" : "bg-emerald-100 text-emerald-900/40"}`}
                    >
                      {affordable ? "Redeem" : "Not enough points"}
                    </Button>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {isParent && (
        <div className="space-y-6">
          <Card title="Rewards" emoji="🎁">
            {rewards.length === 0 ? (
              <Empty emoji="🎁" text="No rewards yet — add one for the kids to earn!" />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {rewards.map((r) => (
                  <div key={r.id} className="rounded-2xl bg-emerald-50/50 border border-emerald-900/8 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">{r.emoji || "🎁"}</span>
                        <div>
                          <h3 className="font-semibold text-emerald-950 leading-tight">{r.title}</h3>
                          <span className="text-xs text-emerald-800">{r.cost} pts</span>
                        </div>
                      </div>
                      {!r.active && <span className="text-[10px] uppercase tracking-wide text-emerald-900/40">Inactive</span>}
                    </div>
                    {r.description && <p className="text-sm text-emerald-900/60 mt-2">{r.description}</p>}
                    <p className="text-xs text-emerald-900/50 mt-2">{r.stock == null ? "Unlimited" : `${r.stock} in stock`}</p>
                    <div className="flex gap-2 mt-3">
                      <Button variant="outline" size="sm" onClick={() => { setEditing(r); setDialogOpen(true); }}>Edit</Button>
                      <Button variant="ghost" size="sm" onClick={() => deleteReward(r)} className="text-rose-600 hover:text-rose-700">Delete</Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card title="Redemptions" emoji="🧾">
            {redemptions.length === 0 ? (
              <Empty emoji="🧾" text="No redemptions yet." />
            ) : (
              <ul className="divide-y divide-emerald-900/8">
                {redemptions.map((red) => (
                  <li key={red.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-xl">{red.reward_emoji || "🎁"}</span>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-emerald-950 truncate">{red.reward_title}</p>
                        <p className="text-xs text-emerald-900/50">{red.member_name} · {red.points_spent} pts</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {red.status === "pending" && (
                        <>
                          <Button size="sm" onClick={() => fulfill(red)} className="bg-emerald-900 text-emerald-50 hover:bg-emerald-800">Fulfill</Button>
                          <Button size="sm" variant="ghost" onClick={() => refund(red)} className="text-rose-600">Refund</Button>
                        </>
                      )}
                      {red.status === "fulfilled" && <span className="text-xs font-medium text-emerald-700">✓ Fulfilled</span>}
                      {red.status === "cancelled" && <span className="text-xs font-medium text-emerald-900/40">Refunded</span>}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      )}

      <RewardFormDialog open={dialogOpen} onClose={() => setDialogOpen(false)} onSave={saveReward} reward={editing} />
    </div>
  );
}