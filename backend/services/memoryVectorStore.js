/** In-process vector store for local dev without Chroma. */

const records = new Map();

function cosineSimilarity(a, b) {
  let dot = 0;
  let na = 0;
  let nb = 0;
  const n = Math.min(a.length, b.length);
  for (let i = 0; i < n; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  const denom = Math.sqrt(na) * Math.sqrt(nb);
  return denom === 0 ? 0 : dot / denom;
}

export function memoryReset() {
  records.clear();
}

export function memoryUpsert({ ids, embeddings, documents, metadatas }) {
  ids.forEach((id, i) => {
    records.set(id, {
      embedding: embeddings[i],
      document: documents[i],
      metadata: metadatas[i] ?? {},
    });
  });
}

export function memoryQuery(embedding, topK) {
  const scored = [];
  for (const [chunkId, rec] of records) {
    const sim = cosineSimilarity(embedding, rec.embedding);
    scored.push({
      chunkId,
      content: rec.document,
      metadata: rec.metadata,
      distance: 1 - sim,
      score: sim,
    });
  }
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, topK);
}
