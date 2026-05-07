import "dotenv/config";
import express from "express";
import cors from "cors";
import { documentsRouter } from "./routes/documents.js";
import { chunksRouter } from "./routes/chunks.js";
import { embeddingsRouter } from "./routes/embeddings.js";
import { searchRouter } from "./routes/search.js";
import { answerRouter } from "./routes/answer.js";
import { getVectorStoreHealth } from "./services/chromaService.js";

const app = express();
const PORT = Number(process.env.PORT) || 3001;

app.use(cors({ origin: true }));
app.use(express.json({ limit: "12mb" }));

app.get("/api/health", async (_req, res) => {
  const status = await getVectorStoreHealth();
  if (!status.ok) {
    return res.status(503).json(status);
  }
  return res.json(status);
});

app.use("/api/documents", documentsRouter);
app.use("/api/chunks", chunksRouter);
app.use("/api/embeddings", embeddingsRouter);
app.use("/api/search", searchRouter);
app.use("/api/answer", answerRouter);

app.listen(PORT, () => {
  console.log(`RAG Flow Studio API listening on http://localhost:${PORT}`);
});
