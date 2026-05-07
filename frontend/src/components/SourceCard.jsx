export default function SourceCard({
  rank,
  chunkIndex,
  score,
  title,
  content,
  chunkId,
  previewMax = 280,
}) {
  const preview =
    content.length > previewMax ? `${content.slice(0, previewMax).trim()}…` : content;

  return (
    <article className="rounded-xl border border-ink-200 bg-white p-4 shadow-panel">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-sm font-semibold text-ink-900">
          {rank}. 청크 #{chunkIndex ?? "—"}
          {title ? (
            <span className="font-normal text-ink-500"> · {title}</span>
          ) : null}
        </h3>
        {score != null ? (
          <span className="font-mono text-xs font-medium text-accent-dim bg-accent/10 px-2 py-0.5 rounded-md">
            유사도 {typeof score === "number" ? score.toFixed(3) : score}
          </span>
        ) : null}
      </div>
      <p className="mt-3 text-sm text-ink-700 leading-relaxed whitespace-pre-wrap">
        {preview}
      </p>
      {chunkId ? (
        <p className="mt-2 font-mono text-[11px] text-ink-400 truncate" title={chunkId}>
          {chunkId}
        </p>
      ) : null}
    </article>
  );
}
