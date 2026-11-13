import React from "react";
import { Plus, X } from "lucide-react";

interface Props {
  photos: string[];
  onChange: (photos: string[]) => void;
  testId: string;
}

export const PhotoListEditor = ({ photos, onChange, testId }: Props) => (
  <div>
    <span className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-stone-500">Фото (URL) · галерея</span>
    <div className="space-y-2">
      {photos.map((url, i) => (
        <div key={i} className="flex gap-2">
          <input
            data-testid={`${testId}-${i}`}
            type="url"
            placeholder="https://…"
            value={url}
            onChange={(e) => onChange(photos.map((p, j) => (j === i ? e.target.value : p)))}
            className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm outline-none transition-[border-color,box-shadow] focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10"
          />
          <button
            data-testid={`${testId}-${i}-remove`}
            aria-label="Убрать фото"
            onClick={() => onChange(photos.filter((_, j) => j !== i))}
            className="rounded-lg px-2 text-stone-400 transition-colors hover:bg-red-50 hover:text-red-600"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
    <button
      data-testid={`${testId}-add`}
      onClick={() => onChange([...photos, ""])}
      className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-emerald-700 hover:text-emerald-900"
    >
      <Plus className="h-4 w-4" /> Добавить фото
    </button>
  </div>
);
