import { useCallback, useEffect, useRef, useState } from "react";
import { cardsApi } from "./api/cards";
import { apiError, isNotFound } from "./api/client";
import { HostCard } from "./types";

export const useCardEditor = (id: string) => {
  const [card, setCard] = useState<HostCard | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [savedAt, setSavedAt] = useState<number | null>(null);
  const saved = useRef("");

  useEffect(() => {
    cardsApi
      .get(id)
      .then((c) => {
        saved.current = JSON.stringify(c);
        setCard(c);
      })
      .catch((e) => (isNotFound(e) ? setNotFound(true) : setError(apiError(e))));
  }, [id]);

  const dirty = card !== null && JSON.stringify(card) !== saved.current;

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const save = useCallback(async () => {
    if (!card) return;
    setSaving(true);
    setError("");
    try {
      const next = await cardsApi.update(id, card);
      saved.current = JSON.stringify(next);
      setCard(next);
      setSavedAt(Date.now());
    } catch (e) {
      setError(apiError(e, "Не удалось сохранить"));
    } finally {
      setSaving(false);
    }
  }, [card, id]);

  return { card, setCard, dirty, saving, error, save, savedAt, notFound };
};
