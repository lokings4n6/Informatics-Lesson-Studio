import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Compass,
  Lightbulb,
} from 'lucide-react';
import { ConceptNode } from '../types/lesson';
import { cleanStudentText } from '../utils/videoVisuals';
import { cleanStudentExampleNote, splitReadableLines } from '../utils/studentStudy';

interface LessonKnowledgeBoardProps {
  title: string;
  subtitle: string;
  nodes: ConceptNode[];
}

const CARD_ACCENTS = [
  {
    activeBg: 'bg-sky-600 border-sky-600 text-white shadow-sm',
    idleBg: 'bg-white border-slate-200 hover:border-sky-300 hover:bg-sky-50/40',
    badgeActive: 'bg-white/20 text-white',
    badgeIdle: 'bg-sky-50 text-sky-700',
    roleText: 'text-sky-700',
    borderLeft: 'border-l-sky-500',
    noteBg: 'bg-sky-50/60 border-sky-200',
    noteHeading: 'text-sky-900',
  },
  {
    activeBg: 'bg-emerald-600 border-emerald-600 text-white shadow-sm',
    idleBg: 'bg-white border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/40',
    badgeActive: 'bg-white/20 text-white',
    badgeIdle: 'bg-emerald-50 text-emerald-700',
    roleText: 'text-emerald-700',
    borderLeft: 'border-l-emerald-500',
    noteBg: 'bg-emerald-50/60 border-emerald-200',
    noteHeading: 'text-emerald-900',
  },
  {
    activeBg: 'bg-amber-600 border-amber-600 text-white shadow-sm',
    idleBg: 'bg-white border-slate-200 hover:border-amber-300 hover:bg-amber-50/40',
    badgeActive: 'bg-white/20 text-white',
    badgeIdle: 'bg-amber-50 text-amber-700',
    roleText: 'text-amber-700',
    borderLeft: 'border-l-amber-500',
    noteBg: 'bg-amber-50/60 border-amber-200',
    noteHeading: 'text-amber-900',
  },
  {
    activeBg: 'bg-indigo-600 border-indigo-600 text-white shadow-sm',
    idleBg: 'bg-white border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/40',
    badgeActive: 'bg-white/20 text-white',
    badgeIdle: 'bg-indigo-50 text-indigo-700',
    roleText: 'text-indigo-700',
    borderLeft: 'border-l-indigo-500',
    noteBg: 'bg-indigo-50/60 border-indigo-200',
    noteHeading: 'text-indigo-900',
  },
];

export const LessonKnowledgeBoard: React.FC<LessonKnowledgeBoardProps> = ({
  title,
  subtitle,
  nodes,
}) => {
  const safeNodes = useMemo(
    () => (nodes || []).filter((n) => n && n.label),
    [nodes]
  );
  const [activeIndex, setActiveIndex] = useState(0);
  const [understoodMap, setUnderstoodMap] = useState<Record<string, boolean>>({});

  if (safeNodes.length === 0) return null;

  const safeIdx = Math.min(activeIndex, safeNodes.length - 1);
  const activeNode = safeNodes[safeIdx];
  const accent = CARD_ACCENTS[safeIdx % CARD_ACCENTS.length];
  const understoodCount = safeNodes.filter((n) => understoodMap[n.id]).length;
  const progressPercent = Math.round((understoodCount / safeNodes.length) * 100);
  const isUnderstood = Boolean(understoodMap[activeNode.id]);

  const cleanedNote = cleanStudentExampleNote(activeNode.exampleCode);
  const noteLines = cleanedNote ? splitReadableLines(cleanedNote) : [];

  return (
    <section
      aria-labelledby="lesson-knowledge-heading"
      className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <Compass className="w-5 h-5 text-sky-700 shrink-0 mt-0.5" />
          <div>
            <h3
              id="lesson-knowledge-heading"
              className="font-display text-lg font-bold text-slate-900"
            >
              {cleanStudentText(title) || 'Kiến thức trọng tâm bài học'}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {cleanStudentText(subtitle) ||
                'Chọn từng ý chính bên dưới để xem giải thích ngắn gọn và ví dụ thực tế.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="w-24 h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-sky-600 transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <span className="text-xs font-semibold tabular-nums text-sky-800">
            {understoodCount}/{safeNodes.length} ý đã nắm
          </span>
        </div>
      </div>

      {/* Interactive non-truncating step cards */}
      <div
        role="tablist"
        aria-label="Các ý chính của bài học"
        className={`grid grid-cols-1 sm:grid-cols-2 ${
          safeNodes.length >= 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'
        } gap-3`}
      >
        {safeNodes.map((node, idx) => {
          const isCurrent = idx === safeIdx;
          const cardAccent = CARD_ACCENTS[idx % CARD_ACCENTS.length];
          const isDone = Boolean(understoodMap[node.id]);
          const displayLabel = cleanStudentText(node.label).replace(/^\d+\.\s*/, '');

          return (
            <button
              key={node.id}
              type="button"
              role="tab"
              aria-selected={isCurrent}
              onClick={() => setActiveIndex(idx)}
              className={`group text-left p-4 rounded-xl border transition-all flex flex-col gap-2 cursor-pointer ${
                isCurrent ? cardAccent.activeBg : cardAccent.idleBg
              }`}
            >
              <div className="flex items-center justify-between gap-2 w-full">
                <span
                  className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold shrink-0 ${
                    isCurrent ? cardAccent.badgeActive : cardAccent.badgeIdle
                  }`}
                >
                  {idx + 1}
                </span>
                {isDone ? (
                  <CheckCircle2
                    className={`w-4 h-4 shrink-0 ${
                      isCurrent ? 'text-white' : 'text-emerald-600'
                    }`}
                  />
                ) : (
                  <Circle
                    className={`w-4 h-4 shrink-0 ${
                      isCurrent ? 'text-white/50' : 'text-slate-300'
                    }`}
                  />
                )}
              </div>

              <div className="space-y-1">
                <p
                  className={`text-sm font-bold leading-snug ${
                    isCurrent ? 'text-white' : 'text-slate-900'
                  }`}
                >
                  {displayLabel}
                </p>
                <p
                  className={`text-xs leading-snug ${
                    isCurrent ? 'text-white/85' : 'text-slate-500'
                  }`}
                >
                  {cleanStudentText(node.role)}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Focused Detail Panel */}
      <article className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4">
        <div
          className={`grid grid-cols-1 ${
            noteLines.length > 0 ? 'lg:grid-cols-12' : ''
          } gap-5 items-start`}
        >
          <div className={`${noteLines.length > 0 ? 'lg:col-span-7' : ''} space-y-2`}>
            <p className={`text-xs font-bold ${accent.roleText}`}>
              Ý {safeIdx + 1}/{safeNodes.length} · {cleanStudentText(activeNode.role)}
            </p>
            <h4 className="font-display text-base sm:text-lg font-bold text-slate-900">
              {cleanStudentText(activeNode.label).replace(/^\d+\.\s*/, '')}
            </h4>
            <p className="text-sm text-slate-700 leading-relaxed">
              {cleanStudentText(activeNode.description)}
            </p>
          </div>

          {noteLines.length > 0 && (
            <div
              className={`lg:col-span-5 ${accent.noteBg} border ${accent.borderLeft} border-l-4 rounded-xl p-4 space-y-2`}
            >
              <div className="flex items-center gap-1.5">
                <Lightbulb className={`w-4 h-4 shrink-0 ${accent.noteHeading}`} />
                <p className={`text-xs font-bold ${accent.noteHeading}`}>
                  Ví dụ &amp; Điểm cần nhớ
                </p>
              </div>
              <ul className="space-y-1.5 text-sm text-slate-700 leading-relaxed">
                {noteLines.map((line, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="mt-2 w-1.5 h-1.5 rounded-full bg-slate-500 shrink-0" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Navigation & Mastery Check */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200/80">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
              disabled={safeIdx === 0}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Ý trước</span>
            </button>
            <button
              type="button"
              onClick={() =>
                setActiveIndex((i) => Math.min(safeNodes.length - 1, i + 1))
              }
              disabled={safeIdx === safeNodes.length - 1}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              <span>Ý tiếp</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() =>
              setUnderstoodMap((prev) => ({
                ...prev,
                [activeNode.id]: !isUnderstood,
              }))
            }
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
              isUnderstood
                ? 'bg-emerald-600 border-emerald-600 text-white'
                : 'bg-white border-emerald-300 text-emerald-800 hover:bg-emerald-50'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{isUnderstood ? 'Đã hiểu ý này' : 'Đánh dấu đã hiểu'}</span>
          </button>
        </div>
      </article>
    </section>
  );
};
