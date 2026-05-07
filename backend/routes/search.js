import { Router } from "express";
import { embedQuery } from "../services/embeddingService.js";
import { querySimilar } from "../services/chromaService.js";

export const searchRouter = Router();

searchRouter.post("/", async (req, res) => {
  try {
    const {
      query,
      topK = 5,
      similarityThreshold = 0,
      embeddingModel,
    } = req.body ?? {};

    const q = String(query ?? "").trim();
    if (!q) {
      return res.status(400).json({ error: "query is required" });
    }

    const embedding = await embedQuery(q, embeddingModel);
    const k = Math.min(50, Math.max(1, Number(topK) || 5));
    const raw = await querySimilar(embedding, k);

    const threshold = Number(similarityThreshold);
    const filtered =
      threshold > 0
        ? raw.filter((r) => r.score >= threshold)
        : raw;

    const results = filtered.map((r) => ({
      chunkId: r.chunkId,
      score: Number(r.score.toFixed(4)),
      content: r.content,
      metadata: {
        title: r.metadata?.title ?? "",
        chunkIndex: r.metadata?.chunkIndex ?? null,
        documentId: r.metadata?.documentId ?? null,
        sourceType: r.metadata?.sourceType ?? null,
      },
    }));

    return res.json({ query: q, results });
  } catch (e) {
    console.error(e);
    const msg =
      e?.message?.includes("Failed to connect") || e?.cause?.code === "ECONNREFUSED"
        ? "벡터 저장소에 연결할 수 없습니다."
        : e?.message || "Search failed";
    return res.status(500).json({ error: msg });
  }
});
