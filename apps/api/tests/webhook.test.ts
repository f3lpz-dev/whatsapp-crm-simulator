import request from "supertest";
import { describe, expect, it } from "vitest";
import { app } from "../src/app.js";
import { prisma } from "../src/lib/prisma.js";

const url = "/webhook/whatsapp";

describe("POST /webhook/whatsapp", () => {
  it("cria um contato novo e grava a mensagem como INBOUND", async () => {
    const response = await request(app)
      .post(url)
      .send({ name: "Ana", phone: "5511900000001", text: "Oi" });

    expect(response.status).toBe(200);
    expect(response.body.direction).toBe("INBOUND");

    // Confere no banco, e não só na resposta
    const contacts = await prisma.contact.findMany({
      include: { messages: true },
    });
    expect(contacts).toHaveLength(1);
    expect(contacts[0].phone).toBe("5511900000001");
    expect(contacts[0].messages).toHaveLength(1);
    expect(contacts[0].messages[0]).toMatchObject({
      direction: "INBOUND",
      content: "Oi",
    });
  });

  it("não duplica o contato com o mesmo telefone em formatos diferentes", async () => {
    const first = await request(app)
      .post(url)
      .send({ name: "Ana", phone: "+55 (11) 90000-0001", text: "Primeira" });
    const second = await request(app)
      .post(url)
      .send({ name: "Ana", phone: "5511900000001", text: "Segunda" });

    expect(first.status).toBe(200);
    expect(second.status).toBe(200);
    expect(await prisma.contact.count()).toBe(1);
    expect(await prisma.message.count()).toBe(2);
  });

  it("atualiza o nome quando ele muda", async () => {
    await request(app)
      .post(url)
      .send({ name: "Ana", phone: "5511900000001", text: "Oi" });
    await request(app)
      .post(url)
      .send({ name: "Ana Paula", phone: "5511900000001", text: "Oi de novo" });

    const contact = await prisma.contact.findUnique({
      where: { phone: "5511900000001" },
    });
    expect(contact?.name).toBe("Ana Paula");
    expect(await prisma.contact.count()).toBe(1);
  });

  it.each([
    ["sem telefone", { name: "Ana", text: "Oi" }],
    ["telefone sem DDI", { name: "Ana", phone: "11900000001", text: "Oi" }],
    ["texto vazio", { name: "Ana", phone: "5511900000001", text: "   " }],
    ["corpo vazio", {}],
  ])(
    "rejeita payload inválido (%s) com 400 e não grava nada",
    async (_caso, payload) => {
      const response = await request(app).post(url).send(payload);

      expect(response.status).toBe(400);
      expect(response.body.error.message).toBe("Dados inválidos");
      expect(await prisma.contact.count()).toBe(0);
      expect(await prisma.message.count()).toBe(0);
    },
  );
});
