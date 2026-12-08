import { CheckCircle2, FlaskConical, X } from 'lucide-react';
import React, { useState } from 'react';
import { CHAPTERS, SLIDES } from '../data/curriculum';
import { RichMathText } from './EquationRenderer';

interface SlideOverviewModalProps {
  isOpen: boolean;
  currentPageId: number;
  completedIds: number[];
  bookmarkedIds: number[];
  onSelectPage: (pageId: number) => void;
  onClose: () => void;
}

type OverviewFilter = 'all' | 'labs' | 'bookmarked' | 'completed';

export const SlideOverviewModal: React.FC<SlideOverviewModalProps> = ({
  isOpen,
  currentPageId,
  completedIds,
  bookmarkedIds,
  onSelectPage,
  onClose,
}) => {
  const [filter, setFilter] = useState<OverviewFilter>('all');

  if (!isOpen) return null;

  const matchesFilter = (slideId: number, hasLab: boolean) => {
    if (filter === 'labs') return hasLab;
    if (filter === 'bookmarked') return bookmarkedIds.includes(slideId);
    if (filter === 'completed') return completedIds.includes(slideId);
    return true;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Slide overview grid"
    >
      <div className="flex max-h-[88vh] w-full max-w-6xl flex-col rounded-xl border border-slate-200 bg-white shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 px-5 py-3.5">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Slide Overview &amp; Quick Jump
            </h2>
            <p className="text-xs text-slate-500 tabular-nums">
              {SLIDES.length} pages across 8 chapters · {completedIds.length} completed · {bookmarkedIds.length} bookmarked
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex rounded-lg bg-slate-100 p-1">
              {(
                [
                  ['all', `All (${SLIDES.length})`],
                  ['labs', 'Interactive Labs'],
                  ['bookmarked', 'Bookmarked'],
                  ['completed', 'Completed'],
                ] as Array<[OverviewFilter, string]>
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFilter(key)}
                  className={`rounded-md px-3 py-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    filter === key
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close overview"
              className="rounded-md border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {CHAPTERS.map((chapter) => {
            const visibleSlides = SLIDES.filter(
              (s) => s.chapterId === chapter.id && matchesFilter(s.id, Boolean(s.labId))
            );
            if (visibleSlides.length === 0) return null;

            return (
              <section key={chapter.id}>
                <h3 className="mb-2.5 text-sm font-semibold text-slate-900">
                  {chapter.number}. {chapter.title}
                </h3>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                  {visibleSlides.map((slide) => {
                    const isCurrent = slide.id === currentPageId;
                    const isDone = completedIds.includes(slide.id);

                    return (
                      <button
                        key={slide.id}
                        type="button"
                        onClick={() => {
                          onSelectPage(slide.id);
                          onClose();
                        }}
                        className={`flex flex-col justify-between rounded-lg border p-3 text-left transition-colors cursor-pointer ${
                          isCurrent
                            ? 'border-blue-600 bg-blue-50/50'
                            : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/70'
                        }`}
                      >
                        <div>
                          <div className="mb-1 flex items-center justify-between gap-2 text-xs text-slate-500 tabular-nums">
                            <span>Page {slide.id} · {slide.durationMinutes} min</span>
                            <span className="flex items-center gap-1.5">
                              {slide.labId && <FlaskConical className="h-3.5 w-3.5 text-cyan-600" />}
                              {isDone && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />}
                            </span>
                          </div>
                          <div className="text-sm font-semibold text-slate-900 line-clamp-1">
                            <RichMathText text={slide.title} />
                          </div>
                          <div className="mt-1 text-xs text-slate-600 line-clamp-2">
                            <RichMathText text={slide.subtitle} />
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
};
