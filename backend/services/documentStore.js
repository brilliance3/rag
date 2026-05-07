import { randomUUID } from "crypto";

const documents = new Map();

export function createDocument({ title, sourceType, rawText, docCategory }) {
  const documentId = `doc_${randomUUID()}`;
  const rec = {
    documentId,
    title: title || "제목 없음",
    sourceType: sourceType || "text",
    docCategory: docCategory || "general",
    rawText: rawText || "",
    createdAt: new Date().toISOString(),
  };
  documents.set(documentId, rec);
  return rec;
}

export function getDocument(documentId) {
  return documents.get(documentId) ?? null;
}
