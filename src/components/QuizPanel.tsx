import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, Lightbulb, RotateCcw } from 'lucide-react';
import { QuizQuestion } from '../types/lesson';

interface QuizPanelProps {
  questions: QuizQuestion[];
}

export const QuizPanel: React.FC<QuizPanelProps> = ({ questions }) => {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});

  const correctCount = questions.filter(
    (q) => selectedAnswers[q.id] === q.correctIndex
  ).length;

  const handleSelectOption = (questionId: string, optionIdx: number) => {
    setSelectedAnswers((prev) => ({ ...prev, [questionId]: optionIdx }));
  };

  const handleResetQuiz = () => {
    setSelectedAnswers({});
  };

  return (
    <section
      aria-labelledby="quiz-panel-heading"
      className="bg-white border border-slate-200 rounded-xl p-6 space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-slate-200">
        <div>
          <h3 id="quiz-panel-heading" className="font-display text-lg font-bold text-slate-900">
            Bài tập trắc nghiệm củng cố
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Khi chọn đáp án chưa đúng, hệ thống sẽ tự động hiển thị Gợi ý tư duy để em thử lại.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold text-slate-800 tabular-nums">
            Điểm: {correctCount}/{questions.length}
          </span>
          <button
            type="button"
            onClick={handleResetQuiz}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Làm lại</span>
          </button>
        </div>
      </div>

      <div className="space-y-6">
        {questions.map((q, qIdx) => {
          const chosen = selectedAnswers[q.id];
          const hasAnswered = chosen !== undefined;
          const isCorrect = hasAnswered && chosen === q.correctIndex;
          const isWrong = hasAnswered && chosen !== q.correctIndex;

          return (
            <div
              key={q.id}
              className="p-5 border border-slate-200 rounded-xl space-y-3.5 bg-slate-50/40"
            >
              <p className="text-sm font-bold text-slate-900 leading-relaxed">
                <span className="text-sky-700 tabular-nums mr-1.5">Câu {qIdx + 1}.</span>
                {q.question}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {q.options.map((opt, optIdx) => {
                  const isThisSelected = chosen === optIdx;
                  const optionLetter = String.fromCharCode(65 + optIdx);

                  let btnStyle =
                    'bg-white border-slate-200 text-slate-800 hover:border-sky-400 hover:bg-sky-50/40';
                  if (isThisSelected && optIdx === q.correctIndex) {
                    btnStyle = 'bg-emerald-50 border-emerald-500 text-emerald-950 font-semibold';
                  } else if (isThisSelected && optIdx !== q.correctIndex) {
                    btnStyle = 'bg-red-50 border-red-400 text-red-950';
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      onClick={() => handleSelectOption(q.id, optIdx)}
                      aria-pressed={isThisSelected}
                      className={`p-3 text-left text-sm rounded-lg border transition-colors flex items-start gap-2.5 cursor-pointer ${btnStyle}`}
                    >
                      <span className="font-mono text-xs font-bold mt-0.5 shrink-0">
                        {optionLetter}.
                      </span>
                      <span className="leading-snug">{opt}</span>
                    </button>
                  );
                })}
              </div>

              {/* Wrong Answer -> Reveal Hint immediately */}
              {isWrong && (
                <div
                  role="status"
                  className="p-3.5 bg-amber-50 border border-amber-200 rounded-lg space-y-1.5"
                >
                  <div className="flex items-center gap-1.5 text-xs font-bold text-red-800">
                    <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                    <span>Chưa chính xác — Hãy xem gợi ý và chọn lại đáp án:</span>
                  </div>
                  <div className="flex items-start gap-2 text-xs text-amber-950 leading-relaxed">
                    <Lightbulb className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <span>{q.hint}</span>
                  </div>
                </div>
              )}

              {/* Correct Answer -> Reveal Explanation */}
              {isCorrect && (
                <div
                  role="status"
                  className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-lg space-y-1"
                >
                  <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-900">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Chính xác!</span>
                  </div>
                  <p className="text-xs text-emerald-900 leading-relaxed">{q.explanation}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
