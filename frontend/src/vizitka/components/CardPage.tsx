import React from "react";
import { Device, HostCard } from "../types";
import { getTemplate } from "../templates/themes";
import { ThemedPage } from "../templates/ThemedPage";
import { PublicPage } from "./PublicPage";
import { uniqueList } from "../format";

export const CardPage = ({ card: raw, device }: { card: HostCard; device: Device }) => {
  const theme = getTemplate(raw.templateId);
  // Card-wide amenities are shown on every apartment.
  const card = { ...raw, apartments: raw.apartments.map((a) => ({ ...a, amenities: uniqueList([...a.amenities, ...raw.amenities]) })) };
  return theme ? <ThemedPage card={card} theme={theme} device={device} /> : <PublicPage card={card} device={device} />;
};
