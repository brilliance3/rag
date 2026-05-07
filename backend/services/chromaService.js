import { ChromaClient } from "chromadb";
import {
  memoryReset,
  memoryUpsert,
  memoryQuery,
} from "./memoryVectorStore.js";

let client;
let collectionPromise;

/** @type {'chroma' | 'memory' | null} */
let resolvedMode = null;
let modePromise = null;

async function tryChromaHeartbeat(baseUrl) {
  const paths = ["/api/v2/heartbeat", "/api/v1/heartbeat"];
  for (const p of paths) {
    try {
      const r = await fetch(`${baseUrl.replace(/\/$/, "")}${p}`, {
        signal: AbortSignal.timeout(2000),
      });
      if (r.ok) return true;
    } catch {
      /* next path */
    }
  }
  return false;
}

/**
 * VECTOR_STORE=chroma | memory | auto (default auto: Chroma 있으면 사용, 없으면 메모리)
 */
export async function resolveVectorStoreMode() {
  if (resolvedMode) return resolvedMode;
  if (!modePromise) {
    modePromise = (async () => {
      const forced = process.env.VECTOR_STORE;
      if (forced === "memory") {
        resolvedMode = "memory";
        console.warn(
          "[RAG] VECTOR_STORE=memory — 인메모리 벡터 저장소 (재시작 시 데이터 소실)",
        );
        return resolvedMode;
      }
      if (forced === "chroma") {
        resolvedMode = "chroma";
        return resolvedMode;
      }

      const url = process.env.CHROMA_URL || "http://localhost:8000";
      const up = await tryChromaHeartbeat(url);
      if (up) {
        resolvedMode = "chroma";
        return resolvedMode;
      }
      resolvedMode = "memory";
      console.warn(
        "[RAG] Chroma에 연결할 수 없어 인메모리 벡터 저장소로 동작합니다. Chroma를 쓰려면 Docker 등으로 서버를 띄우거나 VECTOR_STORE=chroma로 고정하세요.",
      );
      return resolvedMode;
    })();
  }
  return modePromise;
}

function getClient() {
  if (!client) {
    const path = process.env.CHROMA_URL || "http://localhost:8000";
    client = new ChromaClient({ path });
  }
  return client;
}

export async function getCollection() {
  const mode = await resolveVectorStoreMode();
  if (mode === "memory") {
    return null;
  }
  if (!collectionPromise) {
    const name = process.env.CHROMA_COLLECTION || "rag_documents";
    collectionPromise = getClient().getOrCreateCollection({
      name,
      metadata: { description: "RAG Flow Studio documents" },
    });
  }
  return collectionPromise;
}

export async function resetCollection() {
  const mode = await resolveVectorStoreMode();
  if (mode === "memory") {
    memoryReset();
    return;
  }
  const name = process.env.CHROMA_COLLECTION || "rag_documents";
  const c = getClient();
  try {
    await c.deleteCollection({ name });
  } catch {
    // ignore if missing
  }
  collectionPromise = c.getOrCreateCollection({
    name,
    metadata: { description: "RAG Flow Studio documents" },
  });
  return collectionPromise;
}

/**
 * Chroma cosine distance → UI score (higher is better)
 */
export function distanceToScore(distance) {
  if (distance == null || Number.isNaN(distance)) return 0;
  return Math.max(0, Math.min(1, 1 - distance / 2));
}

export async function upsertChunks({ ids, embeddings, documents, metadatas }) {
  const mode = await resolveVectorStoreMode();
  if (mode === "memory") {
    memoryUpsert({ ids, embeddings, documents, metadatas });
    return;
  }
  const col = await getCollection();
  await col.upsert({ ids, embeddings, documents, metadatas });
}

export async function querySimilar(embedding, topK) {
  const mode = await resolveVectorStoreMode();
  if (mode === "memory") {
    return memoryQuery(embedding, topK);
  }
  const col = await getCollection();
  const res = await col.query({
    queryEmbeddings: [embedding],
    nResults: topK,
    include: ["documents", "metadatas", "distances"],
  });

  const ids = res.ids?.[0] ?? [];
  const docs = res.documents?.[0] ?? [];
  const metas = res.metadatas?.[0] ?? [];
  const dists = res.distances?.[0] ?? [];

  return ids.map((id, i) => ({
    chunkId: id,
    content: docs[i] ?? "",
    metadata: metas[i] ?? {},
    distance: dists[i],
    score: distanceToScore(dists[i]),
  }));
}

export async function getVectorStoreHealth() {
  const mode = await resolveVectorStoreMode();
  if (mode === "memory") {
    return {
      ok: true,
      vectorStore: "memory",
      chroma: "skipped",
    };
  }
  try {
    await getCollection();
    return {
      ok: true,
      vectorStore: "chroma",
      chroma: "connected",
    };
  } catch {
    return {
      ok: false,
      vectorStore: "chroma",
      chroma: "disconnected",
      hint: "Chroma 서버 실행 또는 VECTOR_STORE=memory 로 로컬 데모",
    };
  }
}
