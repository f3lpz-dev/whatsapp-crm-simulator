import type { Server as HttpServer } from "node:http";
import { Server } from "socket.io";
import type { Contact, Message } from "../generated/prisma/client.js";
import { normalizePhone } from "../utils/phone.js";

// Nomes das salas: o CRM inteiro fica numa sala só, e cada telefone tem a sua
export const CRM_ROOM = "crm";
export const phoneRoom = (phone: string) => `phone:${normalizePhone(phone)}`;

// Fica null até o servidor subir. Nos testes ele nunca sobe, e os emits
// abaixo simplesmente não fazem nada.
let io: Server | null = null;

export function initRealtime(httpServer: HttpServer) {
  io = new Server(httpServer, {
    cors: { origin: process.env.WEB_URL || "http://localhost:5173" },
  });

  io.on("connection", (socket) => {
    // O CRM pede para entrar na sala "crm"
    socket.on("crm:join", () => {
      socket.join(CRM_ROOM);
    });

    // O simulador pede para entrar na sala do próprio telefone. O telefone é
    // normalizado aqui também, senão "+55 (11)..." e "5511..." viram salas diferentes.
    socket.on("phone:join", (phone: unknown) => {
      if (
        typeof phone !== "string" ||
        !/^\d{12,15}$/.test(normalizePhone(phone))
      ) {
        return;
      }
      socket.join(phoneRoom(phone));
    });

    // Ao trocar de usuário, o simulador sai da sala do telefone antigo
    socket.on("phone:leave", (phone: unknown) => {
      if (typeof phone === "string") {
        socket.leave(phoneRoom(phone));
      }
    });
  });

  return io;
}

// Os services chamam só as funções abaixo, sem saber nada de Socket.IO.
// Sempre depois de gravar no banco.
export const realtime = {
  // Mensagem do cliente chegou pelo webhook: avisa o CRM
  newMessage(message: Message, contact: Contact) {
    io?.to(CRM_ROOM).emit("message:new", { message, contact });
  },

  // O atendente respondeu: avisa só o celular daquele telefone
  reply(phone: string, message: Message) {
    io?.to(phoneRoom(phone)).emit("message:reply", message);
  },

  // O status de um contato mudou: avisa o CRM
  contactUpdated(contact: Contact) {
    io?.to(CRM_ROOM).emit("contact:updated", contact);
  },
};
