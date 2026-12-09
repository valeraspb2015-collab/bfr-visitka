import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { HostCard } from "../types";
import { cardsApi } from "../api/cards";
import { CardPage } from "../components/CardPage";
import { FullScreenLoader } from "../auth/RequireAuth";
import { NotFound } from "./NotFound";

const usePhone = () => {
  const query = "(max-width: 767px)";
  const [phone, setPhone] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setPhone(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return phone;
};

export default function PublicCardScreen() {
  const { slug = "" } = useParams();
  const [card, setCard] = useState<HostCard | null>(null);
  const [missing, setMissing] = useState(false);
  const phone = usePhone();

  useEffect(() => {
    cardsApi
      .publicBySlug(slug)
      .then((c) => {
        setCard(c);
        document.title = c.title || "Визитка";
      })
      .catch(() => setMissing(true));
  }, [slug]);

  if (missing) return <NotFound />;
  if (!card) return <FullScreenLoader />;
  return (
    <div data-testid="public-card-screen" className="min-h-screen [&>*]:min-h-screen">
      <CardPage card={card} device={phone ? "phone" : "desktop"} />
    </div>
  );
}
