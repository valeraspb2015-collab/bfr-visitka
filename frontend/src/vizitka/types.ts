export interface Apartment {
  id: string;
  title: string;
  description: string;
  pricePerNight: number;
  photoUrls: string[];
  amenities: string[];
}

export interface Contacts {
  telegram: string;
  whatsapp: string;
  max: string;
  phone: string;
}

export interface HostLocation {
  address: string;
  lat: string;
  lon: string;
}

export type TemplateId = "base" | "classic" | "cozy" | "premium" | "sea" | "minimal";

export interface HostCard {
  id?: string;
  slug?: string;
  published: boolean;
  amenities: string[];
  title: string;
  description: string;
  city: string;
  apartments: Apartment[];
  contacts: Contacts;
  location: HostLocation;
  templateId: TemplateId;
  isDemo: boolean;
}

export type ViewMode = "gallery" | "editor" | "preview";
export type Device = "phone" | "desktop";
