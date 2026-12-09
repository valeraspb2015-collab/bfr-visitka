import React from "react";

interface FieldProps {
  label: string;
  value: string | number;
  onChange: (value: string) => void;
  testId: string;
  type?: "text" | "number" | "url" | "password";
  multiline?: boolean;
  placeholder?: string;
}

const inputCls =
  "w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 outline-none transition-[border-color,box-shadow] focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10";

export const Field = ({ label, value, onChange, testId, type = "text", multiline, placeholder }: FieldProps) => (
  <label className="block">
    <span className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-stone-500">{label}</span>
    {multiline ? (
      <textarea
        data-testid={testId}
        className={`${inputCls} min-h-[84px] resize-y`}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
    ) : (
      <input
        data-testid={testId}
        className={inputCls}
        type={type}
        min={type === "number" ? 0 : undefined}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
    )}
  </label>
);
