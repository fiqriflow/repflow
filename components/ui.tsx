"use client";
import { ReactNode } from "react";

export function NumField({
  label, value, onChange, min = 0, step = 1, unit,
}: { label: string; value: number; onChange: (n: number) => void; min?: number; step?: number; unit?: string }) {
  return (
    <label className="block">
      <span className="label">{label}{unit ? ` (${unit})` : ""}</span>
      <input
        className="input"
        type="number"
        inputMode="decimal"
        min={min}
        step={step}
        value={value}
        onFocus={(e) => e.currentTarget.select()}
        onChange={(e) => onChange(Math.max(min, Number(e.target.value) || 0))}
      />
    </label>
  );
}

export function Seg<T extends string>({
  value, options, onChange,
}: { value: T; options: { v: T; t: string }[]; onChange: (v: T) => void }) {
  return (
    <div className="flex rounded-xl bg-cream p-1">
      {options.map((o) => (
        <button
          key={o.v}
          type="button"
          onClick={() => onChange(o.v)}
          className={`flex-1 rounded-lg px-3 py-1.5 text-sm transition ${
            value === o.v ? "bg-white text-ink shadow-sm" : "text-mute"
          }`}
        >
          {o.t}
        </button>
      ))}
    </div>
  );
}

export function SelectField<T extends string>({
  label, value, options, onChange,
}: { label: string; value: T; options: { v: T; t: string }[]; onChange: (v: T) => void }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      <select className="input" value={value} onChange={(e) => onChange(e.target.value as T)}>
        {options.map((o) => <option key={o.v} value={o.v}>{o.t}</option>)}
      </select>
    </label>
  );
}

export function Page({ children }: { children: ReactNode }) {
  return <main className="mx-auto min-h-dvh w-full max-w-md px-4 pb-24 pt-6">{children}</main>;
}
