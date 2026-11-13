import React from "react";
import { Monitor, Smartphone } from "lucide-react";
import { Device, HostCard } from "../types";
import { PublicPage } from "./PublicPage";
import { SegmentedControl } from "./SegmentedControl";
import { ThemedPage } from "../templates/ThemedPage";
import { getTemplate } from "../templates/themes";

interface Props {
  card: HostCard;
  device: Device;
  onDeviceChange: (device: Device) => void;
}

const CardPage = ({ card, device }: { card: HostCard; device: Device }) => {
  const theme = getTemplate(card.templateId);
  return theme ? <ThemedPage card={card} theme={theme} device={device} /> : <PublicPage card={card} device={device} />;
};

export const PreviewPanel = ({ card, device, onDeviceChange }: Props) => (
  <div data-testid="preview-panel">
    <div className="mb-6 flex justify-center">
      <SegmentedControl<Device>
        value={device}
        onChange={onDeviceChange}
        options={[
          { value: "phone", label: "Телефон", icon: Smartphone, testId: "device-phone-button" },
          { value: "desktop", label: "Компьютер", icon: Monitor, testId: "device-desktop-button" },
        ]}
      />
    </div>
    {device === "phone" ? (
      <div
        data-testid="phone-frame"
        className="mx-auto w-full max-w-[390px] overflow-hidden rounded-[2.5rem] border-[10px] border-stone-900 bg-stone-900 shadow-2xl"
      >
        <div className="h-[720px] overflow-y-auto rounded-[1.8rem] bg-[#f7f6f2]">
          <CardPage card={card} device="phone" />
        </div>
      </div>
    ) : (
      <div data-testid="desktop-frame" className="mx-auto max-w-6xl overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xl">
        <div className="flex items-center gap-1.5 border-b border-stone-200 bg-stone-50 px-4 py-3">
          <span className="h-2.5 w-2.5 rounded-full bg-stone-300" />
          <span className="h-2.5 w-2.5 rounded-full bg-stone-300" />
          <span className="h-2.5 w-2.5 rounded-full bg-stone-300" />
          <span className="ml-3 truncate text-xs text-stone-400">предпросмотр · визитка не опубликована</span>
        </div>
        <div className="overflow-x-auto">
          <div className="min-w-[960px]">
            <CardPage card={card} device="desktop" />
          </div>
        </div>
      </div>
    )}
  </div>
);
