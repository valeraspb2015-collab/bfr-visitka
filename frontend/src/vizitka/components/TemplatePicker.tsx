import React from "react";
import { Check } from "lucide-react";
import { TemplateId } from "../types";
import { TEMPLATES } from "../templates/themes";

const OPTIONS: { id: TemplateId; name: string; hint: string; swatches: string[] }[] = [
  { id: "base", name: "Базовый", hint: "Исходный светлый с зелёным акцентом", swatches: ["#f7f6f2", "#047857", "#1c1917"] },
  ...TEMPLATES,
];

export const TemplatePicker = ({ value, onChange }: { value: TemplateId; onChange: (id: TemplateId) => void }) => (
  <section className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6">
    <h2 className="mb-1 font-display text-base font-semibold text-stone-900 md:text-lg">Шаблон дизайна</h2>
    <p className="mb-5 text-sm text-stone-500">Данные сохраняются при смене шаблона.</p>
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {OPTIONS.map((t) => {
        const active = t.id === value;
        return (
          <button
            key={t.id}
            data-testid={`template-option-${t.id}`}
            aria-pressed={active}
            onClick={() => onChange(t.id)}
            className={`relative flex flex-col justify-start rounded-xl border p-3 text-left transition-[border-color,box-shadow] ${
              active ? "border-emerald-600 ring-4 ring-emerald-600/10" : "border-stone-200 hover:border-stone-300"
            }`}
          >
            <div className="mb-3 flex h-10 w-full overflow-hidden rounded-lg border border-stone-200">
              {t.swatches.map((s) => (
                <span key={s} className="flex-1" style={{ background: s }} />
              ))}
            </div>
            <div className="text-sm font-semibold text-stone-900">{t.name}</div>
            <div className="mt-0.5 text-xs leading-snug text-stone-500">{t.hint}</div>
            {active && (
              <span className="absolute right-2 top-2 rounded-full bg-emerald-600 p-0.5 text-white">
                <Check className="h-3 w-3" />
              </span>
            )}
          </button>
        );
      })}
    </div>
  </section>
);
