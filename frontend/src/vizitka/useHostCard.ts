import { useEffect, useState } from "react";
import { DEMO_HOST_CARD } from "./demoData";
import { HostCard } from "./types";

const STORAGE_KEY = "bfr-vizitka-prototype-v1";

const load = (): HostCard => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as HostCard) : DEMO_HOST_CARD;
  } catch {
    return DEMO_HOST_CARD;
  }
};

export const useHostCard = () => {
  const [card, setCard] = useState<HostCard>(load);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(card));
  }, [card]);

  const reset = () => setCard(DEMO_HOST_CARD);
  return { card, setCard, reset };
};

export const formatPrice = (value: number) =>
  `${new Intl.NumberFormat("ru-RU").format(value || 0)} ₽`;
