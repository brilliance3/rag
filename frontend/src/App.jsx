import { useCallback, useEffect, useMemo, useState } from "react";
import StepLayout from "./components/StepLayout.jsx";
import InputPanel, { SAMPLE_TEXT } from "./components/InputPanel.jsx";
import ChunkPanel from "./components/ChunkPanel.jsx";
import EmbeddingPanel from "./components/EmbeddingPanel.jsx";
import SearchPanel from "./components/SearchPanel.jsx";
import {
  postDocument,
  postChunks,
  postEmbeddings,
  postSearch,
  postAnswer,
  getHealth,
} from "./api/ragApi.js";

export default function App() {
  const [currentStep, setCurrentStep] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const [title, setTitle] = useState("RAG 파이프라인 데모");
  const [docCategory, setDocCategory] = useState("general");
  const [rawText, setRawText] = useState("");

  const [documentId, setDocumentId] = useState(null);

  const [chunkSize, setChunkSize] = useState(500);
  const [chunkOverlap, setChunkOverlap] = useState(100);
  const [separator, setSeparator] = useState("paragraph");
  const [chunks, setChunks] = useState([]);

  const [embeddingModelChoice, setEmbeddingModelChoice] = useState(
    "text-embedding-3-small",
  );
  const [embeddingResult, setEmbeddingResult] = useState(null);

  const [query, setQuery] = useState("임베딩은 무엇인가?");
  const [topK, setTopK] = useState(5);
  const [similarityThreshold, setSimilarityThreshold] = useState(0);
  const [searchResults, setSearchResults] = useState([]);
  const [answer, setAnswer] = useState("");
  const [answerSources, setAnswerSources] = useState([]);

  const [health, setHealth] = useState(null);

  useEffect(() => {
    getHealth()
      .then(setHealth)
      .catch(() => setHealth({ ok: false }));
  }, []);

  const embeddingModelUsed = embeddingResult?.embeddingModel || embeddingModelChoice;

  const runRegister = useCallback(async () => {
    setError("");
    setBusy(true);
    try {
      const doc = await postDocument({
        title,
        sourceType: "text",
        docCategory,
        rawText,
      });
      setDocumentId(doc.documentId);
      setChunks([]);
      setEmbeddingResult(null);
      setSearchResults([]);
      setAnswer("");
      setAnswerSources([]);
      setCurrentStep(2);
    } catch (e) {
      setError(e.message || "문서 등록 실패");
    } finally {
      setBusy(false);
    }
  }, [title, docCategory, rawText]);

  const runChunking = useCallback(async () => {
    setError("");
    setBusy(true);
    try {
      const res = await postChunks({
        documentId,
        rawText,
        chunkSize,
        chunkOverlap,
        separator,
        maxChunks: 100,
      });
      setChunks(res.chunks || []);
      if (res.documentId && !documentId) setDocumentId(res.documentId);
    } catch (e) {
      setError(e.message || "청킹 실패");
    } finally {
      setBusy(false);
    }
  }, [documentId, rawText, chunkSize, chunkOverlap, separator]);

  const runEmbed = useCallback(async () => {
    setError("");
    setBusy(true);
    try {
      const res = await postEmbeddings({
        documentId,
        chunks: chunks.map((c) => ({
          chunkId: c.chunkId,
          chunkIndex: c.chunkIndex,
          content: c.content,
          metadata: c.metadata,
        })),
        replaceCollection: true,
        embeddingModel: embeddingModelChoice,
      });
      setEmbeddingResult(res);
      setSearchResults([]);
      setAnswer("");
      setAnswerSources([]);
    } catch (e) {
      setError(e.message || "임베딩 실패");
    } finally {
      setBusy(false);
    }
  }, [documentId, chunks, embeddingModelChoice]);

  const runSearch = useCallback(async () => {
    setError("");
    setBusy(true);
    try {
      const res = await postSearch({
        query,
        topK,
        similarityThreshold,
        embeddingModel: embeddingModelUsed,
      });
      setSearchResults(res.results || []);
      setAnswer("");
      setAnswerSources([]);
    } catch (e) {
      setError(e.message || "검색 실패");
    } finally {
      setBusy(false);
    }
  }, [query, topK, similarityThreshold, embeddingModelUsed]);

  const runAnswer = useCallback(async () => {
    setError("");
    setBusy(true);
    try {
      const res = await postAnswer({
        query,
        retrievedChunks: searchResults.map((r) => ({
          chunkId: r.chunkId,
          content: r.content,
          metadata: r.metadata,
        })),
      });
      setAnswer(res.answer || "");
      setAnswerSources(res.sources || []);
    } catch (e) {
      setError(e.message || "답변 생성 실패");
    } finally {
      setBusy(false);
    }
  }, [query, searchResults]);

  const loadSample = useCallback(() => {
    setTitle("RAG 기본 개념 샘플");
    setRawText(SAMPLE_TEXT);
  }, []);

  const sidebar = useMemo(
    () => (
      <div className="space-y-4">
        <div className="rounded-2xl border border-ink-200 bg-white p-5 shadow-panel">
          <h2 className="text-sm font-semibold text-ink-900">파이프라인 상태</h2>
          <dl className="mt-3 space-y-2 text-sm text-ink-700">
            <div className="flex justify-between gap-2">
              <dt className="text-ink-500">벡터 저장소</dt>
              <dd className="font-medium text-right">
                {!health?.ok ? (
                  <span className="text-amber-700">확인 필요</span>
                ) : health?.vectorStore === "memory" ? (
                  <span className="text-emerald-700">메모리 (로컬)</span>
                ) : (
                  <span className="text-emerald-700">Chroma</span>
                )}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-ink-500">문서 ID</dt>
              <dd className="font-mono text-xs truncate max-w-[12rem]" title={documentId}>
                {documentId || "—"}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-ink-500">원문 길이</dt>
              <dd>{rawText.length.toLocaleString()}자</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-ink-500">청크 수</dt>
              <dd>{chunks.length}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-ink-500">임베딩</dt>
              <dd>{embeddingResult?.status === "stored" ? "완료" : "대기"}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-ink-500">검색 결과</dt>
              <dd>{searchResults.length}건</dd>
            </div>
          </dl>
        </div>

        <div className="rounded-2xl border border-ink-200 bg-white p-5 shadow-panel">
          <h2 className="text-sm font-semibold text-ink-900">입력 원문 미리보기</h2>
          <pre className="mt-3 max-h-56 overflow-y-auto whitespace-pre-wrap text-xs leading-relaxed text-ink-700 bg-ink-50/80 rounded-lg p-3 border border-ink-100 scrollbar-thin">
            {rawText.trim() ? rawText.slice(0, 1200) + (rawText.length > 1200 ? "…" : "") : "—"}
          </pre>
        </div>

        {!health?.ok ? (
          <div className="rounded-xl border border-amber-200 bg-amber-50/80 p-4 text-xs text-amber-950 leading-relaxed">
            <p className="font-semibold">벡터 저장소 연결 실패</p>
            <p className="mt-1">
              Chroma를 쓰는 경우 예:{" "}
              <code className="font-mono bg-white/70 px-1 rounded">
                docker run -p 8000:8000 chromadb/chroma
              </code>
            </p>
          </div>
        ) : health?.vectorStore === "memory" ? (
          <div className="rounded-xl border border-ink-200 bg-ink-50/80 p-4 text-xs text-ink-700 leading-relaxed">
            <p className="font-semibold text-ink-800">로컬 메모리 모드</p>
            <p className="mt-1">
              Chroma 없이 동작 중입니다. 서버를 재시작하면 임베딩 데이터가 사라집니다.
            </p>
          </div>
        ) : null}
      </div>
    ),
    [
      health,
      documentId,
      rawText,
      chunks.length,
      embeddingResult,
      searchResults.length,
    ],
  );

  return (
    <StepLayout currentStep={currentStep} sidebar={sidebar}>
      {error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900">
          {error}
        </div>
      ) : null}

      {currentStep === 1 ? (
        <InputPanel
          title={title}
          setTitle={setTitle}
          docCategory={docCategory}
          setDocCategory={setDocCategory}
          rawText={rawText}
          setRawText={setRawText}
          busy={busy}
          onSubmit={runRegister}
          onLoadSample={loadSample}
        />
      ) : null}

      {currentStep === 2 ? (
        <>
          <ChunkPanel
            chunkSize={chunkSize}
            setChunkSize={setChunkSize}
            chunkOverlap={chunkOverlap}
            setChunkOverlap={setChunkOverlap}
            separator={separator}
            setSeparator={setSeparator}
            chunks={chunks}
            busy={busy}
            documentId={documentId}
            onRunChunking={runChunking}
            onNext={() => setCurrentStep(3)}
          />
          <p className="text-sm text-ink-500">
            이전 단계로 돌아가려면 아래에서 정보입력을 다시 열 수 있습니다.
          </p>
          <button
            type="button"
            className="text-sm font-medium text-accent-dim hover:underline"
            onClick={() => setCurrentStep(1)}
          >
            ← 1단계 정보입력
          </button>
        </>
      ) : null}

      {currentStep === 3 ? (
        <>
          <EmbeddingPanel
            embeddingModelChoice={embeddingModelChoice}
            setEmbeddingModelChoice={setEmbeddingModelChoice}
            embeddingResult={embeddingResult}
            busy={busy}
            chunks={chunks}
            onEmbed={runEmbed}
            onNext={() => setCurrentStep(4)}
          />
          <button
            type="button"
            className="text-sm font-medium text-accent-dim hover:underline"
            onClick={() => setCurrentStep(2)}
          >
            ← 2단계 청킹
          </button>
        </>
      ) : null}

      {currentStep === 4 ? (
        <>
          <SearchPanel
            query={query}
            setQuery={setQuery}
            topK={topK}
            setTopK={setTopK}
            similarityThreshold={similarityThreshold}
            setSimilarityThreshold={setSimilarityThreshold}
            results={searchResults}
            answer={answer}
            answerSources={answerSources}
            busy={busy}
            onSearch={runSearch}
            onAnswer={runAnswer}
          />
          <button
            type="button"
            className="text-sm font-medium text-accent-dim hover:underline"
            onClick={() => setCurrentStep(3)}
          >
            ← 3단계 임베딩
          </button>
        </>
      ) : null}
    </StepLayout>
  );
}
