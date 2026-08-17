import React from "react";

export default function PageHeader({ emoji, title, subtitle, children }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl tracking-tight text-emerald-950">
          {emoji && <span className="mr-2">{emoji}</span>}
          {title}
        </h1>
        {subtitle && <p className="mt-1.5 text-sm text-emerald-900/50">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}