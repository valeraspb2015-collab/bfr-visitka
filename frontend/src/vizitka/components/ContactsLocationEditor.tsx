import React from "react";
import { Contacts, HostLocation } from "../types";
import { Field } from "./Field";

const Section = ({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) => (
  <section className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6">
    <h2 className="mb-1 font-display text-base font-semibold text-stone-900 md:text-lg">{title}</h2>
    {hint && <p className="mb-5 text-sm text-stone-500">{hint}</p>}
    <div className="grid gap-4 sm:grid-cols-2">{children}</div>
  </section>
);

export const ContactsEditor = ({ value, onChange }: { value: Contacts; onChange: (c: Contacts) => void }) => {
  const set = (key: keyof Contacts) => (v: string) => onChange({ ...value, [key]: v });
  return (
    <Section title="Кнопки связи" hint="Пустое поле — кнопка не показывается. Используются в новых шаблонах.">
      <Field label="Telegram (имя пользователя)" testId="contact-telegram-input" value={value.telegram} placeholder="username" onChange={set("telegram")} />
      <Field label="WhatsApp (номер)" testId="contact-whatsapp-input" value={value.whatsapp} placeholder="+7 …" onChange={set("whatsapp")} />
      <Field label="Макс (ссылка)" testId="contact-max-input" value={value.max} placeholder="https://max.ru/…" onChange={set("max")} />
      <Field label="Телефон" testId="contact-phone-input" value={value.phone} placeholder="+7 …" onChange={set("phone")} />
    </Section>
  );
};

export const LocationEditor = ({ value, onChange }: { value: HostLocation; onChange: (l: HostLocation) => void }) => {
  const set = (key: keyof HostLocation) => (v: string) => onChange({ ...value, [key]: v });
  return (
    <Section title="Адрес и карта" hint="Карта строится по координатам (их можно скопировать с любой карты).">
      <div className="sm:col-span-2">
        <Field label="Адрес" testId="location-address-input" value={value.address} onChange={set("address")} />
      </div>
      <Field label="Широта" testId="location-lat-input" value={value.lat} placeholder="43.5855" onChange={set("lat")} />
      <Field label="Долгота" testId="location-lon-input" value={value.lon} placeholder="39.7231" onChange={set("lon")} />
    </Section>
  );
};
