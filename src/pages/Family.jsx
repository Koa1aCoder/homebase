import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import PageHeader from "@/components/homebase/PageHeader";
import Card from "@/components/homebase/Card";
import Empty from "@/components/homebase/Empty";
import Loading from "@/components/homebase/Loading";
import MemberFormDialog from "@/components/family/MemberFormDialog";
import LinkRequestsCard from "@/components/family/LinkRequestsCard";
import FamilyGoalCard from "@/components/family/FamilyGoalCard";
import PinGate from "@/components/chores/PinGate";
import useCurrentUser from "@/hooks/useCurrentUser";
import { Button } from "@/components/ui/button";
import { Plus, Pencil, Trash2 } from "lucide-react";

export default function Family() {
  const { isParent, user, member, familyKey, familyMembers, loading: userLoading } = useCurrentUser();
  const [loading, setLoading] = useState(true);
  const [members, setMembers] = useState([]);
  const [users, setUsers] = useState([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [pinOpen, setPinOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState(null);

  const load = async () => {
    const mem = await base44.entities.FamilyMember.list();
    setMembers(mem);
    if (isParent) {
      try { setUsers(await base44.entities.User.list()); } catch { setUsers([]); }
    }
    setLoading(false);
  };

  useEffect(() => { if (!userLoading) load(); }, [userLoading]);

  const saveMember = async (data) => {
    if (editing) {
      await base44.entities.FamilyMember.update(editing.id, data);
    } else {
      await base44.entities.FamilyMember.create(data);
    }
    setEditing(null);
    load();
  };

  const removeMember = async (m) => {
    setMembers((p) => p.filter((x) => x.id !== m.id));
    await base44.entities.FamilyMember.delete(m.id);
  };

  if (userLoading || loading) return <Loading text="Loading your family..." />;

  const ranked = [...members].sort((a, b) => (b.points || 0) - (a.points || 0));
  const distinctFamilies = new Set(members.map((m) => m.created_by_id).filter(Boolean));
  const onlyFamily = distinctFamilies.size === 1;
  const isOwnFamily = (m) => m.created_by_id === familyKey || (!member && onlyFamily);
  const familyLabel = (m) => {
    if (isOwnFamily(m)) return "Your family";
    const parent = members.find((x) => x.created_by_id === m.created_by_id && x.role === "parent");
    return parent ? `${parent.name}'s family` : "Another family";
  };

  return (
    <div>
      <PageHeader emoji="🏆" title="Family" subtitle="Everyone at home, and how the family is doing together.">
        {isParent && (
          <Button onClick={() => { setPendingAction(() => () => { setEditing(null); setDialogOpen(true); }); setPinOpen(true); }} className="bg-emerald-900 text-emerald-50 hover:bg-emerald-800 rounded-full">
            <Plus className="w-4 h-4 mr-1" /> Add member
          </Button>
        )}
      </PageHeader>
      <div className="grid gap-5">
        {isParent && (
          <LinkRequestsCard
            user={user}
            linkedUserIds={new Set((familyMembers || []).map((m) => m.user_id).filter(Boolean))}
            onLinked={load}
          />
        )}
        {!isParent && !member && user?.parent_email && (
          <Card title="Parent link pending" emoji="🔗">
            <p className="text-sm text-emerald-900/60">
              Waiting for <span className="font-medium text-emerald-950">{user.parent_email}</span> to approve your
              link. Once approved, your family's chores and stars appear here.
            </p>
          </Card>
        )}
        <FamilyGoalCard />
        <Card title="Leaderboard" emoji="⭐" to="/leaderboard" action="Star board">
          {ranked.length === 0 ? (
            <Empty emoji="👨‍👩‍👧" text="No family members yet." />
          ) : (
            <ul className="space-y-2.5">
              {ranked.map((m, i) => (
                <li key={m.id} className={`flex items-center gap-4 rounded-2xl px-4 py-3.5 ${isOwnFamily(m) ? "bg-emerald-50 ring-1 ring-emerald-900/15" : "bg-[#F7F5EF]"}`}>
                  <span className="w-5 text-sm text-emerald-900/40">{i + 1}</span>
                  <span className="text-xl">{m.emoji || "🙂"}</span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-emerald-950">{m.name}</p>
                    <p className="text-xs text-emerald-900/45">
                      {familyLabel(m)} · <span className="capitalize">{m.role}</span>{m.streak_days ? ` · 🔥 ${m.streak_days}-day streak` : ""}
                    </p>
                  </div>
                  <span className="text-sm font-semibold text-emerald-900">{m.points || 0} ⭐</span>
                  {isParent && isOwnFamily(m) && (
                    <div className="flex gap-1">
                      <button onClick={() => { setPendingAction(() => () => { setEditing(m); setDialogOpen(true); }); setPinOpen(true); }} className="p-1.5 rounded-lg text-emerald-900/50 hover:bg-emerald-900/10 hover:text-emerald-900">
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => { setPendingAction(() => () => removeMember(m)); setPinOpen(true); }} className="p-1.5 rounded-lg text-rose-500/70 hover:bg-rose-50 hover:text-rose-600">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
      {isParent && (
        <MemberFormDialog
          open={dialogOpen}
          onClose={() => { setDialogOpen(false); setEditing(null); }}
          onSave={saveMember}
          member={editing}
          users={users}
        />
      )}
      {isParent && (
        <PinGate open={pinOpen} onOpenChange={setPinOpen} onSuccess={() => pendingAction && pendingAction()} />
      )}
    </div>
  );
}