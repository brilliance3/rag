import OpenAI from "openai";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function embedTexts(texts, modelOverride) {
  const model =
    modelOverride ||
    process.env.OPENAI_EMBEDDING_MODEL ||
    "text-embedding-3-small";
  const input = texts.map((t) => (typeof t === "string" ? t : String(t ?? "")));
  const res = await openai.embeddings.create({ model, input });
  return res.data
    .sort((a, b) => a.index - b.index)
    .map((d) => d.embedding);
}

export async function embedQuery(text, modelOverride) {
  const [vec] = await embedTexts([text], modelOverride);
  return vec;
}

export function getEmbeddingModelLabel() {
  return process.env.OPENAI_EMBEDDING_MODEL || "text-embedding-3-small";
}
