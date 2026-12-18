import { execSync } from "node:child_process";
import "./env.js";

// Roda UMA vez antes de todos os testes: cria o banco de teste (se não existir)
// e aplica as migrations nele
export default function setup() {
  execSync("prisma migrate deploy", { stdio: "inherit" });
}
