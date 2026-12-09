import React, { useRef, useState } from "react";
import { Loader2, Plus, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { apiError, uploadPhoto } from "../api/client";

interface Props {
  photos: string[];
  onChange: (photos: string[]) => void;
  testId: string;
}

export const PhotoListEditor = ({ photos, onChange, testId }: Props) => {
  const fileInput = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploading(true);
    const urls: string[] = [];
    for (const f of Array.from(files)) {
      try {
        urls.push(await uploadPhoto(f));
      } catch (e) {
        toast.error(`${f.name}: ${apiError(e, "не удалось загрузить")}`);
      }
    }
    if (urls.length) onChange([...photos.filter((p) => p.trim()), ...urls]);
    setUploading(false);
    if (fileInput.current) fileInput.current.value = "";
  };

  return (
    <div>
      <span className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-stone-500">Фото · галерея</span>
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
      <div className="mt-2 flex flex-wrap gap-4">
        <button
          data-testid={`${testId}-upload`}
          disabled={uploading}
          onClick={() => fileInput.current?.click()}
          className="inline-flex items-center gap-1 text-sm font-medium text-emerald-700 hover:text-emerald-900 disabled:opacity-60"
        >
          {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />} Загрузить фото
        </button>
        <button
          data-testid={`${testId}-add`}
          onClick={() => onChange([...photos, ""])}
          className="inline-flex items-center gap-1 text-sm font-medium text-stone-500 hover:text-stone-800"
        >
          <Plus className="h-4 w-4" /> Добавить по ссылке
        </button>
        <input
          ref={fileInput}
          data-testid={`${testId}-file`}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          multiple
          hidden
          onChange={(e) => upload(e.target.files)}
        />
      </div>
    </div>
  );
};
