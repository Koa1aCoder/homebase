import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

// The PIN is a convenience lock on this device only. Parent-only actions are
// enforced server-side by the account's role, so only a hash is ever stored.
const KEY = "homebase_parent_pin_hash";
const LEGACY_KEY = "homebase_parent_pin";

const hashPin = async (pin) => {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(pin));
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("");
};

export default function PinGate({ open, onOpenChange, onSuccess }) {
  const [storedHash, setStoredHash] = useState(null);
  const [pin, setPin] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    (async () => {
      const legacy = localStorage.getItem(LEGACY_KEY);
      let hash = localStorage.getItem(KEY);
      if (legacy) {
        hash = await hashPin(legacy);
        localStorage.setItem(KEY, hash);
        localStorage.removeItem(LEGACY_KEY);
      }
      if (!cancelled) setStoredHash(hash || null);
    })();
    setPin("");
    setConfirm("");
    setError("");
    return () => { cancelled = true; };
  }, [open]);

  const submit = async () => {
    if (storedHash) {
      if ((await hashPin(pin)) === storedHash) {
        onSuccess();
        onOpenChange(false);
      } else {
        setError("Wrong PIN — try again");
      }
    } else {
      if (pin.length < 4) {
        setError("PIN must be at least 4 digits");
        return;
      }
      if (pin !== confirm) {
        setError("PINs don't match");
        return;
      }
      localStorage.setItem(KEY, await hashPin(pin));
      onSuccess();
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xs rounded-3xl">
        <DialogHeader>
          <DialogTitle className="text-emerald-950">
            {storedHash ? "Parent PIN" : "Set a parent PIN"}
          </DialogTitle>
          <DialogDescription>
            {storedHash
              ? "Enter the PIN to approve this chore."
              : "Create a PIN parents will use to approve chores."}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-2">
          <Input
            type="password"
            inputMode="numeric"
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
            placeholder="PIN"
            className="tracking-[0.4em] text-center"
            autoFocus
          />
          {!storedHash && (
            <Input
              type="password"
              inputMode="numeric"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value.replace(/\D/g, ""))}
              placeholder="Confirm PIN"
              className="tracking-[0.4em] text-center"
            />
          )}
          {error && <p className="text-xs text-rose-600">{error}</p>}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} className="rounded-full">
            Cancel
          </Button>
          <Button onClick={submit} className="rounded-full bg-emerald-900 text-emerald-50 hover:bg-emerald-800">
            Confirm
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}