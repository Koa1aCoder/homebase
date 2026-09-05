import React, { useState } from "react";
import ReactMarkdown from "react-markdown";
import { ChevronDown, ChevronRight, Check, Loader2, X, AlertCircle } from "lucide-react";

const STATUS_META = {
  pending: { icon: Loader2, text: "Pending", spin: true, cls: "text-amber-600" },
  running: { icon: Loader2, text: "Running", spin: true, cls: "text-amber-600" },
  in_progress: { icon: Loader2, text: "Working", spin: true, cls: "text-amber-600" },
  completed: { icon: Check, text: "Done", spin: false, cls: "text-emerald-600" },
  success: { icon: Check, text: "Done", spin: false, cls: "text-emerald-600" },
  failed: { icon: X, text: "Failed", spin: false, cls: "text-rose-600" },
  error: { icon: AlertCircle, text: "Error", spin: false, cls: "text-rose-600" },
};

function FunctionDisplay({ toolCall }) {
  const [expanded, setExpanded] = useState(false);
  const status = toolCall.status || "pending";
  const meta = STATUS_META[status] || STATUS_META.pending;
  const Icon = meta.icon;

  let parsedResults = toolCall.results;
  if (typeof parsedResults === "string") {
    try {
      parsedResults = JSON.parse(parsedResults);
    } catch {
      /* keep raw string */
    }
  }
  const failed =
    status === "failed" ||
    status === "error" ||
    (parsedResults && typeof parsedResults === "object" && parsedResults.success === false);

  let parsedArgs = toolCall.arguments_string;
  if (typeof parsedArgs === "string") {
    try {
      parsedArgs = JSON.parse(parsedArgs);
    } catch {
      /* keep raw */
    }
  }

  const proj = toolCall.display_projection || {};
  const hide = proj.hide_details && proj.details_redacted;
  const label =
    status === "pending" || status === "running" || status === "in_progress"
      ? proj.active_label || meta.text
      : failed
      ? proj.error_label || meta.text
      : proj.label || meta.text;

  return (
    <div className="mt-2 text-xs rounded-xl bg-emerald-50/70 border border-emerald-900/8 px-3 py-2">
      <button
        onClick={() => !hide && setExpanded(!expanded)}
        className="flex items-center gap-2 w-full text-left"
      >
        {!hide && expanded ? (
          <ChevronDown className="h-3.5 w-3.5 text-emerald-900/50" />
        ) : !hide ? (
          <ChevronRight className="h-3.5 w-3.5 text-emerald-900/50" />
        ) : null}
        <span className="font-medium text-emerald-950">
          {toolCall.name || "tool"}
        </span>
        <span className={`flex items-center gap-1 ${failed ? "text-rose-600" : meta.cls}`}>
          <Icon className={`h-3.5 w-3.5 ${meta.spin ? "animate-spin" : ""}`} />
          {label}
        </span>
      </button>
      {!hide && expanded && (
        <div className="mt-2 space-y-2">
          <div>
            <p className="font-medium text-emerald-900/60 mb-0.5">Parameters</p>
            <pre className="whitespace-pre-wrap break-words text-emerald-900/80 bg-white/60 rounded-lg p-2">
              {JSON.stringify(parsedArgs, null, 2)}
            </pre>
          </div>
          {toolCall.results != null && (
            <div>
              <p className="font-medium text-emerald-900/60 mb-0.5">Result</p>
              <pre className="whitespace-pre-wrap break-words text-emerald-900/80 bg-white/60 rounded-lg p-2">
                {JSON.stringify(parsedResults, null, 2)}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function MessageBubble({ message }) {
  const isUser = message.role === "user";
  return (
    <div className={isUser ? "flex justify-end" : "flex justify-start"}>
      <div
        className={`max-w-[85%] sm:max-w-[75%] rounded-2xl px-4 py-2.5 ${
          isUser
            ? "bg-emerald-900 text-emerald-50 rounded-br-md"
            : "bg-white border border-emerald-900/8 text-emerald-950 rounded-bl-md"
        }`}
      >
        {!isUser && (
          <div className="flex items-center gap-1.5 mb-1">
            <span className="text-sm">🏡</span>
            <span className="text-xs font-semibold text-emerald-900/60">Homey</span>
          </div>
        )}
        {message.content &&
          (isUser ? (
            <p className="text-sm whitespace-pre-wrap">{message.content}</p>
          ) : (
            <ReactMarkdown className="text-sm prose prose-sm max-w-none prose-p:my-1 prose-ul:my-1 prose-li:my-0">
              {message.content}
            </ReactMarkdown>
          ))}
        {message.tool_calls?.map((tc, idx) => (
          <FunctionDisplay key={idx} toolCall={tc} />
        ))}
      </div>
    </div>
  );
}