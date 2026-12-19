import type { ContactStatus } from "../../api/types";

// Único lugar com a tradução e o visual de cada status.
// A lista e o seletor usam os mesmos valores.
export const STATUS_OPTIONS: ContactStatus[] = ["NEW", "IN_PROGRESS", "CLOSED"];

export const STATUS_LABEL: Record<ContactStatus, string> = {
  NEW: "Novo",
  IN_PROGRESS: "Em atendimento",
  CLOSED: "Fechado",
};

export const STATUS_STYLE: Record<ContactStatus, string> = {
  NEW: "border-blue-600 bg-blue-600 text-white",
  IN_PROGRESS: "border-amber-500 bg-amber-100 text-amber-900",
  CLOSED: "border-dashed border-gray-400 bg-white text-gray-600",
};
