import React, { useEffect, useState } from 'react';
import { FilePlus2, FileText, FileUp, LayoutTemplate, X } from 'lucide-react';
import {
  DURATION_OPTIONS,
  GRADE_OPTIONS,
  LessonTemplateInput,
  resolveSubjectPreset,
  SUBJECT_PRESETS,
  TEXTBOOK_OPTIONS,
} from '../utils/lessonTemplate';

interface QuickTemplateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onInsertOutline: (input: LessonTemplateInput) => void;
  onCreateDraft: (input: LessonTemplateInput) => void;
  onPickLocalFile?: () => void;
}

export const QuickTemplateModal: React.FC<QuickTemplateModalProps> = ({
  isOpen,
  onClose,
  onInsertOutline,
  onCreateDraft,
  onPickLocalFile,
}) => {
  const [subjectId, setSubjectId] = useState<string>('toan');
  const [customSubject, setCustomSubject] = useState<string>('');
  const [grade, setGrade] = useState<string>('Lớp 10');
  const [title, setTitle] = useState<string>('');
  const [textbook, setTextbook] = useState<string>(TEXTBOOK_OPTIONS[0]);
  const [durationMinutes, setDurationMinutes] = useState<number>(45);
  const [learningGoal, setLearningGoal] = useState<string>('');

  const activePreset = resolveSubjectPreset(subjectId);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const buildInput = (): LessonTemplateInput => ({
    subjectId,
    customSubject: subjectId === 'khac' ? customSubject : undefined,
    grade,
    title: title.trim() || activePreset.sampleTopic,
    textbook,
    durationMinutes,
    learningGoal: learningGoal.trim() || undefined,
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-[2px]"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="quick-template-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white border border-slate-200 rounded-xl shadow-xl"
      >
        <div className="h-1 bg-sky-600" aria-hidden="true" />
        <div className="p-5 sm:p-6 space-y-5">
          <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-sky-50 border border-sky-200 text-sky-700 shrink-0">
                <LayoutTemplate className="w-5 h-5" />
              </div>
              <div>
                <h2
                  id="quick-template-title"
                  className="font-display text-lg font-bold text-slate-900"
                >
                  Khởi tạo nhanh khung giáo án CV 5512
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                  Chọn môn học, khối lớp và thời lượng để tạo đề cương gợi ý hoặc bản nháp chuẩn Phụ lục IV.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng hộp thoại khởi tạo khung giáo án"
              className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <span className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Chọn môn học
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {SUBJECT_PRESETS.map((preset) => {
                  const selected = preset.id === subjectId;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setSubjectId(preset.id)}
                      className={`px-3 py-2 text-xs font-semibold rounded-lg border text-left transition-colors cursor-pointer ${
                        selected
                          ? 'bg-sky-50 border-sky-600 text-sky-900'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {subjectId === 'khac' && (
              <div>
                <label
                  htmlFor="qt-custom-subject"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Tên môn học tùy chỉnh
                </label>
                <input
                  id="qt-custom-subject"
                  type="text"
                  value={customSubject}
                  onChange={(e) => setCustomSubject(e.target.value)}
                  placeholder="Ví dụ: Giáo dục địa phương, Âm nhạc, Mỹ thuật..."
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600 focus:border-sky-600"
                />
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="qt-grade"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Khối lớp
                </label>
                <select
                  id="qt-grade"
                  value={grade}
                  onChange={(e) => setGrade(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600 focus:border-sky-600"
                >
                  {GRADE_OPTIONS.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="qt-duration"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Thời lượng
                </label>
                <select
                  id="qt-duration"
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(Number(e.target.value))}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600 focus:border-sky-600"
                >
                  {DURATION_OPTIONS.map((opt) => (
                    <option key={opt.minutes} value={opt.minutes}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="qt-title"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Tên bài học / Chủ đề
                </label>
                <input
                  id="qt-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={`VD: ${activePreset.sampleTopic}`}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600 focus:border-sky-600"
                />
              </div>

              <div>
                <label
                  htmlFor="qt-textbook"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Bộ sách giáo khoa
                </label>
                <select
                  id="qt-textbook"
                  value={textbook}
                  onChange={(e) => setTextbook(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600 focus:border-sky-600"
                >
                  {TEXTBOOK_OPTIONS.map((book) => (
                    <option key={book} value={book}>
                      {book}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="qt-goal"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Trọng tâm / Yêu cầu cần đạt <span className="text-slate-400 font-normal">(không bắt buộc)</span>
              </label>
              <textarea
                id="qt-goal"
                rows={2}
                value={learningGoal}
                onChange={(e) => setLearningGoal(e.target.value)}
                placeholder="VD: Học sinh phân biệt được đặc điểm chính và hoàn thành phiếu bài tập nhóm..."
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600 focus:border-sky-600 leading-relaxed"
              />
            </div>

            <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-600 leading-relaxed">
              <span className="font-semibold text-slate-800">Gợi ý sư phạm ({activePreset.label}): </span>
              {activePreset.focusHint}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-4 border-t border-slate-200">
            {onPickLocalFile ? (
              <button
                type="button"
                onClick={onPickLocalFile}
                className="inline-flex items-center justify-center sm:justify-start gap-2 px-3 py-2 text-xs sm:text-sm font-semibold text-sky-700 hover:text-sky-800 hover:bg-sky-50 rounded-lg transition-colors cursor-pointer"
              >
                <FileUp className="w-4 h-4 shrink-0" />
                <span>Tải tệp có sẵn từ máy tính</span>
              </button>
            ) : (
              <div />
            )}
            <div className="flex flex-col-reverse sm:flex-row sm:items-center gap-2.5">
              <button
                type="button"
                onClick={() => onInsertOutline(buildInput())}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
              >
                <FileText className="w-4 h-4 text-sky-700 shrink-0" />
                <span>Chèn đề cương để AI soạn</span>
              </button>
              <button
                type="button"
                onClick={() => onCreateDraft(buildInput())}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-lg transition-colors cursor-pointer"
              >
                <FilePlus2 className="w-4 h-4 shrink-0" />
                <span>Tạo bản nháp khung 5512</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
