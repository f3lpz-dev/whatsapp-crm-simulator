import type {
  Contact,
  ContactListItem,
  ContactStatus,
  Message,
  WebhookPayload,
} from "./types";

// Só variáveis com prefixo VITE_ chegam ao navegador, e todo mundo consegue ler.
// Nunca coloque segredo aqui.
export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3333";

// Erro com a mensagem pronta para mostrar na tela
export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

type ErrorBody = { error?: { message?: string } };

// Único lugar do front que chama fetch()
async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      ...init,
      headers: { "Content-Type": "application/json", ...init?.headers },
    });
  } catch (error) {
    // Cancelamento de propósito (AbortController) não é falha de rede
    if (error instanceof DOMException && error.name === "AbortError") {
      throw error;
    }
    // O fetch só lança erro quando nem chegou resposta: API fora do ar, sem internet...
    throw new ApiError(
      "Não foi possível conectar ao servidor. Verifique se a API está rodando.",
      0,
    );
  }

  // 4xx e 5xx NÃO lançam erro sozinhos no fetch: é preciso checar o ok
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as ErrorBody | null;
    throw new ApiError(
      body?.error?.message ?? `Erro inesperado (${response.status})`,
      response.status,
    );
  }

  return (await response.json()) as T;
}

// Simulador: a mensagem do cliente entra pela porta de integração
export function sendWebhookMessage(payload: WebhookPayload) {
  return request<Message>("/webhook/whatsapp", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

// CRM
export function getContacts(signal?: AbortSignal) {
  return request<ContactListItem[]>("/contacts", { signal });
}

export function getContactMessages(contactId: string, signal?: AbortSignal) {
  return request<Message[]>(`/contacts/${contactId}/messages`, { signal });
}

export function replyToContact(contactId: string, text: string) {
  return request<Message>(`/contacts/${contactId}/messages`, {
    method: "POST",
    body: JSON.stringify({ text }),
  });
}

export function updateContactStatus(contactId: string, status: ContactStatus) {
  return request<Contact>(`/contacts/${contactId}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}
