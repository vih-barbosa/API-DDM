import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";

const app = express();
const porta = process.env.PORT || 3000;
const diretorioAtual = path.dirname(fileURLToPath(import.meta.url));

app.use(express.static(path.join(diretorioAtual, "app")));

app.get("/", (request, response) => {
  response.sendFile(path.join(diretorioAtual, "app", "index.html"));
});

app.listen(porta, () => {
  console.log(`Mundo Global disponível em http://localhost:${porta}`);
});
