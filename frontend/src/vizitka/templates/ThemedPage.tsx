import React from "react";
import { MapPin } from "lucide-react";
import { Device, HostCard } from "../types";
import { DemoBadge } from "../components/DemoBadge";
import { TemplateTheme } from "./themes";
import { ThemedApartmentCard } from "./ThemedApartmentCard";
import { ContactButtons } from "./ContactButtons";
import { LocationSection } from "./LocationSection";
import { cleanList } from "../format";

interface Props {
  card: HostCard;
  theme: TemplateTheme;
  device: Device;
}

export const ThemedPage = ({ card, theme, device }: Props) => {
  const { c } = theme;
  const phone = device === "phone";
  const stack = theme.layout === "stack";
  const sticky = phone && theme.stickyContacts;
  const centered = theme.id === "premium" && !phone;

  return (
    <div data-testid={`themed-page-${theme.id}`} className={`relative min-h-full ${c.page}`}>
      <div className={`${phone ? "px-5 py-8" : "px-12 py-14"} ${stack && !phone ? "mx-auto max-w-3xl" : ""}`}>
        {card.isDemo && <DemoBadge />}
        <header className={`${phone ? "mt-5 mb-10" : "mt-8 mb-14"} ${centered ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}`}>
          {theme.id === "premium" && <div className={`mb-4 text-xs uppercase tracking-[0.35em] ${c.accent}`}>Апартаменты</div>}
          <h1
            data-testid="themed-title"
            className={`${c.display} ${c.title} leading-[1.1] ${phone ? (stack ? "text-4xl" : "text-3xl") : stack ? "text-6xl" : "text-5xl"}`}
          >
            {card.title || "Без названия"}
          </h1>
          {card.city && (
            <p data-testid="themed-city" className={`mt-4 inline-flex items-center gap-1.5 text-sm ${c.accent}`}>
              <MapPin className="h-4 w-4" /> {card.city}
            </p>
          )}
          {card.description && <p className={`mt-4 text-base leading-relaxed ${c.muted}`}>{card.description}</p>}
          {!sticky && (
            <div className={`mt-6 ${centered ? "flex justify-center" : ""}`}>
              <ContactButtons testId="themed-contacts" contacts={card.contacts} theme={theme} />
            </div>
          )}
        </header>

        {cleanList(card.amenities).length > 0 && (
          <section data-testid="themed-card-amenities" className="mb-12 max-w-2xl">
            <h2 className={`mb-4 ${c.sectionTitle}`}>Удобства</h2>
            <ul className="flex flex-wrap gap-1.5">
              {cleanList(card.amenities).map((a, i) => (
                <li key={`${a}-${i}`} className={`px-3 py-1.5 text-sm ${c.chip}`}>
                  {a}
                </li>
              ))}
            </ul>
          </section>
        )}

        <h2 className={`mb-5 ${c.sectionTitle}`}>Квартиры</h2>
        <div className={`grid ${stack ? "gap-12" : "gap-6"} ${phone || stack ? "grid-cols-1" : "grid-cols-2"}`}>
          {card.apartments.map((apt, i) => (
            <ThemedApartmentCard key={apt.id} apartment={apt} index={i} theme={theme} device={device} />
          ))}
        </div>
        {card.apartments.length === 0 && <p className={`text-sm ${c.muted}`}>Квартиры ещё не добавлены.</p>}

        <div className="mt-14">
          <LocationSection location={card.location} theme={theme} />
        </div>
      </div>
      {sticky && (
        <div className={`sticky bottom-0 px-3 py-3 ${c.stickyBar}`}>
          <ContactButtons testId="themed-contacts" contacts={card.contacts} theme={theme} compact />
        </div>
      )}
    </div>
  );
};
