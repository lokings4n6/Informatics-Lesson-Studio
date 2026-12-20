import React, { useEffect, useRef, useState } from 'react';
import {
  BookMarked,
  BookOpen,
  ChevronDown,
  Code2,
  Download,
  FileDown,
  FileText,
  FolderArchive,
  GraduationCap,
  PlusCircle,
  Printer,
} from 'lucide-react';

export type ActiveWorkspaceTab = 'input' | 'lesson' | 'student' | 'teacher' | 'library';

interface HeaderProps {
  activeTab: ActiveWorkspaceTab;
  onSelectTab: (tab: ActiveWorkspaceTab) => void;
  onLoadSampleLesson: () => void;
  savedCount: number;
  activeLessonTitle?: string;
  onExportWord: () => void;
  onExportMarkdown: () => void;
  onPrintPdf: () => void;
  onBackupJson: () => void;
}

interface NavItemConfig {
  id: ActiveWorkspaceTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  activeText: string;
  activeBar: string;
  activeBg: string;
  topAccent: string;
}

export const NAV_CONFIG: NavItemConfig[] = [
  {
    id: 'input',
    label: 'Soạn mới',
    icon: PlusCircle,
    activeText: 'text-sky-700',
    activeBar: 'bg-sky-600',
    activeBg: 'bg-sky-50/70',
    topAccent: 'bg-sky-600',
  },
  {
    id: 'lesson',
    label: 'Giáo án',
    icon: FileText,
    activeText: 'text-indigo-700',
    activeBar: 'bg-indigo-600',
    activeBg: 'bg-indigo-50/70',
    topAccent: 'bg-indigo-600',
  },
  {
    id: 'student',
    label: 'Học sinh',
    icon: GraduationCap,
    activeText: 'text-emerald-700',
    activeBar: 'bg-emerald-600',
    activeBg: 'bg-emerald-50/70',
    topAccent: 'bg-emerald-600',
  },
  {
    id: 'teacher',
    label: 'Giáo viên',
    icon: BookMarked,
    activeText: 'text-amber-800',
    activeBar: 'bg-amber-600',
    activeBg: 'bg-amber-50/80',
    topAccent: 'bg-amber-600',
  },
  {
    id: 'library',
    label: 'Lưu trữ',
    icon: FolderArchive,
    activeText: 'text-teal-700',
    activeBar: 'bg-teal-600',
    activeBg: 'bg-teal-50/70',
    topAccent: 'bg-teal-600',
  },
];

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onSelectTab,
  onLoadSampleLesson,
  savedCount,
  activeLessonTitle,
  onExportWord,
  onExportMarkdown,
  onPrintPdf,
  onBackupJson,
}) => {
  const activeConfig = NAV_CONFIG.find((item) => item.id === activeTab) ?? NAV_CONFIG[0];
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const hasActiveLesson = Boolean(activeLessonTitle);

  useEffect(() => {
    if (!menuOpen) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  const runMenuAction = (action: () => void) => {
    setMenuOpen(false);
    action();
  };

  return (
    <header className="no-print sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      {/* Subtle 3px color strip reflecting the active workspace section */}
      <div
        aria-hidden="true"
        className={`h-[3px] w-full transition-colors duration-300 ${activeConfig.topAccent}`}
      />

      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-4 lg:gap-8">
        {/* Zone 1: Brand mark & single-line wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab('input')}
          className="inline-flex items-center gap-2 sm:gap-2.5 text-left whitespace-nowrap shrink-0 group cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 rounded-md"
        >
          <span className="w-8 h-8 rounded-lg bg-slate-900 text-sky-400 flex items-center justify-center shrink-0 group-hover:bg-sky-700 group-hover:text-white transition-colors">
            <Code2 className="w-4 h-4" />
          </span>
          <span className="font-display text-[15px] sm:text-lg font-bold tracking-tight text-slate-900">
            Informatics Lesson Studio
          </span>
        </button>

        {/* Zone 2: Clean color-coded navigation items */}
        <nav
          aria-label="Điều hướng phân hệ"
          className="hidden lg:flex items-center gap-1 h-full"
        >
          {NAV_CONFIG.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative h-full px-3.5 inline-flex items-center gap-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? `${item.activeText} ${item.activeBg} font-semibold`
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
                {item.id === 'library' && savedCount > 0 && (
                  <span
                    className={`tabular-nums text-[11px] font-semibold px-1.5 py-0.5 rounded-full ${
                      isActive ? 'bg-teal-600 text-white' : 'bg-slate-200/80 text-slate-700'
                    }`}
                  >
                    {savedCount}
                  </span>
                )}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className={`absolute bottom-0 left-0 right-0 h-0.5 ${item.activeBar}`}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Quick export & utility actions menu */}
        <div ref={menuRef} className="relative flex items-center shrink-0">
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            aria-label="Xuất nhanh"
            className="inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3.5 py-2 text-xs sm:text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
          >
            <Download className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-sky-400 shrink-0" />
            <span className="sm:hidden">Xuất</span>
            <span className="hidden sm:inline">Xuất nhanh</span>
            <ChevronDown
              className={`w-3.5 h-3.5 text-slate-300 transition-transform duration-150 ${
                menuOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {menuOpen && (
            <div
              role="menu"
              aria-label="Menu xuất nhanh và tiện ích"
              className="absolute right-0 top-full mt-2 w-64 max-w-[calc(100vw-1.5rem)] bg-white border border-slate-200 rounded-xl shadow-lg py-1.5 z-50"
            >
              <div className="px-3.5 py-2 border-b border-slate-100">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  {hasActiveLesson ? 'Giáo án đang mở' : 'Chưa mở giáo án'}
                </p>
                <p className="text-xs font-medium text-slate-700 truncate mt-0.5">
                  {activeLessonTitle || 'Mở một bài trong Lưu trữ để xuất tệp'}
                </p>
              </div>

              <div className="py-1">
                <button
                  type="button"
                  role="menuitem"
                  disabled={!hasActiveLesson}
                  onClick={() => runMenuAction(onExportWord)}
                  className="w-full px-3.5 py-2 flex items-center gap-2.5 text-left text-sm text-slate-700 hover:bg-indigo-50 hover:text-indigo-800 disabled:opacity-45 disabled:hover:bg-transparent disabled:hover:text-slate-700 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  <FileDown className="w-4 h-4 text-indigo-600 shrink-0" />
                  <div className="min-w-0">
                    <span className="block font-medium leading-tight">Xuất Word (.doc)</span>
                    <span className="block text-[11px] text-slate-500">Chuẩn UTF-8, font Times New Roman</span>
                  </div>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  disabled={!hasActiveLesson}
                  onClick={() => runMenuAction(onExportMarkdown)}
                  className="w-full px-3.5 py-2 flex items-center gap-2.5 text-left text-sm text-slate-700 hover:bg-slate-50 hover:text-slate-900 disabled:opacity-45 disabled:hover:bg-transparent disabled:hover:text-slate-700 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  <FileText className="w-4 h-4 text-slate-600 shrink-0" />
                  <div className="min-w-0">
                    <span className="block font-medium leading-tight">Xuất Markdown (.md)</span>
                    <span className="block text-[11px] text-slate-500">Dễ dán lên GitHub, Notion</span>
                  </div>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  disabled={!hasActiveLesson}
                  onClick={() => runMenuAction(onPrintPdf)}
                  className="w-full px-3.5 py-2 flex items-center gap-2.5 text-left text-sm text-slate-700 hover:bg-emerald-50 hover:text-emerald-800 disabled:opacity-45 disabled:hover:bg-transparent disabled:hover:text-slate-700 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  <Printer className="w-4 h-4 text-emerald-600 shrink-0" />
                  <div className="min-w-0">
                    <span className="block font-medium leading-tight">In / Lưu PDF (A4)</span>
                    <span className="block text-[11px] text-slate-500">Định dạng Phụ lục IV sẵn sàng in</span>
                  </div>
                </button>
              </div>

              <div className="border-t border-slate-100 my-1" />

              <div className="py-1">
                <button
                  type="button"
                  role="menuitem"
                  disabled={savedCount === 0}
                  onClick={() => runMenuAction(onBackupJson)}
                  className="w-full px-3.5 py-2 flex items-center gap-2.5 text-left text-sm text-slate-700 hover:bg-teal-50 hover:text-teal-800 disabled:opacity-45 disabled:hover:bg-transparent disabled:hover:text-slate-700 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  <FolderArchive className="w-4 h-4 text-teal-600 shrink-0" />
                  <span className="font-medium">Sao lưu kho JSON ({savedCount})</span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => runMenuAction(onLoadSampleLesson)}
                  className="w-full px-3.5 py-2 flex items-center gap-2.5 text-left text-sm text-slate-700 hover:bg-sky-50 hover:text-sky-800 transition-colors cursor-pointer"
                >
                  <BookOpen className="w-4 h-4 text-sky-600 shrink-0" />
                  <span className="font-medium">Mở bài mẫu 16</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Tablet & Mobile navigation row */}
      <nav
        aria-label="Điều hướng di động"
        className="lg:hidden border-t border-slate-200 px-3 flex items-center justify-between gap-1 overflow-x-auto bg-white"
      >
        {NAV_CONFIG.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`py-2.5 px-2.5 inline-flex items-center gap-1.5 text-xs whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                isActive
                  ? `${item.activeText} font-semibold ${item.activeBar.replace('bg-', 'border-')}`
                  : 'border-transparent text-slate-600 font-medium hover:text-slate-900'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span>{item.label}</span>
              {item.id === 'library' && savedCount > 0 && (
                <span className="tabular-nums text-[10px] font-semibold px-1.5 py-0.2 bg-slate-200 text-slate-700 rounded-full">
                  {savedCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </header>
  );
};
