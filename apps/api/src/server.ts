import "./env.js";
import { createServer } from "node:http";
import { app } from "./app.js";
import { initRealtime } from "./realtime/socket.js";

const port = Number(process.env.PORT) || 3333;

// O Socket.IO se pendura no servidor HTTP, e não no app do Express.
// Assim a API e o WebSocket dividem a mesma porta.
const server = createServer(app);
initRealtime(server);

server.listen(port, () => {
  console.log(`API rodando em http://localhost:${port}`);
});
