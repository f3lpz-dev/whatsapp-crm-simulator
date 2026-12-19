import { useEffect, useRef, useState } from "react";
import { sendWebhookMessage } from "../../api/client";
import { connectSocket, socket } from "../../api/socket";
import type { Message } from "../../api/types";
import { MessageBubble } from "../MessageBubble";
import { MessageInput } from "../MessageInput";
import type { Identity } from "./identity";

type Props = {
  identity: Identity;
  onSwitchUser: () => void;
};

export function ChatScreen({ identity, onSwitchUser }: Props) {
  // A conversa fica só na memória: o simulador não usa as rotas do CRM (ADR 002)
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const sendingRef = useRef(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Tempo real: entra na sala do próprio telefone e escuta as respostas
  useEffect(() => {
    const phone = identity.phone;

    // As salas se perdem quando a conexão cai. O "connect" dispara também
    // na reconexão, então é ali que entramos na sala.
    function joinRoom() {
      socket.emit("phone:join", phone);
    }

    function handleReply(message: Message) {
      // Confere pelo id para nunca mostrar a mesma resposta duas vezes
      setMessages((current) =>
        current.some((item) => item.id === message.id)
          ? current
          : [...current, message],
      );
    }

    socket.on("connect", joinRoom);
    socket.on("message:reply", handleReply);
    if (socket.connected) joinRoom();
    else connectSocket();

    // Limpeza: sem ela, o StrictMode (que roda o efeito duas vezes) e a troca
    // de usuário deixariam listeners repetidos, e as mensagens duplicariam.
    return () => {
      socket.off("connect", joinRoom);
      socket.off("message:reply", handleReply);
      if (socket.connected) socket.emit("phone:leave", phone);
    };
  }, [identity.phone]);

  // Sempre que chega mensagem nova, rola até o fim
  useEffect(() => {
    const box = scrollRef.current;
    if (box) box.scrollTop = box.scrollHeight;
  }, [messages.length]);

  async function handleSend() {
    // A ref barra o clique duplo antes mesmo de o botão desabilitar na tela
    if (sendingRef.current || text.trim() === "") return;
    sendingRef.current = true;
    setSending(true);
    setError(null);

    try {
      const message = await sendWebhookMessage({
        name: identity.name,
        phone: identity.phone,
        text,
      });
      setMessages((current) => [...current, message]);
      setText("");
    } catch (err) {
      // O texto continua no campo, para tentar de novo
      setError(err instanceof Error ? err.message : "Não foi possível enviar.");
    } finally {
      sendingRef.current = false;
      setSending(false);
    }
  }

  return (
    <div className="flex h-full flex-col">
      <header className="flex items-center gap-3 bg-emerald-700 px-4 py-3 text-white">
        <div
          aria-hidden
          className="flex size-9 items-center justify-center rounded-full bg-emerald-200 font-bold text-emerald-800"
        >
          A
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-semibold">Atendimento</p>
          <p className="truncate text-xs text-emerald-100">
            Você: {identity.name} · {identity.phone}
          </p>
        </div>
        <button
          type="button"
          onClick={onSwitchUser}
          className="text-xs underline hover:text-emerald-100"
        >
          Trocar usuário
        </button>
      </header>

      <div
        ref={scrollRef}
        className="flex-1 space-y-2 overflow-y-auto bg-[#efeae2] p-3"
      >
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center text-gray-600">
            <p className="font-semibold">Nenhuma mensagem ainda.</p>
            <p className="text-sm">Mande um oi para o atendimento!</p>
          </div>
        ) : (
          messages.map((message) => (
            <MessageBubble
              key={message.id}
              content={message.content}
              createdAt={message.created_at}
              side={message.direction === "INBOUND" ? "mine" : "theirs"}
              label={message.direction === "INBOUND" ? "Você" : "Atendente"}
            />
          ))
        )}
      </div>

      <footer className="space-y-2 border-t border-gray-200 bg-gray-100 p-3">
        {error && (
          <p
            role="alert"
            className="rounded-md border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-800"
          >
            {error}
          </p>
        )}
        <MessageInput
          value={text}
          onChange={setText}
          onSend={handleSend}
          sending={sending}
        />
      </footer>
    </div>
  );
}
