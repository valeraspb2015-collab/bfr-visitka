import { Apartment, HostCard } from "./types";

export const DEMO_HOST_CARD: HostCard = {
  title: "Демо-хозяин Иван Примеров",
  description:
    "Вымышленный хозяин для демонстрации конструктора. Уютные квартиры в тихом центре, чистое бельё и быстрый заезд.",
  city: "Зеленоград-на-Море (вымышленный)",
  isDemo: true,
  apartments: [
    {
      id: "demo-1",
      title: "Студия у парка",
      description: "Светлая студия на 2 гостей: кухня, рабочее место и вид на парк.",
      pricePerNight: 3500,
      photoUrl:
        "https://images.unsplash.com/photo-1613575831056-0acd5da8f085?crop=entropy&cs=srgb&fm=jpg&q=80&w=1200",
    },
    {
      id: "demo-2",
      title: "Двухкомнатная с балконом",
      description: "Просторная квартира на 4 гостей с большим диваном и солнечным балконом.",
      pricePerNight: 5200,
      photoUrl:
        "https://images.unsplash.com/photo-1665249934445-1de680641f50?crop=entropy&cs=srgb&fm=jpg&q=80&w=1200",
    },
  ],
};

export const createEmptyApartment = (): Apartment => ({
  id: `apt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
  title: "Новая квартира",
  description: "",
  pricePerNight: 0,
  photoUrl: "",
});
