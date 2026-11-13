import React from "react";
import type { LucideIcon } from "lucide-react";

interface Option<T> {
  value: T;
  label: string;
  icon: LucideIcon;
  testId: string;
}

interface Props<T> {
  value: T;
  options: Option<T>[];
  onChange: (value: T) => void;
}

export const SegmentedControl = <T extends string>({ value, options, onChange }: Props<T>) => (
  <div className="inline-flex rounded-full border border-stone-200 bg-white p-1">
    {options.map(({ value: v, label, icon: Icon, testId }) => (
      <button
        key={v}
        data-testid={testId}
        aria-pressed={value === v}
        onClick={() => onChange(v)}
        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition-colors sm:px-4 ${
          value === v ? "bg-emerald-700 text-white" : "text-stone-600 hover:text-stone-900"
        }`}
      >
        <Icon className="hidden h-4 w-4 sm:block" /> {label}
      </button>
    ))}
  </div>
);
