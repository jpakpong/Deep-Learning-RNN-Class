import { ArrowRight, RotateCcw } from 'lucide-react';
import React from 'react';
import { CHAPTERS, COURSE_METADATA, SLIDES } from '../data/curriculum';
import { CourseProgress } from '../types/curriculum';

interface DashboardViewProps {
  progress: CourseProgress;
  onStartOrContinue: (pageId: number) => void;
  onResetProgress: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  progress,
  onStartOrContinue,
  onResetProgress,
}) => {
  const completedCount = progress.completedIds.length;
  const hasStarted = completedCount > 0 || progress.currentPageId > 1;
  const nextPageId = progress.currentPageId;

  return (
    <div className="mx-auto flex max-w-[1360px] flex-col justify-between px-5 pt-3 pb-6 space-y-6">
      {/* Hero Overview Section */}
      <section className="grid grid-cols-1 gap-6 rounded-xl border border-slate-200 bg-white p-6 lg:grid-cols-12 lg:items-stretch">
        <div className="flex flex-col justify-between space-y-5 lg:col-span-7">
          <div className="space-y-2">
            <h1 className="text-2xl font-bold leading-tight tracking-tight text-slate-900 sm:text-3xl">
              {COURSE_METADATA.title}
            </h1>
            <p className="text-base font-medium text-slate-700">
              Pakpong Jantapremjit, PhD
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onStartOrContinue(nextPageId)}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 cursor-pointer whitespace-nowrap"
            >
              <span>{hasStarted ? `Continue at Page ${nextPageId}` : 'Start Chapter 1'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Core Learning Objectives Panel */}
        <div className="flex flex-col justify-between rounded-lg border border-slate-200 bg-slate-50/70 p-4 lg:col-span-5">
          <div>
            <h2 className="mb-2 text-xs font-semibold text-slate-800">
              Learning Objectives
            </h2>
            <ul className="space-y-1.5 text-xs leading-snug text-slate-600">
              {COURSE_METADATA.objectives.map((obj, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="font-mono text-[11px] font-semibold text-blue-700 tabular-nums">
                    0{idx + 1}.
                  </span>
                  <span>{obj}</span>
                </li>
              ))}
            </ul>
          </div>

          {hasStarted && (
            <div className="mt-2.5 flex items-center justify-end border-t border-slate-200 pt-2 text-xs text-slate-500">
              <button
                type="button"
                onClick={onResetProgress}
                className="inline-flex items-center gap-1 text-slate-500 hover:text-rose-700 cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Reset</span>
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Mini 8-Chapter Curriculum Blocks (fit cleanly in 16:9) */}
      <section>
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {CHAPTERS.map((chapter) => {
            const slides = SLIDES.filter((s) => s.chapterId === chapter.id);
            const firstPage = slides[0]?.id ?? 1;

            return (
              <button
                key={chapter.id}
                type="button"
                onClick={() => onStartOrContinue(firstPage)}
                className="group flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-4 text-left transition-colors hover:border-blue-400 hover:bg-blue-50/20 cursor-pointer"
              >
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-blue-700">
                    Chapter {chapter.number}
                  </span>
                  <h3 className="mt-1 text-sm font-bold leading-snug text-slate-900 group-hover:text-blue-700">
                    {chapter.title}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600">
                    {chapter.description}
                  </p>
                </div>

                <div className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-blue-700">
                  <span>Open Chapter</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
