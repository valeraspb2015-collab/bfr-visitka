export const formatPrice = (value: number) =>
  `${new Intl.NumberFormat("ru-RU").format(value || 0)} ₽`;

export const cleanList = (items: string[]) => items.map((s) => s.trim()).filter(Boolean);

export const uniqueList = (items: string[]) => Array.from(new Set(cleanList(items)));
