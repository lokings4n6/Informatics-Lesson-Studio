import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Eye,
  EyeOff,
  Layers,
  Lightbulb,
  RotateCw,
  Shuffle,
} from 'lucide-react';
import { LessonPlan5512, StudentModuleData } from '../types/lesson';
import { cleanStudentText } from '../utils/videoVisuals';
import {
  buildFlashcardsFromLesson,
  cleanStudentExampleNote,
  splitReadableLines,
} from '../utils/studentStudy';

interface QuickStudyDeckProps {
  lessonPlan: LessonPlan5512;
  student: StudentModuleData;
}

export const QuickStudyDeck: React.FC<QuickStudyDeckProps> = ({
  lessonPlan,
  student,
}) => {
  const [activeTab, setActiveTab] = useState<'flashcards' | 'scenarios'>('flashcards');

  // Flashcards state
  const baseCards = useMemo(
    () => buildFlashcardsFromLesson(lessonPlan, student),
    [lessonPlan, student]
  );
  const [cardOrder, setCardOrder] = useState<number[]>([]);
  const orderedCards = useMemo(() => {
    if (cardOrder.length !== baseCards.length) return baseCards;
    return cardOrder.map((i) => baseCards[i]).filter(Boolean);
  }, [baseCards, cardOrder]);

  const [cardIdx, setCardIdx] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [masteredCards, setMasteredCards] = useState<Record<string, boolean>>({});

  // Scenarios state
  const scenarios = useMemo(
    () => (student.pythonLabs || []).filter((item) => item && item.title),
    [student.pythonLabs]
  );
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [showHintMap, setShowHintMap] = useState<Record<string, boolean>>({});
  const [showAnswerMap, setShowAnswerMap] = useState<Record<string, boolean>>({});
  const [doneScenarioMap, setDoneScenarioMap] = useState<Record<string, boolean>>({});
  const [draftAnswerMap, setDraftAnswerMap] = useState<Record<string, string>>({});

  if (orderedCards.length === 0 && scenarios.length === 0) return null;

  const currentCard = orderedCards[Math.min(cardIdx, Math.max(0, orderedCards.length - 1))];
  const masteredCount = orderedCards.filter((c) => masteredCards[c.id]).length;
  const masteredPct =
    orderedCards.length > 0 ? Math.round((masteredCount / orderedCards.length) * 100) : 0;

  const activeScenario = scenarios[Math.min(scenarioIdx, Math.max(0, scenarios.length - 1))];
  const doneScenarioCount = scenarios.filter((s) => doneScenarioMap[s.id]).length;

  const handleShuffle = () => {
    const idxs = baseCards.map((_, i) => i);
    for (let i = idxs.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [idxs[i], idxs[j]] = [idxs[j], idxs[i]];
    }
    setCardOrder(idxs);
    setCardIdx(0);
    setIsFlipped(false);
  };

  return (
    <section
      aria-labelledby="quick-study-heading"
      className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5"
    >
      {/* Header & Mode Switch */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex items-start gap-2.5">
          <Layers className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
          <div>
            <h3
              id="quick-study-heading"
              className="font-display text-lg font-bold text-slate-900"
            >
              Thẻ ghi nhớ &amp; Tình huống vận dụng
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Ôn nhanh ý chính của bài &ldquo;{lessonPlan.tenBaiHoc}&rdquo; và luyện áp dụng vào thực tế.
            </p>
          </div>
        </div>

        <div
          role="tablist"
          aria-label="Chọn hình thức ôn tập"
          className="inline-flex bg-slate-100 p-1 rounded-lg border border-slate-200 self-start lg:self-auto"
        >
          {orderedCards.length > 0 && (
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'flashcards'}
              onClick={() => setActiveTab('flashcards')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                activeTab === 'flashcards'
                  ? 'bg-white text-emerald-800 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Thẻ ghi nhớ ({masteredCount}/{orderedCards.length})
            </button>
          )}
          {scenarios.length > 0 && (
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'scenarios'}
              onClick={() => setActiveTab('scenarios')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                activeTab === 'scenarios'
                  ? 'bg-white text-emerald-800 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Tình huống vận dụng ({doneScenarioCount}/{scenarios.length})
            </button>
          )}
        </div>
      </div>

      {/* Mode 1: Interactive 2-sided Flashcards */}
      {activeTab === 'flashcards' && currentCard && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
            <span className="font-semibold text-emerald-800">
              Thẻ {cardIdx + 1}/{orderedCards.length} · {currentCard.category}
            </span>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <div className="w-24 h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-600 transition-all duration-300"
                    style={{ width: `${masteredPct}%` }}
                  />
                </div>
                <span className="font-semibold tabular-nums text-emerald-700">
                  {masteredPct}% đã thuộc
                </span>
              </div>
              <button
                type="button"
                onClick={handleShuffle}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-medium cursor-pointer"
              >
                <Shuffle className="w-3.5 h-3.5" />
                <span>Xáo thẻ</span>
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsFlipped((f) => !f)}
            aria-label={isFlipped ? 'Lật lại mặt trước câu hỏi' : 'Lật xem đáp án ghi nhớ'}
            className={`w-full text-left rounded-2xl border-2 p-6 sm:p-8 min-h-[210px] flex flex-col justify-between transition-all cursor-pointer ${
              isFlipped
                ? 'bg-emerald-50/70 border-emerald-300'
                : 'bg-gradient-to-br from-slate-50 via-white to-sky-50/60 border-sky-200 hover:border-sky-300'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className={`text-xs font-bold uppercase tracking-wide ${
                  isFlipped ? 'text-emerald-700' : 'text-sky-700'
                }`}
              >
                {isFlipped ? 'Mặt sau · Giải thích ngắn gọn' : 'Mặt trước · Câu hỏi gợi nhớ'}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                <RotateCw className="w-3.5 h-3.5" />
                <span>Chạm để lật thẻ</span>
              </span>
            </div>

            {!isFlipped ? (
              <p className="font-display text-lg sm:text-xl font-bold text-slate-900 leading-snug my-5">
                {currentCard.frontQuestion}
              </p>
            ) : (
              <div className="space-y-3 my-4">
                <p className="text-sm sm:text-base text-slate-800 leading-relaxed whitespace-pre-line font-medium">
                  {currentCard.backAnswer}
                </p>
                {currentCard.example && (
                  <div className="bg-white/90 border border-emerald-200 rounded-lg px-3.5 py-2.5 text-xs sm:text-sm text-emerald-950 leading-relaxed whitespace-pre-line">
                    <strong className="font-semibold text-emerald-800">Gợi nhớ thêm: </strong>
                    {currentCard.example}
                  </div>
                )}
              </div>
            )}

            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>{currentCard.category}</span>
              <span className="font-medium text-slate-600">
                {masteredCards[currentCard.id] ? 'Đã đánh dấu thuộc' : 'Chưa đánh dấu'}
              </span>
            </div>
          </button>

          {/* Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setCardIdx((i) => Math.max(0, i - 1));
                  setIsFlipped(false);
                }}
                disabled={cardIdx === 0}
                className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Thẻ trước</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setCardIdx((i) => Math.min(orderedCards.length - 1, i + 1));
                  setIsFlipped(false);
                }}
                disabled={cardIdx === orderedCards.length - 1}
                className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                <span>Thẻ tiếp</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                const nextVal = !masteredCards[currentCard.id];
                setMasteredCards((prev) => ({
                  ...prev,
                  [currentCard.id]: nextVal,
                }));
              }}
              className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                masteredCards[currentCard.id]
                  ? 'bg-emerald-600 border-emerald-600 text-white'
                  : 'bg-white border-emerald-300 text-emerald-800 hover:bg-emerald-50'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{masteredCards[currentCard.id] ? 'Đã thuộc thẻ này' : 'Đánh dấu đã thuộc'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Mode 2: Applied Real-World Scenarios */}
      {activeTab === 'scenarios' && activeScenario && (() => {
        const isHintOpen = Boolean(showHintMap[activeScenario.id]);
        const isAnswerOpen = Boolean(showAnswerMap[activeScenario.id]);
        const isDone = Boolean(doneScenarioMap[activeScenario.id]);
        const cleanContextNote = cleanStudentExampleNote(activeScenario.starterCode);
        const contextLines = cleanContextNote ? splitReadableLines(cleanContextNote) : [];

        return (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {scenarios.map((item, idx) => {
                const active = idx === scenarioIdx;
                const done = Boolean(doneScenarioMap[item.id]);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setScenarioIdx(idx)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                      active
                        ? 'bg-emerald-700 border-emerald-700 text-white'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {done && (
                      <CheckCircle2
                        className={`w-3.5 h-3.5 ${
                          active ? 'text-emerald-200' : 'text-emerald-600'
                        }`}
                      />
                    )}
                    <span>Tình huống {idx + 1}</span>
                  </button>
                );
              })}
            </div>

            <article className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4">
              <div className="space-y-2">
                <h4 className="font-display text-base font-bold text-slate-900">
                  {cleanStudentText(activeScenario.title)}
                </h4>
                <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                  {cleanStudentText(activeScenario.prompt)}
                </p>
              </div>

              {contextLines.length > 0 && (
                <div className="bg-white border border-slate-200 border-l-4 border-l-sky-500 rounded-lg p-3.5 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-sky-800">
                    <Compass className="w-3.5 h-3.5 shrink-0" />
                    <p className="text-xs font-bold">Kiến thức liên quan</p>
                  </div>
                  <ul className="space-y-1 text-sm text-slate-700 leading-relaxed">
                    {contextLines.map((line, i) => (
                      <li key={i}>{line}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="space-y-1.5">
                <label
                  htmlFor={`draft-${activeScenario.id}`}
                  className="text-xs font-semibold text-slate-600 block"
                >
                  Nháp nhanh câu trả lời của em (tự suy nghĩ trước khi mở gợi ý)
                </label>
                <textarea
                  id={`draft-${activeScenario.id}`}
                  rows={2}
                  value={draftAnswerMap[activeScenario.id] || ''}
                  onChange={(e) =>
                    setDraftAnswerMap((prev) => ({
                      ...prev,
                      [activeScenario.id]: e.target.value,
                    }))
                  }
                  placeholder="Ghi ngắn gọn ý chính hoặc cách giải quyết của em..."
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 resize-y"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  {activeScenario.expectedHint?.trim() && (
                    <button
                      type="button"
                      onClick={() =>
                        setShowHintMap((prev) => ({
                          ...prev,
                          [activeScenario.id]: !isHintOpen,
                        }))
                      }
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                        isHintOpen
                          ? 'bg-amber-50 border-amber-300 text-amber-900'
                          : 'bg-white border-slate-300 text-slate-700 hover:bg-amber-50'
                      }`}
                    >
                      <Lightbulb className="w-3.5 h-3.5" />
                      <span>{isHintOpen ? 'Ẩn gợi ý' : 'Gợi ý tư duy'}</span>
                    </button>
                  )}

                  {activeScenario.sampleSolution?.trim() && (
                    <button
                      type="button"
                      onClick={() =>
                        setShowAnswerMap((prev) => ({
                          ...prev,
                          [activeScenario.id]: !isAnswerOpen,
                        }))
                      }
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                        isAnswerOpen
                          ? 'bg-indigo-50 border-indigo-300 text-indigo-900'
                          : 'bg-white border-slate-300 text-slate-700 hover:bg-indigo-50'
                      }`}
                    >
                      {isAnswerOpen ? (
                        <EyeOff className="w-3.5 h-3.5" />
                      ) : (
                        <Eye className="w-3.5 h-3.5" />
                      )}
                      <span>{isAnswerOpen ? 'Ẩn đáp án' : 'So sánh đáp án'}</span>
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setDoneScenarioMap((prev) => ({
                      ...prev,
                      [activeScenario.id]: !isDone,
                    }))
                  }
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                    isDone
                      ? 'bg-emerald-600 border-emerald-600 text-white'
                      : 'bg-white border-emerald-300 text-emerald-800 hover:bg-emerald-50'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{isDone ? 'Đã hoàn thành' : 'Đánh dấu đã hiểu'}</span>
                </button>
              </div>

              {isHintOpen && activeScenario.expectedHint?.trim() && (
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-3.5 text-sm text-amber-950 leading-relaxed">
                  <strong className="font-semibold text-amber-900">Gợi ý: </strong>
                  {cleanStudentText(activeScenario.expectedHint)}
                </div>
              )}

              {isAnswerOpen && activeScenario.sampleSolution?.trim() && (
                <div className="bg-indigo-50/70 border border-indigo-200 rounded-lg p-4 space-y-1">
                  <p className="text-xs font-bold text-indigo-900">
                    Hướng dẫn &amp; Đáp án gợi ý
                  </p>
                  <p className="text-sm text-slate-800 leading-relaxed whitespace-pre-line">
                    {cleanStudentText(activeScenario.sampleSolution)}
                  </p>
                </div>
              )}
            </article>
          </div>
        );
      })()}
    </section>
  );
};
