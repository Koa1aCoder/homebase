import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { format, parseISO } from "date-fns";
import PageHeader from "@/components/homebase/PageHeader";
import Card from "@/components/homebase/Card";
import Empty from "@/components/homebase/Empty";
import Loading from "@/components/homebase/Loading";
import EventFormDialog from "@/components/schedule/EventFormDialog";
import { Button } from "@/components/ui/button";

export default function Schedule() {
  const [loading, setLoading] = useState(true);
  const [events, setEvents] = useState([]);
  const [members, setMembers] = useState([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const load = async () => {
    const [ev, mem] = await Promise.all([
      base44.entities.FamilyEvent.list("date"),
      base44.entities.FamilyMember.list(),
    ]);
    setEvents(ev);
    setMembers(mem);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const saveEvent = async (data) => {
    if (editing) await base44.entities.FamilyEvent.update(editing.id, data);
    else await base44.entities.FamilyEvent.create(data);
    await load();
  };

  const deleteEvent = async (event) => {
    await base44.entities.FamilyEvent.delete(event.id);
    await load();
  };

  if (loading) return <Loading text="Loading the calendar..." />;

  const today = format(new Date(), "yyyy-MM-dd");
  const grouped = events
    .filter((e) => e.date >= today)
    .reduce((acc, e) => {
      (acc[e.date] = acc[e.date] || []).push(e);
      return acc;
    }, {});
  const nameOf = (id) => members.find((m) => m.id === id)?.name;

  return (
    <div>
      <PageHeader emoji="📅" title="Schedule" subtitle="School, sports, appointments and family time.">
        <Button onClick={() => { setEditing(null); setDialogOpen(true); }} className="bg-emerald-900 text-emerald-50 hover:bg-emerald-800">
          + Add event
        </Button>
      </PageHeader>
      {Object.keys(grouped).length === 0 ? (
        <Card title="Upcoming" emoji="🗓️">
          <Empty emoji="🌤️" text="No events yet — tap “Add event” to fill the calendar." />
        </Card>
      ) : (
        <div className="space-y-5">
          {Object.entries(grouped).map(([date, items]) => (
            <Card key={date} title={format(parseISO(date), "EEEE, MMMM d")} emoji="🗓️">
              <ul className="space-y-3">
                {items.map((e) => (
                  <li key={e.id} className="flex items-start gap-4 group">
                    <span className="w-14 shrink-0 text-xs font-medium text-emerald-800 pt-0.5">{e.start_time || "All day"}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-emerald-950">{e.title}</p>
                      <p className="text-xs text-emerald-900/45">{[nameOf(e.member), e.location, e.kind].filter(Boolean).join(" · ")}</p>
                    </div>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button variant="ghost" size="sm" onClick={() => { setEditing(e); setDialogOpen(true); }} className="text-emerald-700">Edit</Button>
                      <Button variant="ghost" size="sm" onClick={() => deleteEvent(e)} className="text-rose-600 hover:text-rose-700">Delete</Button>
                    </div>
                  </li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
      )}
      <EventFormDialog open={dialogOpen} onClose={() => setDialogOpen(false)} onSave={saveEvent} event={editing} members={members} />
    </div>
  );
}