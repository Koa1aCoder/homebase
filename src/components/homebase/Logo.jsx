import React from "react";
import { Home } from "lucide-react";

export default function Logo({ compact = false }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="w-9 h-9 rounded-xl bg-emerald-900 text-emerald-50 flex items-center justify-center shadow-sm">
        <Home className="w-[18px] h-[18px]" />
      </div>
      {!compact && (
        <span className="font-display text-[19px] tracking-tight text-emerald-950">
          Home<span className="font-semibold">Base</span>
        </span>
      )}
    </div>
  );
}