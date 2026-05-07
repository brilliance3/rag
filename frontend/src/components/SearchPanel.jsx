import SourceCard from "./SourceCard.jsx";

export default function SearchPanel({
  query,
  setQuery,
  topK,
  setTopK,
  similarityThreshold,
  setSimilarityThreshold,
  results,
  answer,
  answerSources,
  busy,
  onSearch,
  onAnswer,
}) {
  return (
    <section className="rounded-2xl border border-ink-200 bg-white p-6 shadow-panel">
      <h2 className="text-lg font-semibold text-ink-950">4단계 · 지식 검색 · 근거 답변</h2>
      <p className="text-sm text-ink-600 mt-1">
        질문을 벡터화해 유사 청크를 찾고, 검색 근거와 점수를 함께 확인한 뒤 답변을 생성합니다.
      </p>

      <label className="mt-5 block">
        <span className="text-xs font-medium text-ink-600">질문</span>
        <textarea
          className="mt-1 w-full min-h-[88px] rounded-lg border border-ink-200 bg-ink-50/50 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-accent/40"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="예: 임베딩은 무엇인가?"
        />
      </label>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <label className="block">
          <div className="flex justify-between text-xs font-medium text-ink-600">
            <span>Top-K</span>
            <span className="font-mono">{topK}</span>
          </div>
          <input
            type="range"
            min={1}
            max={12}
            step={1}
            value={topK}
            onChange={(e) => setTopK(Number(e.target.value))}
            className="mt-2 w-full accent-accent"
          />
        </label>
        <label className="block">
          <div className="flex justify-between text-xs font-medium text-ink-600">
            <span>유사도 하한 (0 = 필터 없음)</span>
            <span className="font-mono">{similarityThreshold.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min={0}
            max={0.95}
            step={0.05}
            value={similarityThreshold}
            onChange={(e) => setSimilarityThreshold(Number(e.target.value))}
            className="mt-2 w-full accent-accent"
          />
        </label>
      </div>

      <div className="mt-5 flex flex-wrap gap-3">
        <button
          type="button"
          disabled={busy || !query.trim()}
          onClick={onSearch}
          className="rounded-lg bg-ink-950 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-40 hover:bg-ink-900"
        >
          유사 청크 검색
        </button>
        <button
          type="button"
          disabled={busy || !query.trim() || results.length === 0}
          onClick={onAnswer}
          className="rounded-lg border border-ink-200 bg-white px-4 py-2.5 text-sm font-semibold text-ink-900 disabled:opacity-40 hover:bg-ink-50"
        >
          근거 기반 답변 생성
        </button>
      </div>

      {results.length > 0 ? (
        <div className="mt-8">
          <h3 className="text-sm font-semibold text-ink-800">검색된 지식</h3>
          <div className="mt-3 space-y-3">
            {results.map((r, i) => (
              <SourceCard
                key={r.chunkId}
                rank={i + 1}
                chunkIndex={r.metadata?.chunkIndex}
                score={r.score}
                title={r.metadata?.title}
                content={r.content}
                chunkId={r.chunkId}
              />
            ))}
          </div>
        </div>
      ) : (
        <p className="mt-8 text-sm text-ink-500">검색 결과가 여기에 표시됩니다.</p>
      )}

      {answer ? (
        <div className="mt-8 rounded-xl border border-ink-200 bg-ink-50/50 p-5">
          <h3 className="text-sm font-semibold text-ink-900">AI 답변</h3>
          <div className="mt-3 text-sm text-ink-800 leading-relaxed whitespace-pre-wrap">
            {answer}
          </div>
          {answerSources?.length ? (
            <div className="mt-4 text-xs text-ink-600">
              <span className="font-semibold text-ink-700">참고 청크: </span>
              {answerSources.map((s) => (
                <span key={s.chunkId} className="font-mono mr-2">
                  #{s.chunkIndex ?? "—"}
                </span>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
