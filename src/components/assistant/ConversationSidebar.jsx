import React from "react";
import { MessageSquare, Plus } from "lucide-react";

export default function ConversationSidebar({
  conversations,
  activeId,
  onSelect,
  onNew,
}) {
  return (
    <div className="flex flex-col h-full">
      <button
        onClick={onNew}
        className="flex items-center justify-center gap-2 w-full rounded-full bg-emerald-900 text-emerald-50 text-sm font-medium py-2.5 hover:bg-emerald-800 transition-colors"
      >
        <Plus className="h-4 w-4" />
        New chat
      </button>
      <div className="mt-4 space-y-1 overflow-y-auto">
        {conversations.length === 0 && (
          <p className="text-xs text-emerald-900/40 px-2">No conversations yet.</p>
        )}
        {conversations.map((c) => {
          const title =
            c.metadata?.name ||
            c.messages?.[0]?.content?.slice(0, 40) ||
            "New conversation";
          return (
            <button
              key={c.id}
              onClick={() => onSelect(c.id)}
              className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm text-left transition-colors ${
                activeId === c.id
                  ? "bg-emerald-50 text-emerald-950 font-medium"
                  : "text-emerald-900/70 hover:bg-emerald-50/60"
              }`}
            >
              <MessageSquare className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{title}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}