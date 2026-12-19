import type { ContactStatus } from "../../api/types";
import { STATUS_LABEL, STATUS_STYLE } from "./status";

export function StatusBadge({ status }: { status: ContactStatus }) {
  return (
    <span
      className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${STATUS_STYLE[status]}`}
    >
      {STATUS_LABEL[status]}
    </span>
  );
}
