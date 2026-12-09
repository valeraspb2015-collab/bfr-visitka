import React, { useEffect, useState } from "react";
import { ImageOff } from "lucide-react";
import { assetUrl } from "../api/client";

export const ApartmentPhoto = ({ url, alt, className = "" }: { url: string; alt: string; className?: string }) => {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [url]);

  if (!url || failed) {
    return (
      <div className={`flex items-center justify-center bg-stone-100 text-stone-400 ${className}`}>
        <ImageOff className="h-6 w-6" />
      </div>
    );
  }
  return <img src={assetUrl(url)} alt={alt} onError={() => setFailed(true)} className={`object-cover ${className}`} />;
};
