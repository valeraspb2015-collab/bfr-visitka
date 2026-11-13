import React, { useState } from "react";
import { Eye, LayoutGrid, PencilLine } from "lucide-react";
import { Device, ViewMode } from "./types";
import { useHostCard } from "./useHostCard";
import { EditorPanel } from "./components/EditorPanel";
import { PreviewPanel } from "./components/PreviewPanel";
import { SegmentedControl } from "./components/SegmentedControl";
import { DemoBadge } from "./components/DemoBadge";
import { TemplateGallery } from "./components/TemplateGallery";
import { TemplateId } from "./types";

export default function VizitkaApp() {
  const { card, setCard, reset } = useHostCard();
  const [mode, setMode] = useState<ViewMode>("editor");
  const [device, setDevice] = useState<Device>("phone");

  const chooseTemplate = (templateId: TemplateId) => {
    setCard({ ...card, templateId });
    setMode("editor");
    window.scrollTo({ top: 0 });
  };

  return (
    <div className="min-h-screen bg-[#f3f2ee] font-body">
      <header className="sticky top-0 z-10 border-b border-stone-200 bg-[#f3f2ee]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div>
            <div className="font-display text-sm font-semibold text-stone-900">Визитка хозяина BFR</div>
            <div className="text-xs text-stone-500">Прототип конструктора · изменения сохраняются в этом браузере</div>
          </div>
          <SegmentedControl<ViewMode>
            value={mode}
            onChange={setMode}
            options={[
              { value: "gallery", label: "Шаблоны", icon: LayoutGrid, testId: "mode-gallery-button" },
              { value: "editor", label: "Редактор", icon: PencilLine, testId: "mode-editor-button" },
              { value: "preview", label: "Предпросмотр", icon: Eye, testId: "mode-preview-button" },
            ]}
          />
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        {mode === "gallery" ? (
          <TemplateGallery card={card} onChoose={chooseTemplate} />
        ) : mode === "editor" ? (
          <>
            {card.isDemo && (
              <div className="mx-auto mb-6 max-w-3xl">
                <DemoBadge />
              </div>
            )}
            <EditorPanel card={card} onChange={setCard} onReset={reset} onOpenGallery={() => setMode("gallery")} />
          </>
        ) : (
          <PreviewPanel card={card} device={device} onDeviceChange={setDevice} />
        )}
      </main>
    </div>
  );
}
