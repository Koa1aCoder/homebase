import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import PageHeader from "@/components/homebase/PageHeader";
import Card from "@/components/homebase/Card";
import Loading from "@/components/homebase/Loading";
import { Button } from "@/components/ui/button";

export default function Settings() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    (async () => setUser(await base44.auth.me()))();
  }, []);

  if (!user) return <Loading text="Loading settings..." />;

  return (
    <div>
      <PageHeader emoji="⚙️" title="Settings" subtitle="Your HomeBase account." />
      <div className="grid gap-5 md:grid-cols-2">
        <Card title="Account" emoji="👤">
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-emerald-900/50">Name</dt>
              <dd className="font-medium text-emerald-950">{user.full_name || "—"}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-emerald-900/50">Email</dt>
              <dd className="font-medium text-emerald-950 truncate">{user.email}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-emerald-900/50">Mode</dt>
              <dd className="font-medium text-emerald-950 capitalize">
                {user.role === "admin" ? "Parent" : "Kid"}
              </dd>
            </div>
          </dl>
          <Button
            variant="outline"
            className="mt-5 rounded-full border-emerald-900/15 text-emerald-900"
            onClick={() => base44.auth.logout()}
          >
            Sign out
          </Button>
        </Card>
        <Card title="Coming next" emoji="🧭">
          <ul className="space-y-2 text-sm text-emerald-900/60">
            <li>👨‍👩‍👧 Family profiles &amp; avatars</li>
            <li>🔄 Parent / kid modes</li>
            <li>🎁 Rewards &amp; achievements</li>
          </ul>
        </Card>
      </div>
    </div>
  );
}