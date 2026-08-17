import React from "react";
import Logo from "./Logo";

export default function Loading({ text = "Loading your HomeBase..." }) {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
      <div className="animate-pulse">
        <Logo />
      </div>
      <p className="text-sm text-emerald-900/45">{text}</p>
    </div>
  );
}