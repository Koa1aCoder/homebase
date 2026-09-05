import React, { useEffect, useRef, useState } from "react";
import { base44 } from "@/api/base44Client";
import PageHeader from "@/components/homebase/PageHeader";
import Loading from "@/components/homebase/Loading";
import MessageBubble from "@/components/assistant/MessageBubble";
import ConversationSidebar from "@/components/assistant/ConversationSidebar";
import { Send } from "lucide-react";

const AGENT_NAME = "family_assistant";

export default function Assistant() {
  const [conversations, setConversations] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loadingList, setLoadingList] = useState(true);
  const [sending, setSending] = useState(false);
  const scrollRef = useRef(null);

  // Load conversation list
  useEffect(() => {
    (async () => {
      try {
        const list = await base44.agents.listConversations({ agent_name: AGENT_NAME });
        setConversations(list || []);
        if (list && list.length > 0) setActiveId(list[0].id);
      } catch {
        setConversations([]);
      } finally {
        setLoadingList(false);
      }
    })();
  }, []);

  // Load active conversation + subscribe
  useEffect(() => {
    if (!activeId) {
      setMessages([]);
      return;
    }
    let mounted = true;
    (async () => {
      try {
        const conv = await base44.agents.getConversation(activeId);
        if (mounted) setMessages(conv.messages || []);
      } catch {
        if (mounted) setMessages([]);
      }
    })();
    const unsubscribe = base44.agents.subscribeToConversation(activeId, (data) => {
      if (mounted) setMessages(data.messages || []);
    });
    return () => {
      mounted = false;
      unsubscribe();
    };
  }, [activeId]);

  // Auto-scroll
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const startNew = async () => {
    try {
      const conv = await base44.agents.createConversation({
        agent_name: AGENT_NAME,
        metadata: { name: "New chat", description: "" },
      });
      setConversations((prev) => [conv, ...prev]);
      setActiveId(conv.id);
      setMessages([]);
    } catch {
      /* ignore */
    }
  };

  const send = async () => {
    if (!input.trim() || sending) return;
    let convId = activeId;
    let conv;
    if (!convId) {
      try {
        conv = await base44.agents.createConversation({
          agent_name: AGENT_NAME,
          metadata: { name: input.trim().slice(0, 40), description: "" },
        });
        convId = conv.id;
        setConversations((prev) => [conv, ...prev]);
        setActiveId(convId);
      } catch {
        return;
      }
    }
    const text = input.trim();
    setInput("");
    setSending(true);
    try {
      const current = conv || (await base44.agents.getConversation(convId));
      // optimistic user message
      setMessages((prev) => [...prev, { role: "user", content: text }]);
      await base44.agents.addMessage(current, { role: "user", content: text });
    } catch {
      /* error will surface via subscription */
    } finally {
      setSending(false);
    }
  };

  const onKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  if (loadingList) return <Loading text="Loading Homey..." />;

  return (
    <div>
      <PageHeader emoji="🏡" title="Homey" subtitle="Your family assistant — ask about chores, schedule, points, and more." />
      <div className="md:flex md:gap-6 md:h-[calc(100vh-220px)]">
        <aside className="hidden md:block md:w-64 md:shrink-0">
          <ConversationSidebar
            conversations={conversations}
            activeId={activeId}
            onSelect={setActiveId}
            onNew={startNew}
          />
        </aside>

        <div className="flex-1 min-w-0 flex flex-col rounded-3xl bg-white border border-emerald-900/8 shadow-[0_1px_2px_rgba(6,46,33,0.04),0_12px_32px_-24px_rgba(6,46,33,0.25)]">
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
            {messages.length === 0 && (
              <div className="h-full flex flex-col items-center justify-center text-center gap-3 py-10">
                <div className="text-4xl">🏡</div>
                <p className="text-sm font-medium text-emerald-950">
                  Hi! I'm Homey, your family assistant.
                </p>
                <p className="text-xs text-emerald-900/50 max-w-xs">
                  Ask me what's on the schedule, what chores are due, how many points
                  someone has, or to add a new chore or event.
                </p>
                <div className="flex flex-wrap gap-2 justify-center mt-2">
                  {[
                    "What's happening this week?",
                    "What chores are due soon?",
                    "How many points does everyone have?",
                  ].map((s) => (
                    <button
                      key={s}
                      onClick={() => {
                        setInput(s);
                      }}
                      className="px-3 py-1.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-800 hover:bg-emerald-100 transition-colors"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {messages.map((m, idx) => (
              <MessageBubble key={idx} message={m} />
            ))}
            {sending && messages[messages.length - 1]?.role === "user" && (
              <div className="flex justify-start">
                <div className="rounded-2xl rounded-bl-md bg-white border border-emerald-900/8 px-4 py-2.5">
                  <span className="text-sm text-emerald-900/40">Homey is typing…</span>
                </div>
              </div>
            )}
          </div>

          <div className="border-t border-emerald-900/8 p-3 sm:p-4">
            <div className="flex items-end gap-2">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={onKeyDown}
                rows={1}
                placeholder="Ask Homey anything…"
                className="flex-1 resize-none rounded-2xl border border-emerald-900/15 bg-emerald-50/40 px-4 py-2.5 text-sm text-emerald-950 placeholder:text-emerald-900/40 focus:outline-none focus:ring-1 focus:ring-emerald-700 max-h-32"
              />
              <button
                onClick={send}
                disabled={!input.trim() || sending}
                className="h-10 w-10 shrink-0 rounded-full bg-emerald-900 text-emerald-50 flex items-center justify-center disabled:opacity-40 hover:bg-emerald-800 transition-colors"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* mobile conversation switcher */}
      <div className="md:hidden mt-4">
        <ConversationSidebar
          conversations={conversations}
          activeId={activeId}
          onSelect={setActiveId}
          onNew={startNew}
        />
      </div>
    </div>
  );
}