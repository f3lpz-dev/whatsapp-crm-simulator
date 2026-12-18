import "../src/env.js";
import { prisma } from "../src/lib/prisma.js";

// Data base das conversas de exemplo (horário de Brasília). Cada mensagem soma minutos a ela.
const baseDate = new Date("2026-12-15T09:00:00-03:00");

function minutesAfterBase(minutes: number) {
  return new Date(baseDate.getTime() + minutes * 60_000);
}

// Contatos de exemplo, com telefones fictícios (o repositório é público)
const contacts = [
  {
    name: "Mariana Souza",
    phone: "5511900000001",
    status: "NEW" as const,
    messages: [
      {
        direction: "INBOUND" as const,
        content:
          "Oi! Vi o anúncio de vocês. Queria um orçamento de cozinha planejada.",
        minutes: 0,
      },
      {
        direction: "INBOUND" as const,
        content: "A cozinha tem 3,20 m por 2,50 m. Vocês vão até Guarulhos?",
        minutes: 2,
      },
    ],
  },
  {
    name: "Ricardo Lima",
    phone: "5511900000002",
    status: "IN_PROGRESS" as const,
    messages: [
      {
        direction: "INBOUND" as const,
        content:
          "Boa tarde, comprei um painel de TV na semana passada. Qual o prazo de entrega?",
        minutes: 60,
      },
      {
        direction: "OUTBOUND" as const,
        content:
          "Boa tarde, Ricardo! Vou verificar com a expedição e já te retorno.",
        minutes: 65,
      },
      {
        direction: "OUTBOUND" as const,
        content:
          "O prazo é de 15 dias úteis. A previsão é chegar no dia 08/01.",
        minutes: 80,
      },
      {
        direction: "INBOUND" as const,
        content: "Perfeito. A montagem já está inclusa?",
        minutes: 82,
      },
    ],
  },
  {
    name: "Fernanda Alves",
    phone: "5511900000003",
    status: "CLOSED" as const,
    messages: [
      {
        direction: "INBOUND" as const,
        content: "Olá! O guarda-roupa sob medida pode ser feito em MDF branco?",
        minutes: 120,
      },
      {
        direction: "OUTBOUND" as const,
        content: "Pode sim, Fernanda! Te enviei o orçamento por e-mail.",
        minutes: 130,
      },
      {
        direction: "INBOUND" as const,
        content: "Recebi e aprovei. Obrigada pelo atendimento!",
        minutes: 180,
      },
    ],
  },
];

// Cria ou atualiza cada contato e recria as mensagens dele

async function main() {
  for (const data of contacts) {
    const contact = await prisma.contact.upsert({
      where: { phone: data.phone },
      create: { name: data.name, phone: data.phone, status: data.status },
      update: { name: data.name, status: data.status },
    });

    await prisma.message.deleteMany({
      where: { contact_id: contact.id },
    });

    await prisma.message.createMany({
      data: data.messages.map((message) => ({
        contact_id: contact.id,
        direction: message.direction,
        content: message.content,
        created_at: minutesAfterBase(message.minutes),
      })),
    });
  }

  console.log(`Seed concluído: ${contacts.length} contatos de exemplo.`);
}

main()
  .catch((error) => {
    console.error("Erro ao rodar o seed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
