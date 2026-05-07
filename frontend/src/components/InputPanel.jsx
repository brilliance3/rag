import { useRef } from "react";

const DOC_TYPES = [
  { value: "general", label: "일반 문서" },
  { value: "policy", label: "정책 자료" },
  { value: "news", label: "뉴스" },
  { value: "report", label: "보고서" },
  { value: "minutes", label: "회의록" },
];

export const SAMPLE_TEXT = `RAG는 외부 지식을 검색하여 LLM 답변의 근거로 활용하는 방식이다.

청킹은 문서를 작은 단위로 나누는 과정이다. 청킹 품질은 검색 정확도와 최종 답변 품질에 결정적인 영향을 준다.

임베딩은 텍스트를 벡터로 변환하는 과정이다. 의미적으로 가까운 문장은 벡터 공간에서도 가깝게 배치되는 경향이 있다.

VectorDB는 이러한 벡터를 저장하고, 질문 벡터와의 유사도로 관련 청크를 빠르게 찾아준다.`;

export default function InputPanel({
  title,
  setTitle,
  docCategory,
  setDocCategory,
  rawText,
  setRawText,
  busy,
  onSubmit,
  onLoadSample,
}) {
  const fileRef = useRef(null);

  const onFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const name = file.name.toLowerCase();
    if (!name.endsWith(".txt") && !name.endsWith(".md")) {
      alert("MVP에서는 .txt 또는 .md 파일만 지원합니다.");
      e.target.value = "";
      return;
    }
    const text = await file.text();
    setRawText(text);
    if (!title.trim()) {
      setTitle(file.name.replace(/\.(txt|md)$/i, ""));
    }
    e.target.value = "";
  };

  return (
    <section className="rounded-2xl border border-ink-200 bg-white p-6 shadow-panel">
      <h2 className="text-lg font-semibold text-ink-950">1단계 · 정보입력</h2>
      <p className="text-sm text-ink-600 mt-1">
        원문을 입력하거나 텍스트/마크다운 파일을 업로드한 뒤 서버에 등록합니다.
      </p>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="block sm:col-span-2">
          <span className="text-xs font-medium text-ink-600">문서 제목</span>
          <input
            className="mt-1 w-full rounded-lg border border-ink-200 bg-ink-50/50 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="예: RAG 기반 지식 서비스 개요"
          />
        </label>

        <label className="block sm:col-span-2">
          <span className="text-xs font-medium text-ink-600">문서 유형</span>
          <select
            className="mt-1 w-full rounded-lg border border-ink-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent"
            value={docCategory}
            onChange={(e) => setDocCategory(e.target.value)}
          >
            {DOC_TYPES.map((d) => (
              <option key={d.value} value={d.value}>
                {d.label}
              </option>
            ))}
          </select>
        </label>

        <label className="block sm:col-span-2">
          <span className="text-xs font-medium text-ink-600">원문 텍스트</span>
          <textarea
            className="mt-1 w-full min-h-[200px] rounded-lg border border-ink-200 bg-ink-50/50 px-3 py-2 text-sm leading-relaxed outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent scrollbar-thin"
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            placeholder="긴 문서를 붙여넣거나, 샘플/파일 업로드를 사용하세요."
          />
        </label>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <input
          ref={fileRef}
          type="file"
          accept=".txt,.md,text/plain,text/markdown"
          className="hidden"
          onChange={onFile}
        />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="rounded-lg border border-ink-200 bg-white px-3 py-2 text-sm font-medium text-ink-800 hover:bg-ink-50"
        >
          파일 업로드 (.txt, .md)
        </button>
        <button
          type="button"
          onClick={onLoadSample}
          className="rounded-lg border border-ink-200 bg-white px-3 py-2 text-sm font-medium text-ink-800 hover:bg-ink-50"
        >
          샘플 데이터 불러오기
        </button>
        <span className="text-xs text-ink-500 ml-auto">
          {rawText.length.toLocaleString()}자
        </span>
      </div>

      <div className="mt-6 flex justify-end">
        <button
          type="button"
          disabled={busy || !rawText.trim()}
          onClick={onSubmit}
          className="rounded-lg bg-ink-950 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-40 hover:bg-ink-900"
        >
          문서 등록 후 청킹 단계로
        </button>
      </div>
    </section>
  );
}
