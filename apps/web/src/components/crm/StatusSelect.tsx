import { useState } from "react";
import type { ContactStatus } from "../../api/types";
import { STATUS_LABEL, STATUS_OPTIONS, STATUS_STYLE } from "./status";

type Props = {
  status: ContactStatus;
  // Deve lançar erro se a API recusar; quem chama volta o valor anterior
  onChange: (status: ContactStatus) => Promise<void>;
};

// <select> nativo: já funciona com teclado (Tab, setas e Enter)
export function StatusSelect({ status, onChange }: Props) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleChange(newStatus: ContactStatus) {
    setSaving(true);
    setError(null);
    try {
      await onChange(newStatus);
    } catch (err) {
      setError(
        err instanceof Error
          ? `Não foi possível mudar o status. ${err.message}`
          : "Não foi possível mudar o status.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
        Status
        <select
          value={status}
          disabled={saving}
          onChange={(event) =>
            handleChange(event.target.value as ContactStatus)
          }
          className={`rounded-md border px-2 py-1 text-sm font-semibold disabled:opacity-60 ${STATUS_STYLE[status]}`}
        >
          {/* A tela mostra em português, mas o value é o que a API espera */}
          {STATUS_OPTIONS.map((option) => (
            <option
              key={option}
              value={option}
              className="bg-white text-gray-900"
            >
              {STATUS_LABEL[option]}
            </option>
          ))}
        </select>
      </label>
      {error && (
        <p role="alert" className="max-w-xs text-right text-xs text-red-800">
          {error}
        </p>
      )}
    </div>
  );
}
