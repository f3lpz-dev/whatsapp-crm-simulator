// Espelho do que a API devolve. Datas chegam como texto no JSON.

export type ContactStatus = "NEW" | "IN_PROGRESS" | "CLOSED";

export type MessageDirection = "INBOUND" | "OUTBOUND";

export type Message = {
  id: string;
  contact_id: string;
  direction: MessageDirection;
  content: string;
  created_at: string;
};

export type Contact = {
  id: string;
  name: string;
  phone: string;
  status: ContactStatus;
  created_at: string;
  updated_at: string;
};

// Item de GET /contacts: o contato com a prévia da última mensagem
export type ContactListItem = {
  id: string;
  name: string;
  phone: string;
  status: ContactStatus;
  last_message: Pick<Message, "content" | "direction" | "created_at"> | null;
};

// O que o simulador manda para o webhook
export type WebhookPayload = {
  name: string;
  phone: string;
  text: string;
};

// Payload do evento message:new do Socket.IO
export type NewMessageEvent = {
  message: Message;
  contact: Contact;
};
