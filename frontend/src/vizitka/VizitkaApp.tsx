import React, { useState } from "react";
import { Eye, PencilLine } from "lucide-react";
import { Device, ViewMode } from "./types";
import { useHostCard } from "./useHostCard";
import { EditorPanel } from "./components/EditorPanel";
import { PreviewPanel } from "./components/PreviewPanel";
import { SegmentedControl } from "./components/SegmentedControl";
import { DemoBadge } from "./components/DemoBadge";

export default function VizitkaApp() {
  const { card, setCard, reset } = useHostCard();
  const [mode, setMode] = useState<ViewMode>("editor");
  const [device, setDevice] = useState<Device>("phone");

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
              { value: "editor", label: "Редактор", icon: PencilLine, testId: "mode-editor-button" },
              { value: "preview", label: "Предпросмотр", icon: Eye, testId: "mode-preview-button" },
            ]}
          />
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        {mode === "editor" ? (
          <>
            {card.isDemo && (
              <div className="mx-auto mb-6 max-w-3xl">
                <DemoBadge />
              </div>
            )}
            <EditorPanel card={card} onChange={setCard} onReset={reset} />
          </>
        ) : (
          <PreviewPanel card={card} device={device} onDeviceChange={setDevice} />
        )}
      </main>
    </div>
  );
}
