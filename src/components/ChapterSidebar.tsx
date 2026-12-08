import { CheckCircle2, ChevronDown, ChevronRight, Circle, FlaskConical } from 'lucide-react';
import React, { useState } from 'react';
import { CHAPTERS, SLIDES } from '../data/curriculum';

interface ChapterSidebarProps {
  isOpen: boolean;
  currentPageId: number;
  completedIds: number[];
  bookmarkedIds: number[];
  onSelectPage: (pageId: number) => void;
  onCloseMobile: () => void;
}

export const ChapterSidebar: React.FC<ChapterSidebarProps> = ({
  isOpen,
  currentPageId,
  completedIds,
  bookmarkedIds,
  onSelectPage,
  onCloseMobile,
}) => {
  const currentSlide = SLIDES.find((s) => s.id === currentPageId) ?? SLIDES[0];
  const [expandedChapters, setExpandedChapters] = useState<Record<number, boolean>>(() => ({
    [currentSlide.chapterId]: true,
  }));

  if (!isOpen) return null;

  const toggleChapter = (chapterId: number) => {
    setExpandedChapters((prev) => ({
      ...prev,
      [chapterId]: !prev[chapterId],
    }));
  };

  return (
    <aside
      aria-label="Course chapters and pages"
      className="w-72 shrink-0 border-r border-slate-200 bg-white flex flex-col h-full overflow-hidden"
    >
      <div className="border-b border-slate-200 px-4 py-3">
        <div className="text-xs font-semibold text-slate-900">Curriculum Contents</div>
        <div className="mt-0.5 text-xs text-slate-500 tabular-nums">
          {completedIds.length} of {SLIDES.length} pages completed
        </div>
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full bg-cyan-600 transition-all"
            style={{ width: `${(completedIds.length / SLIDES.length) * 100}%` }}
          />
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto p-2 space-y-1">
        {CHAPTERS.map((chapter) => {
          const chapterSlides = SLIDES.filter((s) => s.chapterId === chapter.id);
          const isExpanded =
            expandedChapters[chapter.id] ?? chapter.id === currentSlide.chapterId;
          const chapterDoneCount = chapterSlides.filter((s) =>
            completedIds.includes(s.id)
          ).length;

          return (
            <div key={chapter.id} className="rounded-md">
              <button
                type="button"
                onClick={() => toggleChapter(chapter.id)}
                className="flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-2 text-left text-xs font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
              >
                <span className="min-w-0 truncate">
                  {chapter.number}. {chapter.title}
                </span>
                <span className="flex shrink-0 items-center gap-1.5 text-[11px] font-normal text-slate-400 tabular-nums">
                  <span>
                    {chapterDoneCount}/{chapterSlides.length}
                  </span>
                  {isExpanded ? (
                    <ChevronDown className="h-3.5 w-3.5" />
                  ) : (
                    <ChevronRight className="h-3.5 w-3.5" />
                  )}
                </span>
              </button>

              {isExpanded && (
                <ul className="mt-0.5 space-y-0.5 pl-2">
                  {chapterSlides.map((slide) => {
                    const isCurrent = slide.id === currentPageId;
                    const isDone = completedIds.includes(slide.id);

                    return (
                      <li key={slide.id}>
                        <button
                          type="button"
                          onClick={() => {
                            onSelectPage(slide.id);
                            onCloseMobile();
                          }}
                          className={`flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-left text-xs transition-colors cursor-pointer ${
                            isCurrent
                              ? 'bg-blue-50 font-semibold text-blue-900'
                              : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                          }`}
                        >
                          <span className="flex min-w-0 items-center gap-2">
                            {isDone ? (
                              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                            ) : (
                              <Circle
                                className={`h-3.5 w-3.5 shrink-0 ${
                                  isCurrent ? 'text-blue-600' : 'text-slate-300'
                                }`}
                              />
                            )}
                            <span className="truncate tabular-nums">
                              {slide.id}. {slide.title}
                            </span>
                          </span>
                          <span className="flex shrink-0 items-center gap-1">
                            {slide.labId && (
                              <FlaskConical
                                className="h-3 w-3 text-cyan-600"
                                aria-label="Includes interactive lab"
                              />
                            )}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
      </nav>
    </aside>
  );
};
