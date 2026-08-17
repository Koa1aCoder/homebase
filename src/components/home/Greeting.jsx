import React from "react";
import { format } from "date-fns";

export default function Greeting({ name }) {
  const hour = new Date().getHours();
  const part = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  return (
    <div className="mb-8">
      <p className="text-xs uppercase tracking-[0.18em] text-emerald-900/40">
        {format(new Date(), "EEEE, MMMM d")}
      </p>
      <h1 className="mt-2 font-display text-3xl sm:text-[42px] leading-tight tracking-tight text-emerald-950">
        👋 {part}{name ? `, ${name}` : ""}
      </h1>
      <p className="mt-2 text-sm text-emerald-900/50">Here's what's happening at home today.</p>
    </div>
  );
}