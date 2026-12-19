import { io } from "socket.io-client";
import { API_URL } from "./client";

// Uma conexão só para o app inteiro. Ela abre na primeira tela que precisar
// (connectSocket) e se reconecta sozinha se a API cair e voltar.
export const socket = io(API_URL, { autoConnect: false });

export function connectSocket() {
  if (!socket.connected) socket.connect();
}
