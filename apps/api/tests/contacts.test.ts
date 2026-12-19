import request from "supertest";
import { describe, expect, it } from "vitest";
import { app } from "../src/app.js";
import type { ContactStatus } from "../src/generated/prisma/client.js";
import { prisma } from "../src/lib/prisma.js";

const missingId = "00000000-0000-4000-8000-000000000000";

// Cria um contato direto no banco, já no status que o teste precisa
function createContact(status: ContactStatus = "NEW") {
  return prisma.contact.create({
    data: { name: "Ana", phone: "5511900000001", status },
  });
}

describe("POST /contacts/:id/messages", () => {
  it("grava a resposta como OUTBOUND e responde 201", async () => {
    const contact = await createContact();

    const response = await request(app)
      .post(`/contacts/${contact.id}/messages`)
      .send({ text: "Olá! Como posso ajudar?" });

    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({
      contact_id: contact.id,
      direction: "OUTBOUND",
      content: "Olá! Como posso ajudar?",
    });

    const messages = await prisma.message.findMany();
    expect(messages).toHaveLength(1);
    expect(messages[0].direction).toBe("OUTBOUND");
  });

  it("muda um contato NEW para IN_PROGRESS", async () => {
    const contact = await createContact("NEW");

    await request(app)
      .post(`/contacts/${contact.id}/messages`)
      .send({ text: "Oi" });

    const updated = await prisma.contact.findUnique({
      where: { id: contact.id },
    });
    expect(updated?.status).toBe("IN_PROGRESS");
  });

  it.each<ContactStatus>(["IN_PROGRESS", "CLOSED"])(
    "não muda um contato %s",
    async (status) => {
      const contact = await createContact(status);

      const response = await request(app)
        .post(`/contacts/${contact.id}/messages`)
        .send({ text: "Oi" });

      expect(response.status).toBe(201);
      const updated = await prisma.contact.findUnique({
        where: { id: contact.id },
      });
      expect(updated?.status).toBe(status);
    },
  );

  it.each([
    ["texto vazio", { text: "   " }],
    ["sem texto", {}],
  ])("rejeita resposta inválida (%s) com 400", async (_caso, body) => {
    const contact = await createContact();

    const response = await request(app)
      .post(`/contacts/${contact.id}/messages`)
      .send(body);

    expect(response.status).toBe(400);
    expect(await prisma.message.count()).toBe(0);
    const unchanged = await prisma.contact.findUnique({
      where: { id: contact.id },
    });
    expect(unchanged?.status).toBe("NEW");
  });

  it("retorna 404 para contato inexistente", async () => {
    const response = await request(app)
      .post(`/contacts/${missingId}/messages`)
      .send({ text: "Oi" });

    expect(response.status).toBe(404);
    expect(response.body.error.message).toBe("Contato não encontrado");
  });
});

describe("PATCH /contacts/:id/status", () => {
  it("muda o status com um valor válido", async () => {
    const contact = await createContact("NEW");

    const response = await request(app)
      .patch(`/contacts/${contact.id}/status`)
      .send({ status: "CLOSED" });

    expect(response.status).toBe(200);
    expect(response.body.status).toBe("CLOSED");
    const updated = await prisma.contact.findUnique({
      where: { id: contact.id },
    });
    expect(updated?.status).toBe("CLOSED");
  });

  it("permite reabrir um contato fechado", async () => {
    const contact = await createContact("CLOSED");

    const response = await request(app)
      .patch(`/contacts/${contact.id}/status`)
      .send({ status: "NEW" });

    expect(response.status).toBe(200);
    expect(response.body.status).toBe("NEW");
  });

  it.each([
    ["valor fora da lista", { status: "FECHADO" }],
    ["corpo vazio", {}],
  ])(
    "rejeita status inválido (%s) com 400 e não altera o contato",
    async (_caso, body) => {
      const contact = await createContact("IN_PROGRESS");

      const response = await request(app)
        .patch(`/contacts/${contact.id}/status`)
        .send(body);

      expect(response.status).toBe(400);
      const unchanged = await prisma.contact.findUnique({
        where: { id: contact.id },
      });
      expect(unchanged?.status).toBe("IN_PROGRESS");
    },
  );

  it("retorna 404 para contato inexistente", async () => {
    const response = await request(app)
      .patch(`/contacts/${missingId}/status`)
      .send({ status: "CLOSED" });

    expect(response.status).toBe(404);
  });
});
