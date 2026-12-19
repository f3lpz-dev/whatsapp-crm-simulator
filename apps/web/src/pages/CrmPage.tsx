import { useEffect, useState } from "react";
import { getContacts, updateContactStatus } from "../api/client";
import type { ContactListItem, ContactStatus, Message } from "../api/types";
import { ContactList } from "../components/crm/ContactList";
import { Conversation } from "../components/crm/Conversation";

export function CrmPage() {
  const [contacts, setContacts] = useState<ContactListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Busca a lista já ordenada pela API (quem falou por último em cima)
  // Mudar esta chave faz o efeito abaixo buscar a lista de novo
  const [reloadKey, setReloadKey] = useState(0);

  // Busca a lista já ordenada pela API (quem falou por último em cima).
  // O cancelamento evita que uma resposta antiga sobrescreva uma mais nova.
  useEffect(() => {
    const controller = new AbortController();

    getContacts(controller.signal)
      .then((data) => {
        setContacts(data);
        setError(null);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setError(
          err instanceof Error ? err.message : "Erro ao carregar contatos",
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [reloadKey]);

  // O atendente respondeu: atualiza a prévia e leva o contato ao topo
  function handleReplied(message: Message) {
    setContacts((current) =>
      moveToTop(current, message.contact_id, {
        last_message: {
          content: message.content,
          direction: message.direction,
          created_at: message.created_at,
        },
      }),
    );
    // A API pode ter mudado o status (NEW → IN_PROGRESS): busca a lista de
    // novo, sem mostrar o "carregando"
    setReloadKey((key) => key + 1);
  }

  // Muda na tela na hora (atualização otimista). Se a API recusar, volta ao
  // status anterior e repassa o erro para o seletor mostrar.
  async function handleStatusChange(id: string, status: ContactStatus) {
    const previous = contacts.find((contact) => contact.id === id)?.status;
    setContacts((current) => setStatus(current, id, status));

    try {
      await updateContactStatus(id, status);
    } catch (err) {
      if (previous) setContacts((current) => setStatus(current, id, previous));
      throw err;
    }
  }

  function reloadContacts() {
    setLoading(true);
    setReloadKey((key) => key + 1);
  }

  const selectedContact =
    contacts.find((contact) => contact.id === selectedId) ?? null;

  return (
    <div className="flex h-screen flex-col bg-gray-100">
      <header className="bg-emerald-700 px-6 py-3 text-white">
        <h1 className="text-lg font-semibold">CRM — Atendimento</h1>
      </header>

      <div className="flex min-h-0 flex-1">
        <aside className="flex w-80 shrink-0 flex-col border-r border-gray-200 bg-white">
          <h2 className="border-b border-gray-200 px-4 py-2 text-sm font-semibold text-gray-700">
            Contatos
          </h2>
          <div className="flex-1 overflow-y-auto">
            <ContactList
              contacts={contacts}
              loading={loading}
              error={error}
              selectedId={selectedId}
              onSelect={setSelectedId}
              onRetry={reloadContacts}
            />
          </div>
        </aside>

        <main className="flex min-w-0 flex-1 flex-col">
          {selectedContact ? (
            <Conversation
              key={selectedContact.id}
              contact={selectedContact}
              onReplied={handleReplied}
              onStatusChange={(status) =>
                handleStatusChange(selectedContact.id, status)
              }
            />
          ) : (
            <p className="m-auto text-gray-500">
              Selecione um contato para ver a conversa
            </p>
          )}
        </main>
      </div>
    </div>
  );
}

// Aplica as mudanças no contato e coloca ele no topo da lista
function moveToTop(
  contacts: ContactListItem[],
  id: string,
  changes: Partial<ContactListItem>,
) {
  const contact = contacts.find((item) => item.id === id);
  if (!contact) return contacts;

  return [
    { ...contact, ...changes },
    ...contacts.filter((item) => item.id !== id),
  ];
}

function setStatus(
  contacts: ContactListItem[],
  id: string,
  status: ContactStatus,
) {
  return contacts.map((contact) =>
    contact.id === id ? { ...contact, status } : contact,
  );
}
