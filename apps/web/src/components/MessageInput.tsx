import type { FormEvent } from "react";

type Props = {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  sending: boolean;
  placeholder?: string;
};

// Campo de texto + botão. O texto fica com quem usa o componente, assim ele
// continua no campo se o envio falhar.
export function MessageInput({
  value,
  onChange,
  onSend,
  sending,
  placeholder = "Digite uma mensagem",
}: Props) {
  const disabled = sending || value.trim() === "";

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    // O formulário já envia com Enter
    event.preventDefault();
    if (!disabled) onSend();
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label="Mensagem"
        className="min-w-0 flex-1 rounded-full border border-gray-300 bg-white px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-300"
      />
      <button
        type="submit"
        disabled={disabled}
        className="rounded-full bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-gray-300 disabled:text-gray-500"
      >
        {sending ? "Enviando…" : "Enviar"}
      </button>
    </form>
  );
}
