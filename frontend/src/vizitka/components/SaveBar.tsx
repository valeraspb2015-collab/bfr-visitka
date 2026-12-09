import React from "react";
import { Check, Copy, ExternalLink, Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { HostCard } from "../types";
import { publicLink } from "../api/cards";

interface Props {
  card: HostCard;
  dirty: boolean;
  saving: boolean;
  error: string;
  savedAt: number | null;
  onSave: () => void;
  onTogglePublished: (v: boolean) => void;
}

const copy = async (text: string) => {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = Object.assign(document.createElement("textarea"), { value: text });
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
  }
  toast.success("Ссылка скопирована");
};

export const SaveBar = ({ card, dirty, saving, error, savedAt, onSave, onTogglePublished }: Props) => {
  const link = card.slug ? publicLink(card.slug) : "";
  return (
    <div data-testid="save-bar" className="mx-auto mb-8 max-w-3xl rounded-2xl border border-stone-200 bg-white p-4 sm:p-5">
      <div className="flex flex-wrap items-center gap-3">
        <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-stone-700">
          <input
            data-testid="published-toggle"
            type="checkbox"
            checked={card.published}
            onChange={(e) => onTogglePublished(e.target.checked)}
            className="h-4 w-4 accent-emerald-700"
          />
          Опубликовать визитку
        </label>
        <span data-testid="save-status" className="text-xs text-stone-400">
          {saving ? "Сохраняем…" : dirty ? "Есть несохранённые изменения" : savedAt ? "Сохранено" : "Все изменения сохранены"}
        </span>
        <button
          data-testid="save-card-button"
          onClick={onSave}
          disabled={saving || !dirty}
          className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-5 py-2 text-sm font-medium text-white transition-[background-color,transform] hover:bg-emerald-800 active:scale-95 disabled:opacity-50"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Сохранить
        </button>
      </div>
      {error && <p data-testid="save-error" className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      {savedAt && link && !dirty && (
        <div data-testid="public-link-panel" className="mt-4 rounded-xl bg-emerald-50/70 p-3">
          <div className="mb-2 flex items-center gap-1.5 text-xs font-medium text-emerald-800">
            <Check className="h-3.5 w-3.5" /> {card.published ? "Визитка доступна по ссылке" : "Ссылка заработает после публикации"}
          </div>
          <div className="flex gap-2">
            <input data-testid="public-link-input" readOnly value={link} className="min-w-0 flex-1 rounded-lg border border-emerald-200 bg-white px-3 py-2 text-sm text-stone-700" />
            <button data-testid="copy-link-button" onClick={() => copy(link)} className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-800">
              <Copy className="h-4 w-4" /> Копировать
            </button>
            {card.published && (
              <a data-testid="open-public-link" href={link} target="_blank" rel="noreferrer" className="grid place-items-center rounded-lg border border-emerald-200 bg-white px-2.5 text-emerald-800 hover:bg-emerald-50" aria-label="Открыть">
                <ExternalLink className="h-4 w-4" />
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
