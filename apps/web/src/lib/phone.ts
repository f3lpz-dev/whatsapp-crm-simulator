// Mesma regra da API: só dígitos, com DDI + DDD + número (12 a 15 dígitos).
// A API é quem garante a regra; aqui é só para avisar antes de enviar.

export function normalizePhone(phone: string) {
  return phone.replace(/\D/g, "");
}

export function isValidPhone(phone: string) {
  return /^\d{12,15}$/.test(normalizePhone(phone));
}
