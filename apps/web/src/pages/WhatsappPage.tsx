import { useState } from "react";
import {
  clearIdentity,
  loadIdentity,
  saveIdentity,
  type Identity,
} from "../components/whatsapp/identity";
import { IdentityForm } from "../components/whatsapp/IdentityForm";

export function WhatsappPage() {
  // Lê o localStorage só uma vez, na primeira renderização
  const [identity, setIdentity] = useState<Identity | null>(loadIdentity);

  function handleIdentify(newIdentity: Identity) {
    saveIdentity(newIdentity);
    setIdentity(newIdentity);
  }

  function handleSwitchUser() {
    clearIdentity();
    setIdentity(null);
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-200 p-4">
      <div className="flex h-[640px] w-full max-w-sm flex-col overflow-hidden rounded-3xl border border-gray-400 bg-white shadow-lg">
        {identity ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
            <p className="text-gray-700">
              Olá, <strong>{identity.name}</strong> ({identity.phone})
            </p>
            <p className="text-sm text-gray-500">O chat entra aqui.</p>
            <button
              type="button"
              onClick={handleSwitchUser}
              className="text-sm underline"
            >
              Trocar usuário
            </button>
          </div>
        ) : (
          <IdentityForm onIdentify={handleIdentify} />
        )}
      </div>
    </main>
  );
}
