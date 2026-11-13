import { useEffect, useState } from "react";
import { DEMO_HOST_CARD } from "./demoData";
import { Apartment, HostCard } from "./types";

const STORAGE_KEY = "bfr-vizitka-prototype-v1";
const EMPTY_CONTACTS = { telegram: "", whatsapp: "", max: "", phone: "" };
const EMPTY_LOCATION = { address: "", lat: "", lon: "" };

type LegacyApartment = Partial<Apartment> & { photoUrl?: string };

// Brings data saved by older versions of the prototype to the current shape.
const normalize = (raw: Partial<HostCard>): HostCard => {
  const extrasSource = raw.isDemo ? DEMO_HOST_CARD : null;
  return {
    ...DEMO_HOST_CARD,
    ...raw,
    templateId: raw.templateId ?? "base",
    contacts: raw.contacts ?? extrasSource?.contacts ?? EMPTY_CONTACTS,
    location: raw.location ?? extrasSource?.location ?? EMPTY_LOCATION,
    apartments: ((raw.apartments ?? []) as LegacyApartment[]).map((a) => ({
      id: a.id ?? `apt-${Math.random().toString(36).slice(2, 9)}`,
      title: a.title ?? "",
      description: a.description ?? "",
      pricePerNight: a.pricePerNight ?? 0,
      photoUrls: a.photoUrls ?? (a.photoUrl ? [a.photoUrl] : []),
      amenities: a.amenities ?? [],
    })),
  };
};

const load = (): HostCard => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? normalize(JSON.parse(raw)) : DEMO_HOST_CARD;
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

export const cleanList = (items: string[]) => items.map((s) => s.trim()).filter(Boolean);
