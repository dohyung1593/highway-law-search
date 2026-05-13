"use client";

import { useState, useRef } from "react";

interface LawResult {
  law: string;
  article: string;
  content: string;
  explanation: string;
  penalty: string | null;
  url: string;
}

interface SearchResponse {
  summary: string;
  results: LawResult[];
}

const EXAMPLES = [
  "터널 안에서 차가 고장났을 때",
  "통행료 안 내고 나왔을 때 처벌",
  "고속도로 갓길 주행 가능한 경우",
  "전기차 통행료 할인 기준",
  "고속도로 최고속도 규정",
  "졸음쉼터 설치 법적 근거",
];

export default function Home() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SearchResponse | null>(null);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleSearch(q?: string) {
    const searchQuery = q ?? query;
    if (!searchQuery.trim()) return;

    setLoading(true);
    setError("");
    setResult(null);
    if (q) setQuery(q);

    try {
      const res = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: searchQuery }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setResult(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "검색 중 오류가 발생했습니다");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* 헤더 */}
      <header className="bg-[#003D8F] text-white py-4 px-6 shadow-md">
        <div className="max-w-4xl mx-auto flex items-center gap-3">
          <div className="w-8 h-8 bg-[#FF6B00] rounded flex items-center justify-center font-bold text-sm">도</div>
          <div>
            <p className="text-xs text-blue-200 leading-none">한국도로공사</p>
            <h1 className="text-lg font-bold leading-tight">고속도로 법령 검색</h1>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-10">
        {/* 검색창 */}
        <div className="mb-8">
          <p className="text-center text-gray-500 text-sm mb-5">
            키워드 또는 상황을 자연어로 입력하면 관련 법령을 찾아드립니다
          </p>
          <div className="flex gap-2 shadow-lg rounded-xl overflow-hidden border border-gray-200 bg-white">
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              placeholder="예: 통행료 미납 시 처벌 기준이 어떻게 되나요?"
              className="flex-1 px-5 py-4 text-gray-800 outline-none text-base"
            />
            <button
              onClick={() => handleSearch()}
              disabled={loading}
              className="bg-[#003D8F] hover:bg-[#005BAC] text-white px-6 font-medium transition-colors disabled:opacity-60 flex items-center gap-2"
            >
              {loading ? (
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
                </svg>
              ) : (
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M17 11A6 6 0 115 11a6 6 0 0112 0z"/>
                </svg>
              )}
              검색
            </button>
          </div>

          {/* 예시 검색어 */}
          {!result && (
            <div className="mt-4 flex flex-wrap gap-2 justify-center">
              {EXAMPLES.map((ex) => (
                <button
                  key={ex}
                  onClick={() => handleSearch(ex)}
                  className="text-sm bg-white border border-gray-200 hover:border-[#003D8F] hover:text-[#003D8F] text-gray-600 px-3 py-1.5 rounded-full transition-colors"
                >
                  {ex}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* 에러 */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-5 py-4 mb-6">
            {error}
          </div>
        )}

        {/* 로딩 */}
        {loading && (
          <div className="text-center text-gray-500 py-16">
            <div className="text-4xl mb-3">⚖️</div>
            <p className="text-sm">관련 법령을 검색 중입니다...</p>
          </div>
        )}

        {/* 결과 */}
        {result && !loading && (
          <div>
            {/* 요약 */}
            <div className="bg-[#003D8F] text-white rounded-xl px-6 py-4 mb-6">
              <p className="text-xs text-blue-200 mb-1">AI 분석 요약</p>
              <p className="font-medium">{result.summary}</p>
            </div>

            {result.results.length === 0 ? (
              <div className="text-center text-gray-400 py-12">
                <div className="text-4xl mb-3">📋</div>
                <p>관련 법령을 찾지 못했습니다. 다른 검색어를 시도해보세요.</p>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-sm text-gray-500">{result.results.length}개의 관련 법령을 찾았습니다</p>
                {result.results.map((item, i) => (
                  <div key={i} className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                    {/* 카드 헤더 */}
                    <div className="flex items-center justify-between px-5 py-3 bg-gray-50 border-b border-gray-100">
                      <div className="flex items-center gap-3">
                        <span className="bg-[#003D8F] text-white text-xs font-bold px-2 py-0.5 rounded">
                          {item.law}
                        </span>
                        <span className="font-semibold text-gray-800">{item.article}</span>
                      </div>
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-[#003D8F] hover:underline flex items-center gap-1"
                      >
                        법령 원문
                        <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"/>
                        </svg>
                      </a>
                    </div>

                    {/* 카드 본문 */}
                    <div className="px-5 py-4 space-y-3">
                      <div>
                        <p className="text-xs text-gray-400 mb-1">조항 내용</p>
                        <p className="text-sm text-gray-700 leading-relaxed">{item.content}</p>
                      </div>
                      <div className="bg-blue-50 rounded-lg px-4 py-3">
                        <p className="text-xs text-blue-500 mb-1">쉬운 설명</p>
                        <p className="text-sm text-blue-900 leading-relaxed">{item.explanation}</p>
                      </div>
                      {item.penalty && (
                        <div className="bg-orange-50 rounded-lg px-4 py-3 flex gap-2">
                          <span className="text-orange-500 text-sm">⚠️</span>
                          <div>
                            <p className="text-xs text-orange-500 mb-0.5">처벌·제재</p>
                            <p className="text-sm text-orange-900">{item.penalty}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* 다시 검색 */}
            <div className="mt-8 text-center">
              <button
                onClick={() => { setResult(null); setQuery(""); setTimeout(() => inputRef.current?.focus(), 100); }}
                className="text-sm text-gray-500 hover:text-[#003D8F] underline"
              >
                다시 검색하기
              </button>
            </div>
          </div>
        )}
      </main>

      {/* 푸터 */}
      <footer className="border-t border-gray-100 py-4 px-6 text-center text-xs text-gray-400">
        한국도로공사 · 법령 정보는 참고용이며 정확한 내용은{" "}
        <a href="https://www.law.go.kr" target="_blank" rel="noopener noreferrer" className="text-[#003D8F] hover:underline">
          국가법령정보센터
        </a>
        에서 확인하세요
      </footer>
    </div>
  );
}
