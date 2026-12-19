// As datas chegam da API como texto (ISO). Aqui viram horário legível.

export function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

// Hoje mostra só a hora; outros dias mostram a data
export function formatShortDateTime(iso: string) {
  const date = new Date(iso);
  const isToday = date.toDateString() === new Date().toDateString();

  if (isToday) return formatTime(iso);

  return date.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });
}
