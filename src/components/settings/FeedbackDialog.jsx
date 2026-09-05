import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

const ICONS = {
  "Report a bug": "🐞",
  "Send feedback": "💬",
  "Feature request": "💡",
};

export default function FeedbackDialog({ open, onOpenChange, kind, onSubmitted }) {
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  const submit = async () => {
    if (!message.trim()) return;
    setSending(true);
    try {
      await base44.entities.Notification.create({
        title: `${kind}: ${message.trim().slice(0, 50)}`,
        body: message.trim(),
        icon: ICONS[kind] || "💬",
        read: false,
      });
      onSubmitted("Thanks — your message was sent to your household alerts");
      setMessage("");
      onOpenChange(false);
    } catch {
      onSubmitted("Could not send — please try again");
    } finally {
      setSending(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg rounded-3xl">
        <DialogHeader>
          <DialogTitle className="text-emerald-950">{kind}</DialogTitle>
          <DialogDescription>
            Your message is posted to your household alerts so a parent can review it.
          </DialogDescription>
        </DialogHeader>
        <Textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={5}
          placeholder="Write your message…"
          className="rounded-xl border-emerald-900/15"
        />
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} className="rounded-full">
            Cancel
          </Button>
          <Button
            onClick={submit}
            disabled={!message.trim() || sending}
            className="rounded-full bg-emerald-900 text-emerald-50 hover:bg-emerald-800"
          >
            {sending ? "Sending…" : "Send"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}