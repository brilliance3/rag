const STEPS = [
  { id: 1, label: "정보입력", dot: "#22c55e" },
  { id: 2, label: "청킹", dot: "#ca8a04" },
  { id: 3, label: "임베딩", dot: "#9333ea" },
  { id: 4, label: "지식 검색", dot: "#ea580c" },
];

export default function StepLayout({ currentStep, children, sidebar }) {
  return (
    <div className="min-h-screen">
      <header className="border-b border-ink-200 bg-white/80 backdrop-blur-md sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-ink-500">
                교육형 · 검증형 MVP
              </p>
              <h1 className="text-2xl font-semibold text-ink-950 tracking-tight">
                RAG Flow Studio
              </h1>
              <p className="text-sm text-ink-600 mt-1">
                정보입력 → 청킹 → 임베딩 → 지식 검색 파이프라인을 화면에서 그대로 확인합니다.
              </p>
            </div>
          </div>

          <nav className="mt-5 flex flex-wrap gap-2" aria-label="단계 진행">
            {STEPS.map((s) => {
              const active = currentStep === s.id;
              const done = currentStep > s.id;
              return (
                <div
                  key={s.id}
                  className={[
                    "flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium border transition-colors",
                    active
                      ? "bg-ink-950 text-white border-ink-950 shadow-sm"
                      : done
                        ? "bg-white text-ink-700 border-ink-200"
                        : "bg-ink-100/80 text-ink-500 border-ink-200/80",
                  ].join(" ")}
                >
                  <span
                    className={[
                      "flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold",
                      active ? "bg-white/15 text-white" : "",
                    ].join(" ")}
                    style={
                      !active
                        ? {
                            background: done ? `${s.dot}22` : "rgba(212, 218, 227, 0.9)",
                            color: done ? s.dot : "#4e5c78",
                          }
                        : undefined
                    }
                  >
                    {s.id}
                  </span>
                  {s.label}
                </div>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">{children}</div>
          <aside className="lg:col-span-1 space-y-4">{sidebar}</aside>
        </div>
      </main>
    </div>
  );
}
