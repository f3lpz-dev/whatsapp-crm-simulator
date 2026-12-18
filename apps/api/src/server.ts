import "./env.js";
import { app } from "./app.js";

const port = Number(process.env.PORT) || 3333;

app.listen(port, (error) => {
  if (error) throw error;
  console.log(`API rodando em http://localhost:${port}`);
});
