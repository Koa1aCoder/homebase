import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

export default function InfoDialog({ open, onOpenChange, emoji, title, description, children }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg rounded-3xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-emerald-950">
            {emoji && <span className="text-base">{emoji}</span>}
            {title}
          </DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        <div className="text-sm text-emerald-900/80 space-y-3 max-h-[60vh] overflow-y-auto pr-1">
          {children}
        </div>
      </DialogContent>
    </Dialog>
  );
}