import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { addMonths, format, subMonths } from "date-fns";
import PageHeader from "@/components/homebase/PageHeader";
import Loading from "@/components/homebase/Loading";
import MonthCalendar from "@/components/schedule/MonthCalendar";
import DayAgenda from "@/components/schedule/DayAgenda";
import EventFormDialog from "@/components/schedule/EventFormDialog";
import useCurrentUser from "@/hooks/useCurrentUser";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";

export default function Schedule() {
  const { familyMembers, familyMemberIds, familyKey, loading: userLoading } = useCurrentUser();
  const [loading, setLoading] = useState(true);
  const [events, setEvents] = useState([]);
  const [members, setMembers] = useState([]);
  const [monthDate, setMonthDate] = useState(new Date());
  const [selected, setSelected] = useState(new Date());
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const load = async () => {
    const ev = await base44.entities.FamilyEvent.list("date");
    setEvents(ev.filter((e) => familyMemberIds.has(e.member) || (!e.member && e.created_by_id === familyKey)));
    setMembers(familyMembers);
    setLoading(false);
  };

  useEffect(() => { if (!userLoading) load(); }, [userLoading]);

  const saveEvent = async (data) => {
    if (editing) await base44.entities.FamilyEvent.update(editing.id, data);
    else await base44.entities.FamilyEvent.create(data);
    await load();
  };

  const deleteEvent = async (event) => {
    await base44.entities.FamilyEvent.delete(event.id);
    await load();
  };

  if (userLoading || loading) return <Loading text="Loading the calendar..." />;

  return (
    <div>
      <PageHeader emoji="📅" title="Schedule" subtitle="School, sports, appointments and family time.">
        <Button onClick={() => { setEditing(null); setDialogOpen(true); }} className="bg-emerald-900 text-emerald-50 hover:bg-emerald-800 rounded-full">
          <Plus className="w-4 h-4 mr-1" /> Add event
        </Button>
      </PageHeader>
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-3xl border border-emerald-900/10 bg-white p-5">
          <div className="flex items-center justify-between mb-4">
            <button onClick={() => setMonthDate(subMonths(monthDate, 1))} className="p-2 rounded-full hover:bg-emerald-900/5" aria-label="Previous month">
              <ChevronLeft className="w-4 h-4 text-emerald-900" />
            </button>
            <button
              onClick={() => { setMonthDate(new Date()); setSelected(new Date()); }}
              className="font-display text-xl text-emerald-950 capitalize"
            >
              {format(monthDate, "MMMM yyyy")}
            </button>
            <button onClick={() => setMonthDate(addMonths(monthDate, 1))} className="p-2 rounded-full hover:bg-emerald-900/5" aria-label="Next month">
              <ChevronRight className="w-4 h-4 text-emerald-900" />
            </button>
          </div>
          <MonthCalendar monthDate={monthDate} selected={selected} events={events} onSelect={setSelected} />
        </div>
        <div className="rounded-3xl border border-emerald-900/10 bg-white p-5">
          <DayAgenda
            day={selected}
            events={events}
            members={members}
            onEdit={(e) => { setEditing(e); setDialogOpen(true); }}
            onDelete={deleteEvent}
          />
        </div>
      </div>
      <EventFormDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onSave={saveEvent}
        event={editing}
        members={members}
      />
    </div>
  );
}