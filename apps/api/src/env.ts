import { config } from "dotenv";
import { resolve } from "node:path";

// Carrega o .env da raiz do monorepo. No Docker o arquivo não existe,
// e as variáveis já vêm do docker-compose.yml.
config({ path: resolve(import.meta.dirname, "../../../.env"), quiet: true });
