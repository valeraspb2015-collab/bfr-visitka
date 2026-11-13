import React from "react";
import { ArrowRight, Check } from "lucide-react";
import { HostCard, TemplateId } from "../types";
import { TEMPLATE_OPTIONS } from "../templates/themes";
import { TemplateThumbnail } from "./TemplateThumbnail";

interface Props {
  card: HostCard;
  onChoose: (id: TemplateId) => void;
}

export const TemplateGallery = ({ card, onChoose }: Props) => (
  <div data-testid="template-gallery">
    <div className="mb-10 max-w-2xl">
      <h1 className="font-display text-3xl font-semibold text-stone-900 sm:text-4xl">Шаблоны визиток</h1>
      <p className="mt-3 text-base text-stone-600">
        Превью построены на ваших данных. Выберите стиль — откроется редактор, все квартиры и тексты сохранятся.
      </p>
    </div>
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {TEMPLATE_OPTIONS.map((t, i) => {
        const current = t.id === card.templateId;
        return (
          <article
            key={t.id}
            data-testid={`gallery-card-${t.id}`}
            style={{ animationDelay: `${i * 60}ms` }}
            className={`animate-in fade-in slide-in-from-bottom-2 fill-mode-both overflow-hidden rounded-2xl border bg-white transition-[box-shadow,transform] duration-300 hover:-translate-y-1 hover:shadow-xl ${
              current ? "border-emerald-600 ring-4 ring-emerald-600/10" : "border-stone-200"
            }`}
          >
            <TemplateThumbnail card={{ ...card, templateId: t.id }} />
            <div className="flex items-end justify-between gap-3 border-t border-stone-100 p-5">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-semibold text-stone-900 md:text-lg">{t.name}</h2>
                  {current && (
                    <span data-testid={`gallery-current-${t.id}`} className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-800">
                      <Check className="h-3 w-3" /> Текущий
                    </span>
                  )}
                </div>
                <p className="mt-1 min-h-10 text-sm text-stone-500">{t.hint}</p>
              </div>
              <button
                data-testid={`gallery-choose-${t.id}`}
                onClick={() => onChoose(t.id)}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-emerald-700 px-4 py-2 text-sm font-medium text-white transition-[background-color,transform] hover:bg-emerald-800 active:scale-95"
              >
                Выбрать <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </article>
        );
      })}
    </div>
  </div>
);
