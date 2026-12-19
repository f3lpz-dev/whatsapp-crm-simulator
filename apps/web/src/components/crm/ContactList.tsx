import type { ContactListItem } from "../../api/types";
import { formatShortDateTime } from "../../lib/format";
import { StatusBadge } from "./StatusBadge";

type Props = {
  contacts: ContactListItem[];
  loading: boolean;
  error: string | null;
  selectedId: string | null;
  onSelect: (id: string) => void;
  onRetry: () => void;
};

export function ContactList({
  contacts,
  loading,
  error,
  selectedId,
  onSelect,
  onRetry,
}: Props) {
  // A ordem dos estados importa: com a API fora, mostra o erro, e não a lista vazia
  if (loading && contacts.length === 0) {
    return <p className="p-4 text-sm text-gray-500">Carregando contatos…</p>;
  }

  if (error && contacts.length === 0) {
    return (
      <div role="alert" className="space-y-2 p-4 text-sm">
        <p className="text-red-800">{error}</p>
        <button type="button" onClick={onRetry} className="underline">
          Tentar de novo
        </button>
      </div>
    );
  }

  if (contacts.length === 0) {
    return (
      <div className="p-6 text-center text-sm text-gray-600">
        <p className="font-semibold">Nenhuma mensagem recebida ainda</p>
        <p className="mt-1">
          Os contatos aparecem aqui quando alguém escrever pelo WhatsApp.
        </p>
      </div>
    );
  }

  return (
    <ul className="divide-y divide-gray-100">
      {contacts.map((contact) => {
        const selected = contact.id === selectedId;
        const last = contact.last_message;

        return (
          <li key={contact.id}>
            <button
              type="button"
              onClick={() => onSelect(contact.id)}
              aria-current={selected ? "true" : undefined}
              className={`block w-full border-l-4 px-4 py-3 text-left hover:bg-gray-50 focus-visible:bg-gray-50 focus-visible:outline-none ${
                selected
                  ? "border-emerald-600 bg-emerald-50 hover:bg-emerald-50"
                  : "border-transparent"
              }`}
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="truncate font-semibold text-gray-900">
                  {contact.name}
                </span>
                {last && (
                  <time
                    dateTime={last.created_at}
                    className="shrink-0 text-xs text-gray-500"
                  >
                    {formatShortDateTime(last.created_at)}
                  </time>
                )}
              </div>
              <div className="mt-0.5 flex items-center justify-between gap-2">
                <span className="text-xs text-gray-500">{contact.phone}</span>
                <StatusBadge status={contact.status} />
              </div>
              {/* truncate: prévia longa termina em reticências */}
              <p className="mt-1 truncate text-sm text-gray-600">
                {last
                  ? `${last.direction === "OUTBOUND" ? "Você: " : ""}${last.content}`
                  : "Sem mensagens"}
              </p>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
