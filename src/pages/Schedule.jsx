import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { format, parseISO } from "date-fns";
import PageHeader from "@/components/homebase/PageHeader";
import Card from "@/components/homebase/Card";
import Empty from "@/components/homebase/Empty";
import Loading from "@/components/homebase/Loading";

export default function Schedule() {
  const [loading, setLoading] = useState(true);
  const [events, setEvents] = useState([]);
  const [members, setMembers] = useState([]);

  useEffect(() => {
    (async () => {
      const [ev, mem] = await Promise.all([
        base44.entities.FamilyEvent.list("date"),
        base44.entities.FamilyMember.list(),
      ]);
      setEvents(ev);
      setMembers(mem);
      setLoading(false);
    })();
  }, []);

  if (loading) return <Loading text="Loading the calendar..." />;

  const grouped = events.reduce((acc, e) => {
    (acc[e.date] = acc[e.date] || []).push(e);
    return acc;
  }, {});
  const nameOf = (id) => members.find((m) => m.id === id)?.name;

  return (
    <div>
      <PageHeader emoji="📅" title="Schedule" subtitle="School, sports, appointments and family time." />
      {Object.keys(grouped).length === 0 ? (
        <Card title="Upcoming" emoji="🗓️">
          <Empty emoji="🌤️" text="No events yet." />
        </Card>
      ) : (
        <div className="space-y-5">
          {Object.entries(grouped).map(([date, items]) => (
            <Card key={date} title={format(parseISO(date), "EEEE, MMMM d")} emoji="🗓️">
              <ul className="space-y-3">
                {items.map((e) => (
                  <li key={e.id} className="flex items-start gap-4">
                    <span className="w-14 shrink-0 text-xs font-medium text-emerald-800 pt-0.5">{e.start_time || "All day"}</span>
                    <div>
                      <p className="text-sm font-medium text-emerald-950">{e.title}</p>
                      <p className="text-xs text-emerald-900/45">{[nameOf(e.member), e.location, e.kind].filter(Boolean).join(" · ")}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}