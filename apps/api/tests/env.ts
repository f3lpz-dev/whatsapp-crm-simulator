import "../src/env.js";

// Trava de segurança: os testes APAGAM o banco, então só rodam no banco de teste
const testUrl = process.env.DATABASE_URL_TEST;

if (!testUrl || !new URL(testUrl).pathname.endsWith("_test")) {
  throw new Error(
    "DATABASE_URL_TEST precisa apontar para um banco terminado em _test",
  );
}

// Daqui para frente, todo o código (inclusive o Prisma) usa o banco de teste
process.env.DATABASE_URL = testUrl;
