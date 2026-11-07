import React from "react";
import { FlaskConical } from "lucide-react";

export const DemoBadge = () => (
  <span
    data-testid="demo-badge"
    className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800"
  >
    <FlaskConical className="h-3.5 w-3.5" /> Демонстрационные данные — вымышлены
  </span>
);
