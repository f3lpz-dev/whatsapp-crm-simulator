import { isValidPhone } from "../../lib/phone";

export type Identity = {
  name: string;
  phone: string;
};

const STORAGE_KEY = "whatsapp-simulator:identity";

// O localStorage pode estar bloqueado pelo navegador, e o JSON.parse quebra
// com conteúdo inválido. Nos dois casos, a pessoa só precisa se identificar de novo.
export function loadIdentity(): Identity | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    const data: unknown = JSON.parse(raw);
    if (
      typeof data === "object" &&
      data !== null &&
      "name" in data &&
      "phone" in data &&
      typeof data.name === "string" &&
      typeof data.phone === "string" &&
      data.name.trim() !== "" &&
      isValidPhone(data.phone)
    ) {
      return { name: data.name, phone: data.phone };
    }
    return null;
  } catch {
    return null;
  }
}

export function saveIdentity(identity: Identity) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(identity));
  } catch {
    // Sem localStorage, a identificação vale só até recarregar a página
  }
}

export function clearIdentity() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Nada a fazer
  }
}
