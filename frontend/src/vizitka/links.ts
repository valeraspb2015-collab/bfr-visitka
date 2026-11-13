import { Contacts, HostLocation } from "./types";

const digits = (s: string) => s.replace(/\D/g, "");
const intl = (s: string) => {
  const d = digits(s);
  return d.length === 11 && d.startsWith("8") ? `7${d.slice(1)}` : d;
};

export const contactLinks = (c: Contacts) =>
  [
    { key: "telegram", label: "Telegram", href: c.telegram ? `https://t.me/${c.telegram.trim().replace(/^(https?:\/\/)?(t\.me\/)?@?/, "")}` : "" },
    { key: "whatsapp", label: "WhatsApp", href: intl(c.whatsapp) ? `https://wa.me/${intl(c.whatsapp)}` : "" },
    { key: "max", label: "Макс", href: c.max ? (/^https?:\/\//.test(c.max) ? c.max : `https://${c.max}`) : "" },
    { key: "phone", label: "Позвонить", href: intl(c.phone) ? `tel:+${intl(c.phone)}` : "" },
  ].filter((l) => l.href) as { key: "telegram" | "whatsapp" | "max" | "phone"; label: string; href: string }[];

const coords = (loc: HostLocation) => {
  const lat = parseFloat(loc.lat.replace(",", "."));
  const lon = parseFloat(loc.lon.replace(",", "."));
  return Number.isFinite(lat) && Number.isFinite(lon) ? { lat, lon } : null;
};

export const osmEmbedUrl = (loc: HostLocation) => {
  const c = coords(loc);
  if (!c) return "";
  const bbox = [c.lon - 0.01, c.lat - 0.006, c.lon + 0.01, c.lat + 0.006].join(",");
  return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${c.lat},${c.lon}`;
};

export const osmLinkUrl = (loc: HostLocation) => {
  const c = coords(loc);
  return c ? `https://www.openstreetmap.org/?mlat=${c.lat}&mlon=${c.lon}#map=16/${c.lat}/${c.lon}` : "";
};
