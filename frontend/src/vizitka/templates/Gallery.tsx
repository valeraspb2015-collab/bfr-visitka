import React, { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ApartmentPhoto } from "../components/ApartmentPhoto";

interface Props {
  photos: string[];
  alt: string;
  className: string;
  testId: string;
}

export const Gallery = ({ photos, alt, className, testId }: Props) => {
  const [i, setI] = useState(0);
  const count = photos.length;
  useEffect(() => {
    if (i >= count) setI(0);
  }, [count, i]);

  const go = (d: number) => setI((prev) => (prev + d + count) % count);
  const arrow =
    "absolute top-1/2 -translate-y-1/2 rounded-full bg-white/85 p-1.5 text-neutral-900 shadow transition-[background-color,transform] hover:bg-white active:scale-90";

  return (
    <div data-testid={testId} className={`relative overflow-hidden ${className}`}>
      <ApartmentPhoto url={photos[i] ?? ""} alt={alt} className="h-full w-full" />
      {count > 1 && (
        <>
          <button data-testid={`${testId}-prev`} aria-label="Предыдущее фото" onClick={() => go(-1)} className={`${arrow} left-3`}>
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button data-testid={`${testId}-next`} aria-label="Следующее фото" onClick={() => go(1)} className={`${arrow} right-3`}>
            <ChevronRight className="h-4 w-4" />
          </button>
          <span data-testid={`${testId}-counter`} className="absolute bottom-3 right-3 rounded-full bg-black/55 px-2.5 py-0.5 text-xs text-white">
            {Math.min(i, count - 1) + 1} / {count}
          </span>
        </>
      )}
    </div>
  );
};
