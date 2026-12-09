import React, { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Eye, LayoutGrid, Loader2, PencilLine } from "lucide-react";
import { Device, HostCard, TemplateId, ViewMode } from "../types";
import { DEMO_HOST_CARD } from "../demoData";
import { useCardEditor } from "../useCardEditor";
import { AppHeader } from "../components/AppHeader";
import { EditorPanel } from "../components/EditorPanel";
import { PreviewPanel } from "../components/PreviewPanel";
import { SegmentedControl } from "../components/SegmentedControl";
import { DemoBadge } from "../components/DemoBadge";
import { TemplateGallery } from "../components/TemplateGallery";
import { SaveBar } from "../components/SaveBar";
import { NotFound } from "./NotFound";

export default function EditorScreen() {
  const { id = "" } = useParams();
  const { card, setCard, dirty, saving, error, save, savedAt, notFound } = useCardEditor(id);
  const [mode, setMode] = useState<ViewMode>("editor");
  const [device, setDevice] = useState<Device>("phone");

  if (notFound) return <NotFound />;

  const update = (next: HostCard) => setCard(next);
  const chooseTemplate = (templateId: TemplateId) => {
    if (card) update({ ...card, templateId });
    setMode("editor");
    window.scrollTo({ top: 0 });
  };
  const fillDemo = () => card && update({ ...DEMO_HOST_CARD, id: card.id, slug: card.slug, published: card.published });

  return (
    <div className="min-h-screen bg-[#f3f2ee] font-body">
      <AppHeader>
        <SegmentedControl<ViewMode>
          value={mode}
          onChange={setMode}
          options={[
            { value: "gallery", label: "Шаблоны", icon: LayoutGrid, testId: "mode-gallery-button" },
            { value: "editor", label: "Редактор", icon: PencilLine, testId: "mode-editor-button" },
            { value: "preview", label: "Предпросмотр", icon: Eye, testId: "mode-preview-button" },
          ]}
        />
      </AppHeader>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <Link to="/" data-testid="back-to-cards-link" className="mb-6 inline-flex items-center gap-1.5 text-sm text-stone-500 hover:text-stone-900">
          <ArrowLeft className="h-4 w-4" /> Мои визитки
        </Link>
        {!card ? (
          error ? <p className="text-sm text-red-700">{error}</p> : <Loader2 className="h-6 w-6 animate-spin text-emerald-700" />
        ) : (
          <>
            <SaveBar
              card={card}
              dirty={dirty}
              saving={saving}
              error={error}
              savedAt={savedAt}
              onSave={save}
              onTogglePublished={(published) => update({ ...card, published })}
            />
            {mode === "gallery" ? (
              <TemplateGallery card={card} onChoose={chooseTemplate} />
            ) : mode === "editor" ? (
              <>
                {card.isDemo && (
                  <div className="mx-auto mb-6 max-w-3xl">
                    <DemoBadge />
                  </div>
                )}
                <EditorPanel card={card} onChange={update} onReset={fillDemo} onOpenGallery={() => setMode("gallery")} />
              </>
            ) : (
              <PreviewPanel card={card} device={device} onDeviceChange={setDevice} />
            )}
          </>
        )}
      </main>
    </div>
  );
}
