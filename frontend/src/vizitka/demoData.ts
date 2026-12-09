import { Apartment, HostCard } from "./types";

const img = (id: string) => `https://images.unsplash.com/${id}?crop=entropy&cs=srgb&fm=jpg&q=80&w=1200`;

export const DEMO_HOST_CARD: HostCard = {
  title: "Демо-хозяин Иван Примеров",
  description:
    "Вымышленный хозяин для демонстрации конструктора. Уютные квартиры в тихом центре, чистое бельё и быстрый заезд.",
  city: "Зеленоград-на-Море (вымышленный)",
  isDemo: true,
  published: false,
  amenities: ["Бесконтактное заселение"],
  templateId: "base",
  contacts: {
    telegram: "demo_host_example",
    whatsapp: "+7 000 000-00-00",
    max: "https://max.ru/",
    phone: "+7 000 000-00-00",
  },
  location: {
    address: "ул. Примерная, 1 (вымышленный адрес)",
    lat: "43.5855",
    lon: "39.7231",
  },
  apartments: [
    {
      id: "demo-1",
      title: "Студия у парка",
      description: "Светлая студия на 2 гостей: кухня, рабочее место и вид на парк.",
      pricePerNight: 3500,
      photoUrls: [
        img("photo-1613575831056-0acd5da8f085"),
        img("photo-1630699375019-c334927264df"),
        img("photo-1689043528099-2ba014dd7c64"),
      ],
      amenities: ["Wi-Fi", "Кухня", "Рабочее место", "Стиральная машина"],
    },
    {
      id: "demo-2",
      title: "Двухкомнатная с балконом",
      description: "Просторная квартира на 4 гостей с большим диваном и солнечным балконом.",
      pricePerNight: 5200,
      photoUrls: [
        img("photo-1665249934445-1de680641f50"),
        img("photo-1560448075-57d0285fc59b"),
        img("photo-1738168246881-40f35f8aba0a"),
      ],
      amenities: ["Wi-Fi", "Балкон", "Кондиционер", "Детская кроватка", "Парковка"],
    },
  ],
};

export const createEmptyApartment = (): Apartment => ({
  id: `apt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
  title: "Новая квартира",
  description: "",
  pricePerNight: 0,
  photoUrls: [],
  amenities: [],
});

export const EMPTY_HOST_CARD: HostCard = {
  title: "Моя визитка",
  description: "",
  city: "",
  isDemo: false,
  published: false,
  amenities: [],
  templateId: "base",
  contacts: { telegram: "", whatsapp: "", max: "", phone: "" },
  location: { address: "", lat: "", lon: "" },
  apartments: [],
};
