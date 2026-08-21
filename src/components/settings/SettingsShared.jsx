import React from "react";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export function SettingsCard({ emoji, title, description, children }) {
  return (
    <section className="rounded-3xl bg-white border border-emerald-900/8 shadow-[0_1px_2px_rgba(6,46,33,0.04),0_12px_32px_-24px_rgba(6,46,33,0.25)] p-5 sm:p-6">
      <header className="flex items-center gap-2">
        {emoji && <span className="text-base">{emoji}</span>}
        <h2 className="text-[15px] font-semibold tracking-tight text-emerald-950">{title}</h2>
      </header>
      {description && <p className="mt-1 mb-4 text-xs text-emerald-900/50">{description}</p>}
      <div className={description ? "" : "mt-4"}>{children}</div>
    </section>
  );
}

export function Row({ label, description, children }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3 border-b border-emerald-900/6 last:border-0">
      <div className="min-w-0">
        <p className="text-sm font-medium text-emerald-950">{label}</p>
        {description && <p className="text-xs text-emerald-900/50 mt-0.5">{description}</p>}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

export function Toggle({ checked, onChange, disabled }) {
  return <Switch checked={checked} onCheckedChange={onChange} disabled={disabled} />;
}

export function Segmented({ options, value, onChange }) {
  return (
    <div className="inline-flex rounded-full bg-emerald-50 p-1 gap-1">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={`px-3 py-1.5 text-xs font-medium rounded-full transition-colors ${
            value === o.value
              ? "bg-emerald-900 text-emerald-50"
              : "text-emerald-900/60 hover:text-emerald-900"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function SelectField({ value, onChange, options, placeholder, width = 170 }) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="text-sm rounded-lg border-emerald-900/15" style={{ width }}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function TextField({ value, onChange, placeholder, type, width = 200 }) {
  return (
    <Input
      type={type || "text"}
      value={value ?? ""}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="h-9 text-sm rounded-lg border-emerald-900/15"
      style={{ width }}
    />
  );
}

export function NumberField({ value, onChange, min, max, step, width = 110 }) {
  return (
    <Input
      type="number"
      value={value ?? 0}
      min={min}
      max={max}
      step={step || 1}
      onChange={(e) => onChange(Number(e.target.value))}
      className="h-9 text-sm rounded-lg border-emerald-900/15"
      style={{ width }}
    />
  );
}

export function ActionRow({ label, description, buttonLabel, onClick, danger, disabled }) {
  return (
    <Row label={label} description={description}>
      <Button
        variant="outline"
        size="sm"
        onClick={onClick}
        disabled={disabled}
        className={
          danger
            ? "rounded-full border-rose-200 text-rose-600 hover:text-rose-700"
            : "rounded-full border-emerald-900/15 text-emerald-900"
        }
      >
        {buttonLabel}
      </Button>
    </Row>
  );
}

export function InfoList({ items }) {
  return (
    <dl className="space-y-3 text-sm">
      {items.map((it, i) => (
        <div key={i} className="flex items-center justify-between gap-4">
          <dt className="flex items-center gap-2 text-emerald-900/60">
            <span>{it.emoji}</span>
            {it.label}
          </dt>
          <dd className="font-medium text-emerald-950 text-right">{it.value}</dd>
        </div>
      ))}
    </dl>
  );
}