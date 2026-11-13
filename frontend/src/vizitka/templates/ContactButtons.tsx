import React from "react";
import { MessageCircle, MessageSquare, Phone, Send } from "lucide-react";
import { Contacts } from "../types";
import { contactLinks } from "../links";
import { TemplateTheme } from "./themes";

const ICONS = { telegram: Send, whatsapp: MessageCircle, max: MessageSquare, phone: Phone };

interface Props {
  contacts: Contacts;
  theme: TemplateTheme;
  compact?: boolean;
  testId: string;
}

export const ContactButtons = ({ contacts, theme, compact, testId }: Props) => {
  const links = contactLinks(contacts);
  if (links.length === 0) return null;

  return (
    <div
      data-testid={testId}
      className={`grid gap-2 ${compact ? "" : "grid-cols-2 sm:flex sm:flex-wrap"}`}
      style={compact ? { gridTemplateColumns: `repeat(${links.length}, minmax(0, 1fr))` } : undefined}
    >
      {links.map(({ key, label, href }, idx) => {
        const Icon = ICONS[key];
        return (
          <a
            key={key}
            data-testid={`${testId}-${key}`}
            href={href}
            target={key === "phone" ? undefined : "_blank"}
            rel="noopener noreferrer"
            className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium transition-[background-color,transform] active:scale-95 ${
              idx === 0 ? theme.c.btn : theme.c.btnGhost
            } ${compact ? "flex-col gap-1 px-1 py-2 text-[11px]" : ""}`}
          >
            <Icon className="h-4 w-4" /> {label}
          </a>
        );
      })}
    </div>
  );
};
