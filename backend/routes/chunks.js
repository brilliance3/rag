import { Router } from "express";
import { randomUUID } from "crypto";
import { chunkText } from "../services/chunkService.js";
import { cleanRawText } from "../utils/textCleaner.js";
import { getDocument } from "../services/documentStore.js";

export const chunksRouter = Router();

chunksRouter.post("/", (req, res) => {
  try {
    const {
      documentId,
      rawText,
      chunkSize,
      chunkOverlap,
      separator,
      maxChunks,
    } = req.body ?? {};

    const text = cleanRawText(rawText ?? "");
    if (!text) {
      return res.status(400).json({ error: "rawText is required" });
    }

    const meta = documentId ? getDocument(documentId) : null;
    const chunks = chunkText(text, {
      chunkSize,
      chunkOverlap,
      separator,
      maxChunks,
    });

    const resolvedDocId = documentId || `doc_${randomUUID()}`;

    const withIds = chunks.map((c) => ({
      chunkId: `${resolvedDocId}_chunk_${c.chunkIndex}`,
      chunkIndex: c.chunkIndex,
      content: c.content,
      charLength: c.charLength,
      metadata: {
        title: meta?.title ?? "",
        sourceType: meta?.sourceType ?? "text",
        docCategory: meta?.docCategory ?? "",
        documentId: resolvedDocId,
      },
    }));

    return res.json({
      documentId: resolvedDocId,
      chunkCount: withIds.length,
      chunks: withIds,
    });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "Chunking failed" });
  }
});
