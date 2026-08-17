import React from "react";

export default function Empty({ emoji = "🎉", text = "You're all caught up!" }) {
  return (
    <div className="py-6 text-center">
      <div className="text-2xl mb-1.5">{emoji}</div>
      <p className="text-sm text-emerald-900/50">{text}</p>
    </div>
  );
}