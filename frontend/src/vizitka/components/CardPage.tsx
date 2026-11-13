import React from "react";
import { Device, HostCard } from "../types";
import { getTemplate } from "../templates/themes";
import { ThemedPage } from "../templates/ThemedPage";
import { PublicPage } from "./PublicPage";

export const CardPage = ({ card, device }: { card: HostCard; device: Device }) => {
  const theme = getTemplate(card.templateId);
  return theme ? <ThemedPage card={card} theme={theme} device={device} /> : <PublicPage card={card} device={device} />;
};
