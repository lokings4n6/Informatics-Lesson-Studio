import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Lightbulb,
  Play,
  RotateCcw,
  Terminal,
} from 'lucide-react';
import { PythonLabExercise } from '../types/lesson';
import { PythonRunResult, runSafePython } from '../utils/pythonSandbox';

interface PythonSandboxProps {
  labs: PythonLabExercise[];
}

export const PythonSandbox: React.FC<PythonSandboxProps> = ({ labs }) => {
  const [activeLabIndex, setActiveLabIndex] = useState(0);
  const activeLab = labs[activeLabIndex] ?? labs[0];

  const [code, setCode] = useState(activeLab?.starterCode ?? '');
  const [stdinText, setStdinText] = useState(activeLab?.sampleInput ?? '');
  const [result, setResult] = useState<PythonRunResult | null>(null);
  const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    if (activeLab) {
      setCode(activeLab.starterCode);
      setStdinText(activeLab.sampleInput);
      setResult(null);
      setShowHint(false);
    }
  }, [activeLab]);

  if (!activeLab) return null;

  const handleRun = () => {
    const runResult = runSafePython(code, stdinText);
    setResult(runResult);
  };

  const handleReset = () => {
    setCode(activeLab.starterCode);
    setStdinText(activeLab.sampleInput);
    setResult(null);
    setShowHint(false);
  };

  return (
    <section
      aria-labelledby="python-sandbox-heading"
      className="bg-white border border-slate-200 rounded-xl p-6 space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h3 id="python-sandbox-heading" className="font-display text-lg font-bold text-slate-900">
            Khung thực hành Python Sandbox an toàn
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Bộ thông dịch độc lập trên trình duyệt (không dùng eval), hỗ trợ print(), input(), biến, if/elif/else, for/while và phép toán.
          </p>
        </div>

        {/* Lab selector */}
        <div className="flex flex-wrap items-center gap-1.5">
          {labs.map((lab, idx) => (
            <button
              key={lab.id}
              type="button"
              onClick={() => setActiveLabIndex(idx)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                idx === activeLabIndex
                  ? 'bg-sky-700 border-sky-700 text-white'
                  : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
              }`}
            >
              Bài tập {idx + 1}
            </button>
          ))}
        </div>
      </div>

      {/* Exercise Prompt */}
      <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-sm font-bold text-slate-900">{activeLab.title}</h4>
          <button
            type="button"
            onClick={() => setShowHint((h) => !h)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 hover:text-amber-800 cursor-pointer"
          >
            <Lightbulb className="w-3.5 h-3.5" />
            <span>{showHint ? 'Ẩn gợi ý' : 'Xem gợi ý'}</span>
          </button>
        </div>
        <p className="text-sm text-slate-700 leading-relaxed">{activeLab.prompt}</p>
        {showHint && (
          <div className="mt-2 p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-900 space-y-1.5">
            <p>
              <strong>Gợi ý:</strong> {activeLab.expectedHint}
            </p>
            <p className="font-mono text-slate-800 whitespace-pre-wrap">
              Mẫu tham khảo:{'\n'}
              {activeLab.sampleSolution}
            </p>
          </div>
        )}
      </div>

      {/* 2-Column Code & Console Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between">
            <label
              htmlFor="python-code-editor"
              className="text-xs font-semibold text-slate-700"
            >
              Mã nguồn Python
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Khôi phục</span>
              </button>
              <button
                type="button"
                onClick={handleRun}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-md transition-colors cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Chạy code Python</span>
              </button>
            </div>
          </div>

          <textarea
            id="python-code-editor"
            rows={9}
            spellCheck={false}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Tab') {
                e.preventDefault();
                const target = e.currentTarget;
                const start = target.selectionStart;
                const end = target.selectionEnd;
                const next = code.substring(0, start) + '    ' + code.substring(end);
                setCode(next);
                requestAnimationFrame(() => {
                  target.selectionStart = target.selectionEnd = start + 4;
                });
              }
            }}
            className="w-full p-4 font-mono text-sm bg-slate-900 text-slate-100 border border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-600 leading-relaxed"
          />

          <div className="space-y-1.5">
            <label htmlFor="python-stdin" className="block text-xs font-medium text-slate-600">
              Dữ liệu đầu vào cho hàm input() (mỗi dòng một giá trị)
            </label>
            <textarea
              id="python-stdin"
              rows={2}
              value={stdinText}
              onChange={(e) => setStdinText(e.target.value)}
              placeholder="Ví dụ: 3665"
              className="w-full px-3 py-2 font-mono text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600"
            />
          </div>
        </div>

        {/* Output Console & Variable Inspector */}
        <div className="lg:col-span-5 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
              <Terminal className="w-3.5 h-3.5 text-slate-500" />
              <span>Kết quả đầu ra (Console)</span>
            </span>
            {result && (
              <span
                className={`inline-flex items-center gap-1 text-xs font-semibold ${
                  result.success ? 'text-emerald-700' : 'text-red-700'
                }`}
              >
                {result.success ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span className="tabular-nums">Hoàn thành ({result.stepsExecuted} bước)</span>
                  </>
                ) : (
                  <>
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>Lỗi thực thi</span>
                  </>
                )}
              </span>
            )}
          </div>

          <div
            data-testid="python-console-output"
            className="flex-1 min-h-[170px] p-4 font-mono text-xs bg-slate-950 text-emerald-300 border border-slate-800 rounded-xl overflow-auto whitespace-pre-wrap leading-relaxed"
          >
            {!result ? (
              <span className="text-slate-500">
                Nhấn &ldquo;Chạy code Python&rdquo; để xem kết quả thực thi chương trình...
              </span>
            ) : (
              <>
                {result.output ? (
                  result.output
                ) : result.success ? (
                  <span className="text-slate-400">(Chương trình chạy thành công, không có dữ liệu in ra)</span>
                ) : null}
                {result.error && (
                  <div className="mt-2 p-2.5 bg-red-950/80 border border-red-800 rounded text-red-200">
                    {result.errorLine ? `Dòng ${result.errorLine}: ` : ''}
                    {result.error}
                  </div>
                )}
              </>
            )}
          </div>

          {result && Object.keys(result.variables).length > 0 && (
            <div className="border border-slate-200 rounded-xl p-3 bg-slate-50">
              <p className="text-xs font-semibold text-slate-700 mb-2">Trạng thái biến</p>
              <div className="grid grid-cols-2 gap-2">
                {Object.entries(result.variables).map(([k, v]) => (
                  <div
                    key={k}
                    className="flex items-center justify-between px-2.5 py-1.5 bg-white border border-slate-200 rounded-md font-mono text-xs"
                  >
                    <span className="text-slate-600">{k}</span>
                    <span className="font-semibold text-slate-900 tabular-nums truncate max-w-[110px]">
                      {v}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
