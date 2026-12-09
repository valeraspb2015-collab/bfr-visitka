import React from "react";
import { Apartment, Device } from "../types";
import { cleanList, formatPrice } from "../format";
import { Gallery } from "./Gallery";
import { TemplateTheme } from "./themes";

interface Props {
  apartment: Apartment;
  index: number;
  theme: TemplateTheme;
  device: Device;
}

export const ThemedApartmentCard = ({ apartment, index, theme, device }: Props) => {
  const { c } = theme;
  const big = theme.layout === "stack";
  const amenities = cleanList(apartment.amenities);
  const t = `themed-apartment-${index}`;

  return (
    <article data-testid={t} className={`overflow-hidden ${c.card}`}>
      <Gallery
        testId={`${t}-gallery`}
        photos={cleanList(apartment.photoUrls)}
        alt={apartment.title}
        className={`${c.photo} ${big ? (device === "phone" ? "aspect-[4/5]" : "aspect-[16/9]") : "aspect-[4/3]"}`}
      />
      <div className={big ? "pt-5 pb-2" : "p-5 sm:p-6"}>
        <h3 data-testid={`${t}-title`} className={`${c.display} ${c.title} ${big ? "text-2xl" : "text-xl"}`}>
          {apartment.title || "Без названия"}
        </h3>
        {apartment.description && <p className={`mt-2 text-sm leading-relaxed ${c.muted}`}>{apartment.description}</p>}
        {amenities.length > 0 && (
          <ul data-testid={`${t}-amenities`} className="mt-4 flex flex-wrap gap-1.5">
            {amenities.map((a, idx) => (
              <li key={`${a}-${idx}`} className={`px-2.5 py-1 text-xs ${c.chip}`}>
                {a}
              </li>
            ))}
          </ul>
        )}
        {apartment.pricePerNight > 0 && (
          <p data-testid={`${t}-price`} className={`mt-5 text-lg font-semibold ${c.accent}`}>
            {formatPrice(apartment.pricePerNight)} <span className={`text-sm font-normal ${c.muted}`}>/ ночь</span>
          </p>
        )}
      </div>
    </article>
  );
};
