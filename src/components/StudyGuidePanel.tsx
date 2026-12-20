import React, { useMemo, useState } from 'react';
import {
  BookOpenCheck,
  CheckCircle2,
  Circle,
  Eye,
  EyeOff,
  Lightbulb,
} from 'lucide-react';
import { PythonLabExercise } from '../types/lesson';

interface StudyGuidePanelProps {
  items: PythonLabExercise[];
  lessonTitle: string;
}

export const StudyGuidePanel: React.FC<StudyGuidePanelProps> = ({
  items,
  lessonTitle,
}) => {
  const safeItems = useMemo(() => items.filter((item) => item && item.title), [items]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [showHintMap, setShowHintMap] = useState<Record<string, boolean>>({});
  const [showSolutionMap, setShowSolutionMap] = useState<Record<string, boolean>>({});
  const [completedMap, setCompletedMap] = useState<Record<string, boolean>>({});

  if (safeItems.length === 0) {
    return null;
  }

  const activeItem = safeItems[activeIndex] ?? safeItems[0];
  const completedCount = safeItems.filter((item) => completedMap[item.id]).length;
  const progressPercent = Math.round((completedCount / safeItems.length) * 100);
  const isHintOpen = Boolean(showHintMap[activeItem.id]);
  const isSolutionOpen = Boolean(showSolutionMap[activeItem.id]);
  const isCompleted = Boolean(completedMap[activeItem.id]);

  return (
    <section
      aria-labelledby="study-guide-heading"
      className="bg-white border border-slate-200 rounded-xl p-6 space-y-5"
    >
      {/* Header & progress summary */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <BookOpenCheck className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
          <div>
            <h3 id="study-guide-heading" className="font-display text-lg font-bold text-slate-900">
              Phiếu tự học &amp; Ôn tập trọng tâm
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Thực hiện từng nhiệm vụ gắn với bài &ldquo;{lessonTitle}&rdquo; — mở gợi ý trước khi xem đáp án.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="w-28 h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-600 transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <span className="text-xs font-semibold tabular-nums text-emerald-700">
            {completedCount}/{safeItems.length} đã hiểu
          </span>
        </div>
      </div>

      {/* Activity Tabs */}
      <div
        role="tablist"
        aria-label="Chọn nhiệm vụ ôn tập"
        className="flex flex-wrap gap-2"
      >
        {safeItems.map((item, idx) => {
          const isCurrent = idx === activeIndex;
          const isDone = Boolean(completedMap[item.id]);
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isCurrent}
              onClick={() => setActiveIndex(idx)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                isCurrent
                  ? 'bg-emerald-700 border-emerald-700 text-white'
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {isDone ? (
                <CheckCircle2
                  className={`w-3.5 h-3.5 shrink-0 ${
                    isCurrent ? 'text-emerald-200' : 'text-emerald-600'
                  }`}
                />
              ) : (
                <Circle
                  className={`w-3.5 h-3.5 shrink-0 ${
                    isCurrent ? 'text-emerald-200' : 'text-slate-400'
                  }`}
                />
              )}
              <span>Nhiệm vụ {idx + 1}</span>
            </button>
          );
        })}
      </div>

      {/* Active Task Card */}
      <article className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="space-y-2">
          <h4 className="font-display text-base font-bold text-slate-900">
            {activeItem.title}
          </h4>
          <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
            {activeItem.prompt}
          </p>
        </div>

        {/* Optional Key Summary / Reference Box (from starterCode when it holds concise notes) */}
        {activeItem.starterCode?.trim() && (
          <div className="bg-white border border-slate-200 border-l-4 border-l-sky-500 rounded-lg p-4 space-y-1">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-sky-700">
              Điểm tựa kiến thức / Ví dụ gợi mở
            </p>
            <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
              {activeItem.starterCode.trim()}
            </p>
          </div>
        )}

        {/* Action Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            {activeItem.expectedHint?.trim() && (
              <button
                type="button"
                onClick={() =>
                  setShowHintMap((prev) => ({ ...prev, [activeItem.id]: !isHintOpen }))
                }
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                  isHintOpen
                    ? 'bg-amber-50 border-amber-300 text-amber-900'
                    : 'bg-white border-slate-300 text-slate-700 hover:bg-amber-50 hover:border-amber-200 hover:text-amber-800'
                }`}
              >
                <Lightbulb className="w-3.5 h-3.5" />
                <span>{isHintOpen ? 'Ẩn gợi ý' : 'Xem gợi ý tư duy'}</span>
              </button>
            )}

            {activeItem.sampleSolution?.trim() && (
              <button
                type="button"
                onClick={() =>
                  setShowSolutionMap((prev) => ({
                    ...prev,
                    [activeItem.id]: !isSolutionOpen,
                  }))
                }
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                  isSolutionOpen
                    ? 'bg-indigo-50 border-indigo-300 text-indigo-900'
                    : 'bg-white border-slate-300 text-slate-700 hover:bg-indigo-50 hover:border-indigo-200 hover:text-indigo-800'
                }`}
              >
                {isSolutionOpen ? (
                  <EyeOff className="w-3.5 h-3.5" />
                ) : (
                  <Eye className="w-3.5 h-3.5" />
                )}
                <span>{isSolutionOpen ? 'Ẩn đáp án' : 'Xem đáp án / Hướng dẫn'}</span>
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() =>
              setCompletedMap((prev) => ({ ...prev, [activeItem.id]: !isCompleted }))
            }
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
              isCompleted
                ? 'bg-emerald-600 border-emerald-600 text-white'
                : 'bg-white border-emerald-300 text-emerald-800 hover:bg-emerald-50'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{isCompleted ? 'Đã nắm vững' : 'Đánh dấu đã hiểu'}</span>
          </button>
        </div>

        {/* Hint Panel */}
        {isHintOpen && activeItem.expectedHint?.trim() && (
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 text-sm text-amber-950 leading-relaxed">
            <strong className="font-semibold text-amber-900">Gợi ý: </strong>
            {activeItem.expectedHint}
          </div>
        )}

        {/* Answer / Guide Panel */}
        {isSolutionOpen && activeItem.sampleSolution?.trim() && (
          <div className="bg-indigo-50/70 border border-indigo-200 rounded-lg p-4 space-y-1.5">
            <p className="text-xs font-semibold text-indigo-800">
              Hướng dẫn &amp; Đáp án tham khảo
            </p>
            <p className="text-sm text-slate-800 leading-relaxed whitespace-pre-line">
              {activeItem.sampleSolution}
            </p>
          </div>
        )}
      </article>
    </section>
  );
};
