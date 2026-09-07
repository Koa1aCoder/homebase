import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import PageHeader from "@/components/homebase/PageHeader";
import Card from "@/components/homebase/Card";
import Empty from "@/components/homebase/Empty";
import Loading from "@/components/homebase/Loading";
import useCurrentUser from "@/hooks/useCurrentUser";
import ChoreFormDialog from "@/components/chores/ChoreFormDialog";
import TemplateManagerDialog from "@/components/chores/TemplateManagerDialog";
import PinGate from "@/components/chores/PinGate";
import { Button } from "@/components/ui/button";
import { Plus, Check, Pencil, Trash2, LayoutTemplate } from "lucide-react";

const columns = [
  { key: "todo", label: "To do", emoji: "🧹" },
  { key: "awaiting_approval", label: "Waiting for approval", emoji: "⏳" },
  { key: "done", label: "Done", emoji: "🎉" },
];

export default function Chores() {
  const { isParent, member, familyMembers, familyMemberIds, familyKey, loading: userLoading } = useCurrentUser();
  const [loading, setLoading] = useState(true);
  const [chores, setChores] = useState([]);
  const [members, setMembers] = useState([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [pinOpen, setPinOpen] = useState(false);
  const [pending, setPending] = useState(null);
  const [templatesOpen, setTemplatesOpen] = useState(false);

  const load = async () => {
    const ch = await base44.entities.Chore.list("-created_date");
    setChores(ch.filter((c) => familyMemberIds.has(c.assigned_to) || c.created_by_id === familyKey));
    setMembers(familyMembers);
    setLoading(false);
  };

  useEffect(() => { if (!userLoading) load(); }, [userLoading]);

  const nameOf = (id) => members.find((m) => m.id === id)?.name || "Unassigned";
  const visible = isParent ? chores : chores.filter((c) => c.assigned_to === member?.id);

  const approve = async (chore) => {
    const today = new Date().toISOString().slice(0, 10);
    setChores((p) => p.map((c) => (c.id === chore.id ? { ...c, status: "done", completed_date: today } : c)));
    await base44.entities.Chore.update(chore.id, { status: "done", completed_date: today });
    const m = members.find((mm) => mm.id === chore.assigned_to);
    if (m) await base44.entities.FamilyMember.update(m.id, { points: (m.points || 0) + (chore.points || 0) });
    load();
  };

  const complete = async (chore) => {
    setChores((p) => p.map((c) => (c.id === chore.id ? { ...c, status: "awaiting_approval" } : c)));
    await base44.entities.Chore.update(chore.id, { status: "awaiting_approval" });
  };

  const remove = async (chore) => {
    setChores((p) => p.filter((c) => c.id !== chore.id));
    await base44.entities.Chore.delete(chore.id);
  };

  const saveChore = async (data) => {
    if (editing) await base44.entities.Chore.update(editing.id, data);
    else await base44.entities.Chore.create({ ...data, status: "todo" });
    setEditing(null);
    load();
  };

  if (userLoading || loading) return <Loading text="Loading chores..." />;

  if (!isParent && !member) {
    return (
      <div>
        <PageHeader emoji="✅" title="My chores" />
        <Card title="Your chores" emoji="🧹">
          <Empty emoji="🔗" text="Ask a parent to link your profile, then your chores will appear here." />
        </Card>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        emoji="✅"
        title={isParent ? "Chores" : "My chores"}
        subtitle={isParent ? "Manage and approve the family's chores." : "Complete chores to earn points."}
      >
        {isParent && (
          <div className="flex gap-2">
            <Button onClick={() => setTemplatesOpen(true)} variant="outline" className="rounded-full">
              <LayoutTemplate className="w-4 h-4 mr-1" /> Routines
            </Button>
            <Button onClick={() => { setEditing(null); setDialogOpen(true); }} className="bg-emerald-900 text-emerald-50 hover:bg-emerald-800 rounded-full">
              <Plus className="w-4 h-4 mr-1" /> Add chore
            </Button>
          </div>
        )}
      </PageHeader>
      <div className="grid gap-5 md:grid-cols-3">
        {columns.map((col) => {
          const items = visible.filter((c) => (c.status || "todo") === col.key);
          return (
            <Card key={col.key} title={col.label} emoji={col.emoji}>
              {items.length === 0 ? (
                <Empty emoji="—" text="Nothing here." />
              ) : (
                <ul className="space-y-2.5">
                  {items.map((c) => (
                    <li key={c.id} className="rounded-2xl bg-[#F7F5EF] px-3.5 py-3">
                      <div className="flex items-start gap-2">
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-emerald-950">{c.title}</p>
                          <p className="text-xs text-emerald-900/45 mt-0.5">
                            {nameOf(c.assigned_to)} · {c.category} · +{c.points} ⭐
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-1.5 mt-2.5">
                        {col.key === "todo" && !isParent && c.assigned_to === member?.id && (
                          <Button size="sm" onClick={() => complete(c)} className="h-7 rounded-full bg-emerald-900 text-emerald-50 hover:bg-emerald-800 text-xs">
                            <Check className="w-3 h-3 mr-1" /> Done
                          </Button>
                        )}
                        {col.key === "awaiting_approval" && isParent && (
                          <Button size="sm" onClick={() => { setPending(c); setPinOpen(true); }} className="h-7 rounded-full bg-emerald-700 text-white hover:bg-emerald-600 text-xs">
                            <Check className="w-3 h-3 mr-1" /> Approve
                          </Button>
                        )}
                        {isParent && (
                          <>
                            <Button size="sm" variant="outline" onClick={() => { setEditing(c); setDialogOpen(true); }} className="h-7 rounded-full text-xs">
                              <Pencil className="w-3 h-3" />
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => remove(c)} className="h-7 rounded-full text-xs text-rose-600">
                              <Trash2 className="w-3 h-3" />
                            </Button>
                          </>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          );
        })}
      </div>
      <ChoreFormDialog
        open={dialogOpen}
        onClose={() => { setDialogOpen(false); setEditing(null); }}
        onSave={saveChore}
        chore={editing}
        members={members}
      />
      <PinGate open={pinOpen} onOpenChange={setPinOpen} onSuccess={() => pending && approve(pending)} />
      <TemplateManagerDialog
        open={templatesOpen}
        onClose={() => setTemplatesOpen(false)}
        members={members}
        onApplied={load}
      />
    </div>
  );
}