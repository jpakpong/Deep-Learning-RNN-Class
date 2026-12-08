import { ArrowRight, RotateCcw } from 'lucide-react';
import React, { useLayoutEffect, useRef, useState } from 'react';
import { CHAPTERS, COURSE_METADATA, SLIDES } from '../data/curriculum';
import { CourseProgress } from '../types/curriculum';

interface DashboardViewProps {
  progress: CourseProgress;
  onStartOrContinue: (pageId: number) => void;
  onResetProgress: () => void;
}

const DASHBOARD_16_9 = { width: 1280, height: 720 };

export const DashboardView: React.FC<DashboardViewProps> = ({
  progress,
  onStartOrContinue,
  onResetProgress,
}) => {
  const completedCount = progress.completedIds.length;
  const hasStarted = completedCount > 0 || progress.currentPageId > 1;
  const nextPageId = progress.currentPageId;

  const stageRef = useRef<HTMLDivElement | null>(null);
  const [stageSize, setStageSize] = useState<{ width: number; height: number }>({
    width: 0,
    height: 0,
  });

  useLayoutEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const updateSize = () => {
      setStageSize({
        width: el.clientWidth,
        height: el.clientHeight,
      });
    };

    updateSize();
    const rafId = window.requestAnimationFrame(updateSize);

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(updateSize);
      observer.observe(el);
    }

    window.addEventListener('resize', updateSize);
    return () => {
      window.cancelAnimationFrame(rafId);
      if (observer) observer.disconnect();
      window.removeEventListener('resize', updateSize);
    };
  }, []);

  const isScaled16x9 = stageSize.width >= 480 && stageSize.height > 0;
  let scale = 1;
  if (isScaled16x9) {
    const availW = Math.max(240, stageSize.width - 24);
    const availH = Math.max(180, stageSize.height - 20);
    scale = Math.min(availW / DASHBOARD_16_9.width, availH / DASHBOARD_16_9.height);
  }

  const renderDashboardContent = (fixedDesktop: boolean) => (
    <div
      className={
        fixedDesktop
          ? 'flex h-full w-full flex-col justify-between px-6 pt-3 pb-5 gap-5'
          : 'mx-auto flex w-full max-w-[1280px] flex-col justify-between px-4 pt-3 pb-6 space-y-5'
      }
    >
      {/* Hero Overview Section */}
      <section
        className={`grid gap-6 rounded-xl border border-slate-200 bg-white p-6 shrink-0 ${
          fixedDesktop ? 'grid-cols-12 items-stretch' : 'grid-cols-1 lg:grid-cols-12 lg:items-stretch'
        }`}
      >
        <div
          className={`flex flex-col justify-between space-y-5 ${
            fixedDesktop ? 'col-span-7' : 'lg:col-span-7'
          }`}
        >
          <div className="space-y-2">
            <h1
              className={`font-bold leading-tight tracking-tight text-slate-900 ${
                fixedDesktop ? 'text-[36px]' : 'text-2xl sm:text-3xl'
              }`}
            >
              {COURSE_METADATA.title}
            </h1>
            <p className="text-lg font-medium text-slate-700">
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

        {/* Learning Objectives Panel */}
        <div
          className={`flex flex-col justify-between rounded-lg border border-slate-200 bg-slate-50/70 p-4 ${
            fixedDesktop ? 'col-span-5' : 'lg:col-span-5'
          }`}
        >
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

      {/* Mini 8-Chapter Blocks (fill remainder of 16:9 frame evenly) */}
      <section className={fixedDesktop ? 'flex-1 min-h-0 flex flex-col' : ''}>
        <div
          className={
            fixedDesktop
              ? 'grid flex-1 min-h-0 grid-cols-4 grid-rows-2 gap-4'
              : 'grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4'
          }
        >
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
                  <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-slate-600">
                    {chapter.description}
                  </p>
                </div>

                <div className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-blue-700">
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

  return (
    <div
      ref={stageRef}
      className={
        isScaled16x9
          ? 'flex flex-1 min-h-0 items-center justify-center overflow-hidden bg-slate-100/70 p-2.5'
          : 'flex-1 overflow-y-auto bg-slate-50'
      }
    >
      {isScaled16x9 ? (
        <div
          className="relative shrink-0"
          style={{
            width: DASHBOARD_16_9.width * scale,
            height: DASHBOARD_16_9.height * scale,
          }}
        >
          <div
            style={{
              width: DASHBOARD_16_9.width,
              height: DASHBOARD_16_9.height,
              transform: `scale(${scale})`,
              transformOrigin: 'top left',
            }}
            className="rounded-xl border border-slate-200 bg-slate-50 shadow-sm overflow-hidden"
          >
            {renderDashboardContent(true)}
          </div>
        </div>
      ) : (
        renderDashboardContent(false)
      )}
    </div>
  );
};
