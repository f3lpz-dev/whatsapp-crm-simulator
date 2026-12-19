import { useEffect, useRef, useState } from "react";
import { getContactMessages, replyToContact } from "../../api/client";
import type { ContactListItem, ContactStatus, Message } from "../../api/types";
import { MessageBubble } from "../MessageBubble";
import { MessageInput } from "../MessageInput";
import { StatusSelect } from "./StatusSelect";

type Props = {
  contact: ContactListItem;
  onReplied: (message: Message) => void;
  onStatusChange: (status: ContactStatus) => Promise<void>;
};

// O CrmPage usa key={contact.id}: trocar de contato monta uma conversa nova,
// com o state zerado.
export function Conversation({ contact, onReplied, onStatusChange }: Props) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Campo de resposta. Como a conversa é recriada a cada contato (key),
  // o texto digitado nunca vai para a pessoa errada.
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const sendingRef = useRef(false);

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

  async function handleSend() {
    if (sendingRef.current || text.trim() === "") return;
    sendingRef.current = true;
    setSending(true);
    setSendError(null);

    try {
      const message = await replyToContact(contact.id, text);
      setMessages((current) =>
        current.some((item) => item.id === message.id)
          ? current
          : [...current, message],
      );
      setText("");
      onReplied(message);
    } catch (err) {
      // O texto continua no campo, para tentar de novo
      setSendError(
        err instanceof Error ? err.message : "Não foi possível enviar.",
      );
    } finally {
      sendingRef.current = false;
      setSending(false);
    }
  }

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
        <StatusSelect status={contact.status} onChange={onStatusChange} />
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

      <footer className="space-y-2 border-t border-gray-200 bg-gray-50 px-6 py-3">
        {sendError && (
          <p
            role="alert"
            className="rounded-md border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-800"
          >
            {sendError}
          </p>
        )}
        <MessageInput
          value={text}
          onChange={setText}
          onSend={handleSend}
          sending={sending}
          placeholder={`Responder ${contact.name}`}
        />
      </footer>
    </section>
  );
}
