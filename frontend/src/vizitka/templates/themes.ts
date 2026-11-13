import { TemplateId } from "../types";

export interface TemplateTheme {
  id: Exclude<TemplateId, "base">;
  name: string;
  hint: string;
  swatches: [string, string, string];
  layout: "grid" | "stack";
  stickyContacts?: boolean;
  c: {
    page: string;
    display: string;
    title: string;
    muted: string;
    accent: string;
    card: string;
    photo: string;
    chip: string;
    btn: string;
    btnGhost: string;
    sectionTitle: string;
    map: string;
    stickyBar: string;
  };
}

export const TEMPLATES: TemplateTheme[] = [
  {
    id: "classic",
    name: "Классика",
    hint: "Светлый и строгий — для бизнес-квартир",
    swatches: ["#ffffff", "#1f3a5f", "#0f172a"],
    layout: "grid",
    c: {
      page: "bg-white text-slate-900 font-classic-body",
      display: "font-classic-display",
      title: "font-semibold",
      muted: "text-slate-500",
      accent: "text-[#1f3a5f]",
      card: "border border-slate-200 bg-white rounded-md",
      photo: "rounded-t-md",
      chip: "border border-slate-200 text-slate-600 rounded-sm",
      btn: "bg-[#1f3a5f] text-white hover:bg-[#16304f] rounded-md",
      btnGhost: "border border-slate-300 text-slate-800 hover:bg-slate-50 rounded-md",
      sectionTitle: "text-xs uppercase tracking-[0.22em] text-slate-500",
      map: "rounded-md border border-slate-200",
      stickyBar: "",
    },
  },
  {
    id: "cozy",
    name: "Уют",
    hint: "Тёплые тона — для семей",
    swatches: ["#fbf3ea", "#c0632b", "#3b2a20"],
    layout: "grid",
    c: {
      page: "bg-[#fbf3ea] text-[#3b2a20] font-cozy-body",
      display: "font-cozy-display",
      title: "font-semibold",
      muted: "text-[#8a6a55]",
      accent: "text-[#c0632b]",
      card: "bg-[#fffaf4] rounded-3xl shadow-[0_10px_30px_rgba(120,70,30,0.08)]",
      photo: "rounded-t-3xl",
      chip: "bg-[#f3e2cf] text-[#7a4a2a] rounded-full",
      btn: "bg-[#c0632b] text-white hover:bg-[#a8551f] rounded-full",
      btnGhost: "bg-[#f3e2cf] text-[#7a4a2a] hover:bg-[#ecd5bc] rounded-full",
      sectionTitle: "font-cozy-display text-xl italic text-[#c0632b]",
      map: "rounded-3xl",
      stickyBar: "",
    },
  },
  {
    id: "premium",
    name: "Премиум",
    hint: "Тёмный с золотыми акцентами",
    swatches: ["#0e0e10", "#c9a45c", "#efe9dc"],
    layout: "grid",
    c: {
      page: "bg-[#0e0e10] text-[#efe9dc] font-premium-body",
      display: "font-premium-display",
      title: "font-medium",
      muted: "text-[#9a9384]",
      accent: "text-[#c9a45c]",
      card: "bg-[#17171a] border border-[#2a2a2e]",
      photo: "",
      chip: "border border-[#c9a45c]/30 text-[#d8c39a]",
      btn: "bg-[#c9a45c] text-[#0e0e10] hover:bg-[#d8b56d]",
      btnGhost: "border border-[#c9a45c]/50 text-[#c9a45c] hover:bg-[#c9a45c]/10",
      sectionTitle: "text-xs uppercase tracking-[0.3em] text-[#c9a45c]",
      map: "border border-[#2a2a2e] grayscale invert-[.88] contrast-[.9]",
      stickyBar: "",
    },
  },
  {
    id: "sea",
    name: "Море / Курорт",
    hint: "Светлый бирюзовый — для курортных городов",
    swatches: ["#effafa", "#14a3a8", "#0f3b46"],
    layout: "grid",
    c: {
      page: "bg-[#effafa] text-[#0f3b46] font-sea-body",
      display: "font-sea-display",
      title: "font-bold",
      muted: "text-[#4f7680]",
      accent: "text-[#0e8f94]",
      card: "bg-white rounded-3xl border border-[#cdeeee]",
      photo: "rounded-t-3xl",
      chip: "bg-[#dff5f4] text-[#0e6f73] rounded-full",
      btn: "bg-[#14a3a8] text-white hover:bg-[#0f8f94] rounded-2xl",
      btnGhost: "bg-white text-[#0e6f73] border border-[#bfe8e7] hover:bg-[#e6f7f7] rounded-2xl",
      sectionTitle: "font-sea-display text-lg font-bold text-[#0e8f94]",
      map: "rounded-3xl border border-[#cdeeee]",
      stickyBar: "",
    },
  },
  {
    id: "minimal",
    name: "Минимал",
    hint: "Чисто, крупные фото, сначала телефон",
    swatches: ["#ffffff", "#0a0a0a", "#e5e5e5"],
    layout: "stack",
    stickyContacts: true,
    c: {
      page: "bg-white text-neutral-950 font-minimal",
      display: "font-minimal",
      title: "font-extrabold tracking-tight",
      muted: "text-neutral-500",
      accent: "text-neutral-950",
      card: "",
      photo: "rounded-2xl",
      chip: "bg-neutral-100 text-neutral-700 rounded-full",
      btn: "bg-neutral-950 text-white hover:bg-neutral-800 rounded-full",
      btnGhost: "bg-neutral-100 border border-neutral-300 text-neutral-900 hover:bg-neutral-200 rounded-full",
      sectionTitle: "text-sm font-bold uppercase tracking-widest text-neutral-400",
      map: "rounded-2xl",
      stickyBar: "bg-white/90 backdrop-blur border-t border-neutral-200",
    },
  },
];

export const getTemplate = (id: TemplateId) => TEMPLATES.find((t) => t.id === id);

export const TEMPLATE_OPTIONS: { id: TemplateId; name: string; hint: string; swatches: string[] }[] = [
  { id: "base", name: "Базовый", hint: "Исходный светлый с зелёным акцентом", swatches: ["#f7f6f2", "#047857", "#1c1917"] },
  ...TEMPLATES,
];
