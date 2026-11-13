import React from "react";
import { ExternalLink, MapPin } from "lucide-react";
import { HostLocation } from "../types";
import { osmEmbedUrl, osmLinkUrl } from "../links";
import { TemplateTheme } from "./themes";

export const LocationSection = ({ location, theme }: { location: HostLocation; theme: TemplateTheme }) => {
  const embed = osmEmbedUrl(location);
  if (!location.address && !embed) return null;

  return (
    <section data-testid="themed-location">
      <h2 className={`mb-4 ${theme.c.sectionTitle}`}>Адрес</h2>
      {location.address && (
        <p data-testid="themed-address" className="mb-4 flex items-start gap-2 text-base">
          <MapPin className={`mt-0.5 h-4 w-4 shrink-0 ${theme.c.accent}`} /> {location.address}
        </p>
      )}
      {embed && (
        <>
          <iframe
            data-testid="themed-map"
            title="Карта"
            src={embed}
            loading="lazy"
            className={`h-64 w-full ${theme.c.map}`}
          />
          <a
            data-testid="themed-map-link"
            href={osmLinkUrl(location)}
            target="_blank"
            rel="noopener noreferrer"
            className={`mt-2 inline-flex items-center gap-1 text-sm underline-offset-4 hover:underline ${theme.c.accent}`}
          >
            Открыть на карте <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </>
      )}
    </section>
  );
};
