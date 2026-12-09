import React from "react";
import { Plus, RotateCcw } from "lucide-react";
import { HostCard } from "../types";
import { createEmptyApartment } from "../demoData";
import { Field } from "./Field";
import { ApartmentEditor } from "./ApartmentEditor";
import { TemplatePicker } from "./TemplatePicker";
import { ContactsEditor, LocationEditor } from "./ContactsLocationEditor";

interface Props {
  card: HostCard;
  onChange: (card: HostCard) => void;
  onReset: () => void;
  onOpenGallery: () => void;
}

export const EditorPanel = ({ card, onChange, onReset, onOpenGallery }: Props) => {
  const set = <K extends keyof HostCard>(key: K, value: HostCard[K]) => onChange({ ...card, [key]: value });

  return (
    <div data-testid="editor-panel" className="mx-auto max-w-3xl space-y-10">
      <TemplatePicker value={card.templateId} onChange={(id) => set("templateId", id)} onOpenGallery={onOpenGallery} />
      <section className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6">
        <h2 className="mb-5 font-display text-base font-semibold text-stone-900 md:text-lg">Основное</h2>
        <div className="grid gap-4">
          <Field label="Название визитки" testId="card-title-input" value={card.title} onChange={(v) => set("title", v)} />
          <Field
            label="Краткое описание"
            multiline
            testId="card-description-input"
            value={card.description}
            onChange={(v) => set("description", v)}
          />
          <Field label="Город" testId="card-city-input" value={card.city} onChange={(v) => set("city", v)} />
          <Field
            label="Общие удобства для всех квартир (через запятую)"
            placeholder="Бесконтактное заселение, Wi-Fi"
            testId="card-amenities-input"
            value={card.amenities.join(", ")}
            onChange={(v) => set("amenities", v.split(/, ?/))}
          />
        </div>
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="font-display text-base font-semibold text-stone-900 md:text-lg">
            Квартиры <span className="text-stone-400">· {card.apartments.length}</span>
          </h2>
          <button
            data-testid="add-apartment-button"
            onClick={() => set("apartments", [...card.apartments, createEmptyApartment()])}
            className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-4 py-2 text-sm font-medium text-white transition-[background-color,transform] hover:bg-emerald-800 active:scale-95"
          >
            <Plus className="h-4 w-4" /> Добавить квартиру
          </button>
        </div>
        <div className="space-y-4">
          {card.apartments.map((apt, i) => (
            <ApartmentEditor
              key={apt.id}
              apartment={apt}
              index={i}
              onChange={(next) => set("apartments", card.apartments.map((a) => (a.id === apt.id ? next : a)))}
              onDelete={() => set("apartments", card.apartments.filter((a) => a.id !== apt.id))}
            />
          ))}
          {card.apartments.length === 0 && (
            <p data-testid="no-apartments-editor" className="rounded-2xl border border-dashed border-stone-300 p-8 text-center text-sm text-stone-500">
              Квартир пока нет — добавьте первую.
            </p>
          )}
        </div>
      </section>

      <ContactsEditor value={card.contacts} onChange={(v) => set("contacts", v)} />
      <LocationEditor value={card.location} onChange={(v) => set("location", v)} />

      <button
        data-testid="reset-demo-button"
        onClick={() => window.confirm("Заменить содержимое визитки демонстрационными данными?") && onReset()}
        className="inline-flex items-center gap-1.5 text-sm text-stone-500 transition-colors hover:text-stone-800"
      >
        <RotateCcw className="h-4 w-4" /> Заполнить демо
      </button>
    </div>
  );
};
