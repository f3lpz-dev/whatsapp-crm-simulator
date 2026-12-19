import { formatTime } from "../lib/format";

type Props = {
  content: string;
  createdAt: string;
  // "mine" fica à direita; "theirs" fica à esquerda
  side: "mine" | "theirs";
  label: string;
};

// Mine x theirs não depende só da cor: muda o lado, o fundo e o rótulo
export function MessageBubble({ content, createdAt, side, label }: Props) {
  const mine = side === "mine";

  return (
    <div className={`flex ${mine ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[80%] rounded-lg border px-3 py-1.5 shadow-sm ${
          mine
            ? "rounded-tr-none border-emerald-200 bg-emerald-100"
            : "rounded-tl-none border-gray-200 bg-white"
        }`}
      >
        <p className="text-xs font-semibold text-gray-600">{label}</p>
        {/* break-words + whitespace-pre-wrap: texto longo quebra dentro do balão */}
        <p className="whitespace-pre-wrap break-words text-sm text-gray-900">
          {content}
        </p>
        <p className="text-right text-[11px] text-gray-500">
          <time dateTime={createdAt}>{formatTime(createdAt)}</time>
        </p>
      </div>
    </div>
  );
}
