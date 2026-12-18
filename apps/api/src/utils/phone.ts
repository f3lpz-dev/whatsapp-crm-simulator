// Deixa só os números: "+55 (11) 90000-0001" vira "5511900000001"
export function normalizePhone(phone: string) {
  return phone.replace(/\D/g, "");
}
