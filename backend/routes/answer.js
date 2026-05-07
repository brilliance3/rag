import { Router } from "express";
import { generateGroundedAnswer } from "../services/answerService.js";

export const answerRouter = Router();

answerRouter.post("/", async (req, res) => {
  try {
    const { query, retrievedChunks } = req.body ?? {};
    const q = String(query ?? "").trim();
    if (!q) {
      return res.status(400).json({ error: "query is required" });
    }
    if (!Array.isArray(retrievedChunks)) {
      return res.status(400).json({ error: "retrievedChunks array is required" });
    }

    const normalized = retrievedChunks.map((c) => ({
      chunkId: c.chunkId,
      content: String(c.content ?? ""),
      metadata: c.metadata && typeof c.metadata === "object" ? c.metadata : {},
    }));

    const { answer, sources } = await generateGroundedAnswer(q, normalized);
    return res.json({ answer, sources });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: e?.message || "Answer generation failed" });
  }
});
