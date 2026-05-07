import OpenAI from "openai";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const SYSTEM_PROMPT = `너는 RAG 기반 지식 검색 어시스턴트다.

다음 검색된 문서 조각만 근거로 사용하여 답변하라.
근거에 없는 내용은 추측하지 말고 "제공된 문서에서는 확인되지 않습니다"라고 답하라.

[답변 형식]
1. 핵심 답변
2. 근거 요약
3. 참고한 청크 번호`;

export async function generateGroundedAnswer(query, retrievedChunks) {
  const model = process.env.OPENAI_CHAT_MODEL || "gpt-4o-mini";

  const retrievedChunksText = retrievedChunks
    .map((c, i) => {
      const idx = c.metadata?.chunkIndex ?? i + 1;
      return `[청크 #${idx} | id: ${c.chunkId}]\n${c.content}`;
    })
    .join("\n\n---\n\n");

  const userContent = `[사용자 질문]\n${query}\n\n[검색된 근거]\n${retrievedChunksText || "(근거 없음)"}`;

  const completion = await openai.chat.completions.create({
    model,
    temperature: 0.2,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: userContent },
    ],
  });

  const answer = completion.choices[0]?.message?.content?.trim() || "";

  const sources = retrievedChunks.map((c) => ({
    chunkId: c.chunkId,
    chunkIndex: c.metadata?.chunkIndex ?? null,
  }));

  return { answer, sources };
}
