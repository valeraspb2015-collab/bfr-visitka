import React from "react";
import { Trash2 } from "lucide-react";
import { Apartment } from "../types";
import { Field } from "./Field";
import { ApartmentPhoto } from "./ApartmentPhoto";
import { PhotoListEditor } from "./PhotoListEditor";

interface Props {
  apartment: Apartment;
  index: number;
  onChange: (apartment: Apartment) => void;
  onDelete: () => void;
}

export const ApartmentEditor = ({ apartment, index, onChange, onDelete }: Props) => {
  const set = <K extends keyof Apartment>(key: K, value: Apartment[K]) => onChange({ ...apartment, [key]: value });
  const t = `apartment-${index}`;

  return (
    <div data-testid={`${t}-editor`} className="rounded-2xl border border-stone-200 bg-white p-4 sm:p-5">
      <div className="mb-4 flex items-center gap-3">
        <ApartmentPhoto url={apartment.photoUrls[0] ?? ""} alt={apartment.title} className="h-14 w-14 shrink-0 rounded-xl" />
        <div className="min-w-0 flex-1">
          <div className="text-xs text-stone-400">Квартира {index + 1}</div>
          <div className="truncate font-semibold text-stone-900">{apartment.title || "Без названия"}</div>
        </div>
        <button
          data-testid={`${t}-delete-button`}
          onClick={() => window.confirm("Удалить эту квартиру?") && onDelete()}
          className="rounded-lg p-2 text-stone-400 transition-colors hover:bg-red-50 hover:text-red-600"
          aria-label="Удалить квартиру"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
      <div className="grid gap-3 sm:grid-cols-[1fr_160px]">
        <Field label="Название" testId={`${t}-title-input`} value={apartment.title} onChange={(v) => set("title", v)} />
        <Field
          label="Цена за ночь, ₽"
          type="number"
          testId={`${t}-price-input`}
          value={apartment.pricePerNight || ""}
          placeholder="0"
          onChange={(v) => set("pricePerNight", Math.max(0, Number(v) || 0))}
        />
      </div>
      <div className="mt-3 grid gap-3">
        <Field
          label="Описание"
          multiline
          testId={`${t}-description-input`}
          value={apartment.description}
          onChange={(v) => set("description", v)}
        />
        <Field
          label="Удобства (через запятую)"
          placeholder="Wi-Fi, Кухня, Парковка"
          testId={`${t}-amenities-input`}
          value={apartment.amenities.join(", ")}
          onChange={(v) => set("amenities", v.split(/, ?/))}
        />
        <PhotoListEditor testId={`${t}-photo-input`} photos={apartment.photoUrls} onChange={(p) => set("photoUrls", p)} />
      </div>
    </div>
  );
};
