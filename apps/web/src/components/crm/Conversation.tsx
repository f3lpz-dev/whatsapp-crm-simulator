import { useEffect, useRef, useState } from "react";
import { getContactMessages } from "../../api/client";
import type { ContactListItem, Message } from "../../api/types";
import { MessageBubble } from "../MessageBubble";

type Props = {
  contact: ContactListItem;
};

// O CrmPage usa key={contact.id}: trocar de contato monta uma conversa nova,
// com o state zerado.
export function Conversation({ contact }: Props) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Ao trocar rápido de contato, a limpeza cancela a busca anterior.
    // Assim a resposta atrasada de um contato não sobrescreve a do outro.
    const controller = new AbortController();

    getContactMessages(contact.id, controller.signal)
      .then((data) => {
        setMessages(data);
        setError(null);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setError(
          err instanceof Error ? err.message : "Erro ao carregar a conversa",
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [contact.id]);

  // Abre na última mensagem
  useEffect(() => {
    const box = scrollRef.current;
    if (box) box.scrollTop = box.scrollHeight;
  }, [messages.length]);

  return (
    <section
      aria-label={`Conversa com ${contact.name}`}
      className="flex min-h-0 flex-1 flex-col"
    >
      <header className="flex items-center justify-between gap-4 border-b border-gray-200 bg-white px-6 py-3">
        <div className="min-w-0">
          <h2 className="truncate font-semibold text-gray-900">
            {contact.name}
          </h2>
          <p className="text-xs text-gray-500">{contact.phone}</p>
        </div>
      </header>

      <div
        ref={scrollRef}
        className="flex-1 space-y-2 overflow-y-auto bg-[#efeae2] px-6 py-4"
      >
        {loading ? (
          <p className="text-center text-sm text-gray-600">
            Carregando conversa…
          </p>
        ) : error ? (
          <p role="alert" className="text-center text-sm text-red-800">
            {error}
          </p>
        ) : messages.length === 0 ? (
          <p className="text-center text-sm text-gray-600">
            Nenhuma mensagem nesta conversa.
          </p>
        ) : (
          // No CRM os lados são invertidos: quem "envia" é o atendente
          messages.map((message) => (
            <MessageBubble
              key={message.id}
              content={message.content}
              createdAt={message.created_at}
              side={message.direction === "OUTBOUND" ? "mine" : "theirs"}
              label={
                message.direction === "OUTBOUND"
                  ? "Você (atendente)"
                  : "Cliente"
              }
            />
          ))
        )}
      </div>
    </section>
  );
}
