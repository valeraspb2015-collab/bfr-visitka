import React, { useEffect, useRef, useState } from "react";
import { HostCard } from "../types";
import { CardPage } from "./CardPage";

const RENDER_WIDTH = 1200;

// Live, scaled-down render of the card page; non-interactive, map omitted.
export const TemplateThumbnail = ({ card }: { card: HostCard }) => {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.3);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / RENDER_WIDTH));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const thumbCard = { ...card, location: { ...card.location, lat: "", lon: "" } };

  return (
    <div ref={box} aria-hidden inert className="pointer-events-none relative aspect-[4/3] select-none overflow-hidden bg-stone-100">
      <div className="absolute left-0 top-0 origin-top-left" style={{ width: RENDER_WIDTH, transform: `scale(${scale})` }}>
        <CardPage card={thumbCard} device="desktop" />
      </div>
    </div>
  );
};
