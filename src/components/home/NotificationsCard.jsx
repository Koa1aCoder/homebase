import React from "react";
import Card from "@/components/homebase/Card";
import Empty from "@/components/homebase/Empty";

export default function NotificationsCard({ notifications }) {
  return (
    <Card title="Notifications" emoji="🔔" to="/notifications">
      {notifications.length === 0 ? (
        <Empty text="You're all caught up!" />
      ) : (
        <ul className="space-y-3">
          {notifications.map((n) => (
            <li key={n.id} className="flex gap-3">
              <span className="text-base leading-none pt-0.5">{n.icon || "🔔"}</span>
              <div>
                <p className="text-sm font-medium text-emerald-950">{n.title}</p>
                {n.body && <p className="text-xs text-emerald-900/50">{n.body}</p>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}