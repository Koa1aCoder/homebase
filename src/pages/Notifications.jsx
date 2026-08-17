import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import PageHeader from "@/components/homebase/PageHeader";
import Card from "@/components/homebase/Card";
import Empty from "@/components/homebase/Empty";
import Loading from "@/components/homebase/Loading";

export default function Notifications() {
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState([]);

  useEffect(() => {
    (async () => {
      setItems(await base44.entities.Notification.list("-created_date"));
      setLoading(false);
    })();
  }, []);

  if (loading) return <Loading text="Loading notifications..." />;

  return (
    <div>
      <PageHeader emoji="🔔" title="Notifications" subtitle="Everything that needs your attention." />
      <Card title="Recent" emoji="📥">
        {items.length === 0 ? (
          <Empty text="You're all caught up! Nothing needs your attention right now." />
        ) : (
          <ul className="divide-y divide-emerald-900/8">
            {items.map((n) => (
              <li key={n.id} className="flex gap-3.5 py-3.5 first:pt-0 last:pb-0">
                <span className="text-lg leading-none pt-0.5">{n.icon || "🔔"}</span>
                <div>
                  <p className="text-sm font-medium text-emerald-950">{n.title}</p>
                  {n.body && <p className="text-xs text-emerald-900/50 mt-0.5">{n.body}</p>}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}