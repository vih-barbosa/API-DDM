
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";

const app = express();
const porta = process.env.PORT || 3000;

const diretorioAtual = path.dirname(
  fileURLToPath(import.meta.url)
);

const pastaSite = path.join(diretorioAtual, "site");

app.use(express.static(pastaSite));

app.get("/", (request, response) => {
  response.sendFile(
    path.join(pastaSite, "index.html")
  );
});

app.listen(porta, "0.0.0.0", () => {
  console.log(
    `Mundo Global disponível na porta ${porta}`
  );
});
