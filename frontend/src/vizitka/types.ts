export interface Apartment {
  id: string;
  title: string;
  description: string;
  pricePerNight: number;
  photoUrl: string;
}

export interface HostCard {
  title: string;
  description: string;
  city: string;
  apartments: Apartment[];
  isDemo: boolean;
}

export type ViewMode = "editor" | "preview";
export type Device = "phone" | "desktop";
