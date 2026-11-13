import React from "react";
import { MapPin } from "lucide-react";
import { Device, HostCard } from "../types";
import { formatPrice } from "../useHostCard";
import { ApartmentPhoto } from "./ApartmentPhoto";
import { DemoBadge } from "./DemoBadge";

export const PublicPage = ({ card, device }: { card: HostCard; device: Device }) => {
  const phone = device === "phone";

  return (
    <div data-testid="public-page" className={`bg-[#f7f6f2] text-stone-900 ${phone ? "px-5 py-8" : "px-12 py-14"}`}>
      {card.isDemo && <DemoBadge />}
      <header className={phone ? "mt-5 mb-8" : "mt-6 mb-12 max-w-2xl"}>
        <h1 data-testid="public-title" className={`font-display font-semibold leading-tight ${phone ? "text-3xl" : "text-5xl"}`}>
          {card.title || "Без названия"}
        </h1>
        {card.city && (
          <p data-testid="public-city" className="mt-3 inline-flex items-center gap-1.5 text-sm text-emerald-800">
            <MapPin className="h-4 w-4" /> {card.city}
          </p>
        )}
        {card.description && (
          <p data-testid="public-description" className="mt-4 text-base leading-relaxed text-stone-600">
            {card.description}
          </p>
        )}
      </header>

      <div className={`grid gap-5 ${phone ? "grid-cols-1" : "grid-cols-2 xl:grid-cols-3"}`}>
        {card.apartments.map((apt, i) => (
          <article
            key={apt.id}
            data-testid={`public-apartment-${i}`}
            className="overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-[transform,box-shadow] hover:-translate-y-0.5 hover:shadow-lg"
          >
            <ApartmentPhoto url={apt.photoUrls.find((u) => u.trim()) ?? ""} alt={apt.title} className="aspect-[4/3] w-full" />
            <div className="p-5">
              <h3 data-testid={`public-apartment-${i}-title`} className="text-lg font-semibold">
                {apt.title || "Без названия"}
              </h3>
              {apt.description && <p className="mt-1.5 text-sm leading-relaxed text-stone-600">{apt.description}</p>}
              <div className="mt-4 flex items-baseline gap-1">
                <span data-testid={`public-apartment-${i}-price`} className="text-xl font-semibold text-emerald-800">
                  {formatPrice(apt.pricePerNight)}
                </span>
                <span className="text-sm text-stone-500">/ ночь</span>
              </div>
            </div>
          </article>
        ))}
      </div>
      {card.apartments.length === 0 && <p className="text-sm text-stone-500">Квартиры ещё не добавлены.</p>}
    </div>
  );
};
