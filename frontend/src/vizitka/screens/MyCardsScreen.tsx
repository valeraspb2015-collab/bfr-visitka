import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ExternalLink, Loader2, Plus, Sparkles, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ApiCard, cardsApi } from "../api/cards";
import { apiError } from "../api/client";
import { DEMO_HOST_CARD, EMPTY_HOST_CARD } from "../demoData";
import { TEMPLATE_OPTIONS } from "../templates/themes";
import { AppHeader } from "../components/AppHeader";
import { HostCard } from "../types";

export default function MyCardsScreen() {
  const navigate = useNavigate();
  const [cards, setCards] = useState<ApiCard[] | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    cardsApi.mine().then(setCards).catch((e) => toast.error(apiError(e)));
  }, []);

  const create = async (base: HostCard) => {
    setBusy(true);
    try {
      const card = await cardsApi.create(base);
      navigate(`/cards/${card.id}`);
    } catch (e) {
      toast.error(apiError(e));
      setBusy(false);
    }
  };

  const remove = async (c: ApiCard) => {
    if (!window.confirm(`Удалить визитку «${c.title || "Без названия"}»?`)) return;
    try {
      await cardsApi.remove(c.id);
      setCards((prev) => prev?.filter((x) => x.id !== c.id) ?? null);
    } catch (e) {
      toast.error(apiError(e));
    }
  };

  const btn = "inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition-[background-color,transform] active:scale-95 disabled:opacity-60";

  return (
    <div className="min-h-screen bg-[#f3f2ee] font-body">
      <AppHeader />
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-semibold text-stone-900 sm:text-4xl">Мои визитки</h1>
            <p className="mt-2 text-sm text-stone-500">Создайте визитку, оформите её и опубликуйте по ссылке.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button data-testid="create-demo-card-button" disabled={busy} onClick={() => create(DEMO_HOST_CARD)} className={`${btn} border border-stone-300 bg-white text-stone-800 hover:bg-stone-50`}>
              <Sparkles className="h-4 w-4" /> Создать из демо
            </button>
            <button data-testid="create-card-button" disabled={busy} onClick={() => create(EMPTY_HOST_CARD)} className={`${btn} bg-emerald-700 text-white hover:bg-emerald-800`}>
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />} Новая визитка
            </button>
          </div>
        </div>

        {cards === null ? (
          <Loader2 className="h-6 w-6 animate-spin text-emerald-700" />
        ) : cards.length === 0 ? (
          <p data-testid="no-cards" className="rounded-2xl border border-dashed border-stone-300 p-10 text-center text-sm text-stone-500">
            У вас пока нет визиток. Начните с пустой или с демонстрационной.
          </p>
        ) : (
          <div data-testid="cards-list" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {cards.map((c) => (
              <article key={c.id} data-testid={`card-item-${c.slug}`} className="flex flex-col rounded-2xl border border-stone-200 bg-white p-5 transition-shadow hover:shadow-lg">
                <div className="mb-3 flex items-center gap-2 text-xs">
                  <span className={`rounded-full px-2 py-0.5 font-medium ${c.published ? "bg-emerald-50 text-emerald-800" : "bg-stone-100 text-stone-500"}`}>
                    {c.published ? "Опубликована" : "Черновик"}
                  </span>
                  <span className="text-stone-400">{TEMPLATE_OPTIONS.find((t) => t.id === c.template)?.name}</span>
                </div>
                <h2 className="text-base font-semibold text-stone-900 md:text-lg">{c.title || "Без названия"}</h2>
                <p className="mt-1 truncate text-sm text-stone-400">/v/{c.slug}</p>
                <div className="mt-5 flex items-center gap-2">
                  <Link data-testid={`card-open-${c.slug}`} to={`/cards/${c.id}`} className={`${btn} bg-emerald-700 text-white hover:bg-emerald-800`}>
                    Открыть
                  </Link>
                  {c.published && (
                    <a data-testid={`card-public-${c.slug}`} href={`/v/${c.slug}`} target="_blank" rel="noreferrer" className="rounded-full p-2 text-stone-500 hover:bg-stone-100" aria-label="Публичная страница">
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  )}
                  <button data-testid={`card-delete-${c.slug}`} onClick={() => remove(c)} className="ml-auto rounded-full p-2 text-stone-400 hover:bg-red-50 hover:text-red-600" aria-label="Удалить">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
