export default function ChunkPanel({
  chunkSize,
  setChunkSize,
  chunkOverlap,
  setChunkOverlap,
  separator,
  setSeparator,
  chunks,
  busy,
  onRunChunking,
  onNext,
  documentId,
}) {
  return (
    <section className="rounded-2xl border border-ink-200 bg-white p-6 shadow-panel">
      <h2 className="text-lg font-semibold text-ink-950">2단계 · 청킹</h2>
      <p className="text-sm text-ink-600 mt-1">
        문단(또는 문장) 우선으로 합치고, 길이 상한과 오버랩을 적용합니다.
      </p>

      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <label className="block sm:col-span-2">
          <div className="flex justify-between text-xs font-medium text-ink-600">
            <span>chunkSize (최대 글자 수)</span>
            <span className="font-mono">{chunkSize}</span>
          </div>
          <input
            type="range"
            min={200}
            max={1200}
            step={50}
            value={chunkSize}
            onChange={(e) => setChunkSize(Number(e.target.value))}
            className="mt-2 w-full accent-accent"
          />
        </label>

        <label className="block sm:col-span-2">
          <div className="flex justify-between text-xs font-medium text-ink-600">
            <span>chunkOverlap (글자 수)</span>
            <span className="font-mono">{chunkOverlap}</span>
          </div>
          <input
            type="range"
            min={0}
            max={400}
            step={10}
            value={chunkOverlap}
            onChange={(e) => setChunkOverlap(Number(e.target.value))}
            className="mt-2 w-full accent-accent"
          />
        </label>

        <label className="block sm:col-span-2">
          <span className="text-xs font-medium text-ink-600">separator</span>
          <select
            className="mt-1 w-full rounded-lg border border-ink-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-accent/40"
            value={separator}
            onChange={(e) => setSeparator(e.target.value)}
          >
            <option value="paragraph">문단 기준</option>
            <option value="sentence">문장 기준</option>
            <option value="fixed">고정 길이 슬라이스</option>
          </select>
        </label>
      </div>

      <div className="mt-5 flex flex-wrap gap-3">
        <button
          type="button"
          disabled={busy || !documentId}
          onClick={onRunChunking}
          className="rounded-lg bg-ink-950 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-40 hover:bg-ink-900"
        >
          청킹 실행
        </button>
        {chunks.length > 0 ? (
          <button
            type="button"
            onClick={onNext}
            className="rounded-lg border border-ink-200 bg-white px-4 py-2.5 text-sm font-semibold text-ink-900 hover:bg-ink-50"
          >
            임베딩 단계로
          </button>
        ) : null}
      </div>

      {chunks.length > 0 ? (
        <div className="mt-6">
          <h3 className="text-sm font-semibold text-ink-800">
            청크 목록 · 총 {chunks.length}개
          </h3>
          <ul className="mt-3 space-y-3 max-h-[420px] overflow-y-auto pr-1 scrollbar-thin">
            {chunks.map((c) => (
              <li
                key={c.chunkId}
                className="rounded-xl border border-ink-200 bg-ink-50/40 p-4"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-sm font-semibold text-ink-900">
                    청크 #{c.chunkIndex}
                  </span>
                  <span className="text-xs font-mono text-ink-500">
                    {c.charLength}자
                  </span>
                </div>
                <p className="mt-2 text-sm text-ink-700 leading-relaxed whitespace-pre-wrap">
                  {c.content.length > 320 ? `${c.content.slice(0, 320)}…` : c.content}
                </p>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="mt-6 text-sm text-ink-500">
          아직 청크가 없습니다. 설정을 조정한 뒤 &quot;청킹 실행&quot;을 눌러보세요.
        </p>
      )}
    </section>
  );
}
