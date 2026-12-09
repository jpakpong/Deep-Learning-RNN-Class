import { ArrowRight, FileDown, RotateCcw } from 'lucide-react';
import React, { useLayoutEffect, useRef, useState } from 'react';
import { CHAPTERS, COURSE_METADATA, SLIDES } from '../data/curriculum';
import { CourseProgress } from '../types/curriculum';

interface DashboardViewProps {
  progress: CourseProgress;
  isExportingPdf?: boolean;
  onStartOrContinue: (pageId: number) => void;
  onResetProgress: () => void;
  onExportPdf: () => void;
}

export const DashboardPrintPage: React.FC = () => (
  <div className="flex h-full w-full flex-col overflow-hidden bg-white">
    {/* Top Part (White Background + Full-Width Divider Line) */}
    <section className="grid grid-cols-12 items-stretch gap-7 border-b border-slate-200 bg-white px-7 pt-5 pb-6 shrink-0">
      <div className="col-span-7 flex flex-col justify-center space-y-2.5">
        <h1 className="text-[46px] font-bold leading-tight tracking-tight text-slate-900">
          {COURSE_METADATA.title}
        </h1>
        <p className="text-[22px] font-medium text-slate-700">
          Pakpong Jantapremjit, PhD
        </p>
      </div>

      <div className="col-span-5 flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/80 p-5">
        <div>
          <h2 className="mb-3 text-[15px] font-semibold text-slate-900">
            Learning Objectives
          </h2>
          <ul className="space-y-2 text-[15px] leading-snug text-slate-700">
            {COURSE_METADATA.objectives.map((obj, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="mt-0.5 font-mono text-[13px] font-semibold text-blue-700 tabular-nums">
                  0{idx + 1}.
                </span>
                <span>{obj}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>

    {/* Bottom Part (Light Grey Background + 8 Chapter Blocks) */}
    <section className="flex flex-1 min-h-0 flex-col bg-slate-100/75 p-7">
      <div className="grid flex-1 min-h-0 grid-cols-4 grid-rows-2 gap-4">
        {CHAPTERS.map((chapter) => (
          <div
            key={chapter.id}
            className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 text-left"
          >
            <div>
              <span className="text-[13px] font-semibold uppercase tracking-wider text-blue-700">
                Chapter {chapter.number}
              </span>
              <h3 className="mt-1.5 text-[18px] font-bold leading-snug text-slate-900">
                {chapter.title}
              </h3>
              <p className="mt-2 text-[14px] leading-relaxed text-slate-600">
                {chapter.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  </div>
);

const DASHBOARD_16_9 = { width: 1600, height: 900 };

export const DashboardView: React.FC<DashboardViewProps> = ({
  progress,
  isExportingPdf = false,
  onStartOrContinue,
  onResetProgress,
  onExportPdf,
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
    scale =
      Math.min(availW / DASHBOARD_16_9.width, availH / DASHBOARD_16_9.height) * 0.85;
  }

  const renderDashboardContent = (fixedDesktop: boolean) => (
    <div
      className={
        fixedDesktop
          ? 'flex h-full w-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm'
          : 'mx-auto flex w-full max-w-[1440px] flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm'
      }
    >
      {/* Top Part (White Background + Full-Width Divider Line) */}
      <section
        className={`grid gap-7 border-b border-slate-200 bg-white shrink-0 ${
          fixedDesktop
            ? 'grid-cols-12 items-stretch px-7 pt-2 pb-5'
            : 'grid-cols-1 px-5 pt-1.5 pb-4 lg:grid-cols-12 lg:items-stretch'
        }`}
      >
        <div
          className={`flex flex-col justify-between space-y-5 ${
            fixedDesktop ? 'col-span-7' : 'lg:col-span-7'
          }`}
        >
          <div className="space-y-2.5">
            <h1
              className={`font-bold leading-tight tracking-tight text-slate-900 ${
                fixedDesktop ? 'text-[44px]' : 'text-3xl sm:text-4xl'
              }`}
            >
              {COURSE_METADATA.title}
            </h1>
            <p
              className={`font-medium text-slate-700 ${
                fixedDesktop ? 'text-[22px]' : 'text-base sm:text-lg'
              }`}
            >
              Pakpong Jantapremjit, PhD
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onStartOrContinue(nextPageId)}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-[15px] font-semibold text-white transition-colors hover:bg-blue-700 cursor-pointer whitespace-nowrap"
            >
              <span>{hasStarted ? `Continue at Page ${nextPageId}` : 'Start Chapter 1'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Learning Objectives */}
        <div
          className={`flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/80 p-5 ${
            fixedDesktop ? 'col-span-5' : 'lg:col-span-5'
          }`}
        >
          <div>
            <h2 className="mb-3 text-[15px] font-semibold text-slate-900">
              Learning Objectives
            </h2>
            <ul className="space-y-2 text-[15px] leading-snug text-slate-700">
              {COURSE_METADATA.objectives.map((obj, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="font-mono text-[13px] font-semibold text-blue-700 tabular-nums mt-0.5">
                    0{idx + 1}.
                  </span>
                  <span>{obj}</span>
                </li>
              ))}
            </ul>
          </div>

          {hasStarted && (
            <div className="mt-3 flex items-center justify-end border-t border-slate-200 pt-2.5 text-[13px] text-slate-500">
              <button
                type="button"
                onClick={onResetProgress}
                className="inline-flex items-center gap-1.5 text-slate-500 hover:text-rose-700 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Bottom Part (Light Grey Background + 8 Chapter Blocks + Export PDF) */}
      <section
        className={
          fixedDesktop
            ? 'flex flex-1 min-h-0 flex-col justify-between bg-slate-100/75 px-7 pt-6 pb-5'
            : 'bg-slate-100/75 p-5'
        }
      >
        <div
          className={
            fixedDesktop
              ? 'grid flex-1 min-h-0 grid-cols-4 grid-rows-2 gap-4'
              : 'grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4'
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
                className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 text-left transition-all hover:border-blue-400 hover:bg-blue-50/30 cursor-pointer"
              >
                <div>
                  <span className="text-[13px] font-semibold uppercase tracking-wider text-blue-700">
                    Chapter {chapter.number}
                  </span>
                  <h3 className="mt-1.5 text-[18px] font-bold leading-snug text-slate-900 group-hover:text-blue-700">
                    {chapter.title}
                  </h3>
                  <p className="mt-2 line-clamp-3 text-[14px] leading-relaxed text-slate-600">
                    {chapter.description}
                  </p>
                </div>

                <div className="mt-3 inline-flex items-center gap-1.5 text-[14px] font-semibold text-blue-700">
                  <span>Open Chapter</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-4 flex items-center justify-end shrink-0">
          <button
            type="button"
            onClick={onExportPdf}
            disabled={isExportingPdf}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-[14px] font-semibold text-slate-800 shadow-xs transition-colors hover:border-blue-400 hover:text-blue-700 disabled:opacity-60 cursor-pointer whitespace-nowrap"
          >
            <FileDown className="h-4 w-4 text-blue-600" />
            <span>{isExportingPdf ? 'Preparing 16:9 PDF…' : 'Export PDF'}</span>
          </button>
        </div>
      </section>
    </div>
  );

  return (
    <div
      ref={stageRef}
      className={
        isScaled16x9
          ? 'flex flex-1 min-h-0 items-start justify-center overflow-hidden bg-slate-100/70 px-2.5 pt-2 pb-2.5'
          : 'flex-1 overflow-y-auto bg-slate-100/70 px-3 pt-1 pb-4 sm:px-5 sm:pt-1.5 sm:pb-5'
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
