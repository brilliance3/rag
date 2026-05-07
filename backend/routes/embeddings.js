import { Router } from "express";
import {
  embedTexts,
  getEmbeddingModelLabel,
} from "../services/embeddingService.js";
import {
  resetCollection,
  upsertChunks,
  resolveVectorStoreMode,
} from "../services/chromaService.js";
import { getDocument } from "../services/documentStore.js";

export const embeddingsRouter = Router();

embeddingsRouter.post("/", async (req, res) => {
  try {
    const { documentId, chunks, replaceCollection, embeddingModel } = req.body ?? {};
    if (!documentId) {
      return res.status(400).json({ error: "documentId is required" });
    }
    if (!Array.isArray(chunks) || chunks.length === 0) {
      return res.status(400).json({ error: "chunks array is required" });
    }

    const doc = getDocument(documentId);
    const contents = chunks.map((c) => String(c.content ?? ""));
    const embeddings = await embedTexts(contents, embeddingModel);

    if (replaceCollection !== false) {
      await resetCollection();
    }

    const ids = chunks.map((c) => c.chunkId);
    const documents = contents;
    const metadatas = chunks.map((c) => {
      const base = c.metadata && typeof c.metadata === "object" ? c.metadata : {};
      return {
        documentId,
        title: base.title ?? doc?.title ?? "",
        chunkIndex: c.chunkIndex ?? base.chunkIndex ?? 0,
        sourceType: base.sourceType ?? doc?.sourceType ?? "text",
        docCategory: base.docCategory ?? doc?.docCategory ?? "",
      };
    });

    await upsertChunks({ ids, embeddings, documents, metadatas });

    const dim = embeddings[0]?.length ?? 0;
    const collection = process.env.CHROMA_COLLECTION || "rag_documents";
    const modelUsed = embeddingModel || getEmbeddingModelLabel();
    const mode = await resolveVectorStoreMode();
    const storageLabel =
      mode === "memory" ? "Memory (in-process)" : `Chroma / ${collection}`;

    return res.json({
      documentId,
      embeddedCount: chunks.length,
      vectorStore: mode,
      collection: mode === "memory" ? "(in-process)" : collection,
      embeddingModel: modelUsed,
      vectorDimension: dim,
      chunkStatuses: chunks.map((c, i) => ({
        chunkId: c.chunkId,
        chunkIndex: c.chunkIndex,
        status: "stored",
        vectorDimension: embeddings[i]?.length ?? dim,
        storage: storageLabel,
      })),
      status: "stored",
    });
  } catch (e) {
    console.error(e);
    const msg =
      e?.message?.includes("Failed to connect") || e?.cause?.code === "ECONNREFUSED"
        ? "벡터 저장소 또는 OpenAI 연결을 확인하세요."
        : e?.message || "Embedding failed";
    return res.status(500).json({ error: msg });
  }
});
