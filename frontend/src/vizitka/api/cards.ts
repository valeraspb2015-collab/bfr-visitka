import { HostCard, TemplateId } from "../types";
import { cleanList } from "../format";
import { http } from "./client";

export interface ApiCard {
  id: string;
  slug: string;
  template: TemplateId;
  title: string;
  description: string;
  city: string;
  address: string;
  apartments: { id: string; title: string; description: string; price: number; photoUrls: string[]; amenities: string[] }[];
  amenities: string[];
  contacts: HostCard["contacts"];
  coords: { lat: number | null; lng: number | null };
  published: boolean;
  isDemo: boolean;
  updatedAt?: string;
}

const num = (s: string) => {
  const n = parseFloat(s.replace(",", "."));
  return Number.isFinite(n) ? n : null;
};

export const fromApi = (d: ApiCard): HostCard => ({
  id: d.id,
  slug: d.slug,
  published: d.published,
  templateId: d.template,
  title: d.title,
  description: d.description,
  city: d.city,
  isDemo: d.isDemo,
  amenities: d.amenities,
  contacts: d.contacts,
  location: { address: d.address, lat: d.coords.lat?.toString() ?? "", lon: d.coords.lng?.toString() ?? "" },
  apartments: d.apartments.map((a) => ({
    id: a.id,
    title: a.title,
    description: a.description,
    pricePerNight: a.price,
    photoUrls: a.photoUrls,
    amenities: a.amenities,
  })),
});

export const toApi = (c: HostCard) => ({
  template: c.templateId,
  title: c.title,
  description: c.description,
  city: c.city,
  address: c.location.address,
  coords: { lat: num(c.location.lat), lng: num(c.location.lon) },
  contacts: c.contacts,
  amenities: cleanList(c.amenities),
  published: c.published,
  isDemo: c.isDemo,
  apartments: c.apartments.map((a) => ({
    id: a.id,
    title: a.title,
    description: a.description,
    price: a.pricePerNight,
    photoUrls: cleanList(a.photoUrls),
    amenities: cleanList(a.amenities),
  })),
});

export const cardsApi = {
  mine: async () => (await http.get<ApiCard[]>("/cards/mine")).data,
  get: async (id: string) => fromApi((await http.get<ApiCard>(`/cards/${id}`)).data),
  create: async (c: HostCard) => fromApi((await http.post<ApiCard>("/cards", toApi(c))).data),
  update: async (id: string, c: HostCard) => fromApi((await http.put<ApiCard>(`/cards/${id}`, toApi(c))).data),
  remove: async (id: string) => http.delete(`/cards/${id}`),
  publicBySlug: async (slug: string) => fromApi({ ...(await http.get<ApiCard>(`/public/${slug}`)).data, id: "" }),
};

export const publicLink = (slug: string) => `${window.location.origin}/v/${slug}`;
