import React from "react";
import { Link } from "react-router-dom";

export default function Card({ title, emoji, action, to, children, className = "" }) {
  return (
    <section className={`rounded-3xl bg-white border border-emerald-900/8 shadow-[0_1px_2px_rgba(6,46,33,0.04),0_12px_32px_-24px_rgba(6,46,33,0.25)] p-5 sm:p-6 ${className}`}>
      <header className="flex items-center justify-between gap-3 mb-4">
        <h2 className="flex items-center gap-2 text-[15px] font-semibold tracking-tight text-emerald-950">
          {emoji && <span className="text-base">{emoji}</span>}
          {title}
        </h2>
        {to && (
          <Link to={to} className="text-xs font-medium text-emerald-700/80 hover:text-emerald-900 transition-colors">
            {action || "View all"}
          </Link>
        )}
      </header>
      {children}
    </section>
  );
}