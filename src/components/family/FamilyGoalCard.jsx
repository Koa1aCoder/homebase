import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import Loading from "@/components/homebase/Loading";
import useCurrentUser from "@/hooks/useCurrentUser";

export default function FamilyGoalCard() {
  const { isParent, familyKey, loading: userLoading } = useCurrentUser();
  const [goals, setGoals] = useState([]);
  const [rewards, setRewards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rewardId, setRewardId] = useState("");
  const [targetPoints, setTargetPoints] = useState(1000);

  const load = async () => {
    const [gl, rl] = await Promise.all([
      base44.entities.FamilyGoal.list("-created_date"),
      base44.entities.Reward.list("-created_date"),
    ]);
    setGoals(gl.filter((g) => g.created_by_id === familyKey));
    setRewards(rl.filter((r) => r.created_by_id === familyKey && r.active !== false));
    setLoading(false);
  };

  useEffect(() => { if (!userLoading) load(); }, [userLoading]);

  const active = goals.find((g) => g.active);
  const pct = active
    ? Math.min(100, Math.round(((active.current_points || 0) / (active.target_points || 1)) * 100))
    : 0;

  const onPickReward = (id) => {
    setRewardId(id);
    const r = rewards.find((x) => x.id === id);
    if (r) setTargetPoints(r.cost || 1000);
  };

  const createGoal = async () => {
    if (!rewardId || !targetPoints) return;
    const reward = rewards.find((r) => r.id === rewardId);
    if (!reward) return;
    if (active) await base44.entities.FamilyGoal.update(active.id, { active: false });
    await base44.entities.FamilyGoal.create({
      title: reward.title,
      reward: `${reward.emoji || "🎁"} ${reward.title}`,
      target_points: Number(targetPoints),
      current_points: 0,
      active: true,
    });
    await base44.entities.FamilyMember.updateMany(
      { created_by_id: familyKey },
      { $set: { points: 0 } }
    );
    setRewardId("");
    await load();
  };

  if (userLoading || loading) return <Loading text="Loading family goal..." />;

  return (
    <>
      <style>{`
        .fg-picker{display:inline-block;width:100%;padding:28px;background:#102d27;border:1px solid #2f6659;border-radius:20px;box-shadow:0 18px 40px rgba(16,45,39,.18);animation:fg-rise .55s cubic-bezier(.22,.8,.25,1) both}
        .fg-heading{display:flex;align-items:center;gap:12px;margin:0 0 22px;font:600 27px/1 Georgia,"Times New Roman",serif;letter-spacing:-.04em;color:#f3f7ef}
        .fg-heading span{display:grid;place-items:center;width:42px;height:42px;border-radius:13px;background:#d9aa55;color:#102d27;font:22px/1 system-ui}
        .fg-title{margin:0;color:#f4f7f2;font:600 25px/1.15 Georgia,"Times New Roman",serif;letter-spacing:-.025em}
        .fg-reward{margin:9px 0 0;color:#b7d0c4;font-size:14px;line-height:1.45}
        .fg-track{height:9px;margin:22px 0 9px;background:#21473d;border-radius:999px;overflow:hidden}
        .fg-fill{width:var(--fg-pct,62%);height:100%;border-radius:inherit;background:linear-gradient(90deg,#d9aa55,#f0ce83);animation:fg-fill 1s ease-out .3s both}
        .fg-points{display:flex;justify-content:space-between;color:#b7d0c4;font-size:12px}
        .fg-points strong{color:#f0ce83;font-weight:600}
        .fg-form{margin-top:25px;padding-top:22px;border-top:1px solid #2b594e}
        .fg-form-title{margin:0 0 15px;color:#f4f7f2;font:600 19px/1.2 Georgia,"Times New Roman",serif}
        .fg-field{display:block;margin-top:13px;color:#b7d0c4;font-size:12px;font-weight:600;letter-spacing:.03em}
        .fg-field select,.fg-field input{display:block;width:100%;height:42px;margin-top:7px;padding:0 12px;border:1px solid #3c7163;border-radius:9px;background:#163a32;color:#f4f7f2;font:14px system-ui;outline:none;transition:border-color .2s,box-shadow .2s,background .2s}
        .fg-field select:focus-visible,.fg-field input:focus-visible{border-color:#d9aa55;box-shadow:0 0 0 3px rgba(217,170,85,.2)}
        .fg-create{width:100%;height:43px;margin-top:18px;border:0;border-radius:10px;background:#d9aa55;color:#102d27;font:700 13px system-ui;cursor:pointer;transition:background .2s,box-shadow .2s,transform .2s}
        .fg-create:hover{background:#efc978;box-shadow:0 8px 18px rgba(217,170,85,.18)}
        .fg-create:active{transform:translateY(1px);box-shadow:none}
        .fg-create:focus-visible{outline:3px solid rgba(240,206,131,.55);outline-offset:3px}
        @keyframes fg-rise{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
        @keyframes fg-fill{from{width:0}to{width:var(--fg-pct,62%)}}
      `}</style>
      <div className="fg-picker">
        <h2 className="fg-heading"><span>🏆</span>Family goal</h2>
        {active ? (
          <>
            <p className="fg-title">{active.title}</p>
            <p className="fg-reward">{active.reward}</p>
            <div className="fg-track">
              <div className="fg-fill" style={{ "--fg-pct": `${pct}%` }} />
            </div>
            <div className="fg-points">
              <span>{(active.current_points || 0).toLocaleString()} / {(active.target_points || 0).toLocaleString()} points</span>
              <strong>{pct}%</strong>
            </div>
          </>
        ) : (
          <p className="fg-reward">No family goal yet — set one below to start earning together.</p>
        )}
        {isParent && (
          <form className="fg-form" onSubmit={(e) => { e.preventDefault(); createGoal(); }}>
            <h3 className="fg-form-title">Set a new family goal</h3>
            <label className="fg-field">Reward
              <select value={rewardId} onChange={(e) => onPickReward(e.target.value)}>
                <option value="">Select a reward…</option>
                {rewards.map((r) => (
                  <option key={r.id} value={r.id}>{r.emoji} {r.title}</option>
                ))}
              </select>
            </label>
            <label className="fg-field">Target points
              <input type="number" min="1" value={targetPoints} onChange={(e) => setTargetPoints(e.target.value)} />
            </label>
            <button type="submit" className="fg-create">Create family goal</button>
          </form>
        )}
      </div>
    </>
  );
}