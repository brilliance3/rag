export default function EmbeddingPanel({
  embeddingModelChoice,
  setEmbeddingModelChoice,
  embeddingResult,
  busy,
  onEmbed,
  onNext,
  chunks,
}) {
  const models = [
    { value: "text-embedding-3-small", label: "text-embedding-3-small (권장)" },
    { value: "text-embedding-3-large", label: "text-embedding-3-large" },
  ];

  return (
    <section className="rounded-2xl border border-ink-200 bg-white p-6 shadow-panel">
      <h2 className="text-lg font-semibold text-ink-950">3단계 · 임베딩 · VectorDB</h2>
      <p className="text-sm text-ink-600 mt-1">
        OpenAI 임베딩으로 각 청크를 벡터화한 뒤 Chroma 컬렉션에 저장합니다. (매 실행 시
        컬렉션을 초기화해 데모 상태를 단순화합니다.)
      </p>

      <label className="mt-5 block">
        <span className="text-xs font-medium text-ink-600">임베딩 모델 (UI 선택)</span>
        <p className="text-[11px] text-ink-500 mt-0.5">
          선택한 모델로 임베딩 API가 호출됩니다. 기본값은 환경변수{" "}
          <span className="font-mono">OPENAI_EMBEDDING_MODEL</span>과 동일하게 맞춰 두었습니다.
        </p>
        <select
          className="mt-2 w-full rounded-lg border border-ink-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-accent/40"
          value={embeddingModelChoice}
          onChange={(e) => setEmbeddingModelChoice(e.target.value)}
        >
          {models.map((m) => (
            <option key={m.value} value={m.value}>
              {m.label}
            </option>
          ))}
        </select>
      </label>

      <div className="mt-5 flex flex-wrap gap-3">
        <button
          type="button"
          disabled={busy || chunks.length === 0}
          onClick={onEmbed}
          className="rounded-lg bg-ink-950 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-40 hover:bg-ink-900"
        >
          임베딩 생성 및 저장
        </button>
        {embeddingResult?.status === "stored" ? (
          <button
            type="button"
            onClick={onNext}
            className="rounded-lg border border-ink-200 bg-white px-4 py-2.5 text-sm font-semibold text-ink-900 hover:bg-ink-50"
          >
            지식 검색으로
          </button>
        ) : null}
      </div>

      {embeddingResult ? (
        <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
          <p className="text-sm font-semibold text-emerald-900">
            저장 완료 · {embeddingResult.embeddedCount}개 청크
          </p>
          <p className="text-xs text-emerald-800 mt-1 font-mono">
            {embeddingResult.vectorStore} / {embeddingResult.collection} · 차원{" "}
            {embeddingResult.vectorDimension} · 모델 {embeddingResult.embeddingModel}
          </p>
          {Array.isArray(embeddingResult.chunkStatuses) ? (
            <ul className="mt-3 max-h-48 overflow-y-auto space-y-2 text-xs text-emerald-900 scrollbar-thin">
              {embeddingResult.chunkStatuses.map((s) => (
                <li
                  key={s.chunkId}
                  className="flex justify-between gap-2 border-b border-emerald-100/80 pb-2"
                >
                  <span>
                    #{s.chunkIndex} · {s.status}
                  </span>
                  <span className="font-mono shrink-0">{s.vectorDimension}d</span>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : (
        <p className="mt-6 text-sm text-ink-500">
          청킹 결과가 있어야 임베딩을 진행할 수 있습니다.
        </p>
      )}
    </section>
  );
}
