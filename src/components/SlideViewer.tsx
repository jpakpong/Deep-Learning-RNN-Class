import {
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  Maximize2,
  Minimize2,
  PanelLeft,
} from 'lucide-react';
import { motion } from 'motion/react';
import React, { useLayoutEffect, useRef, useState } from 'react';
import { SlideAspectRatio, SlidePage } from '../types/curriculum';
import { SlideBody } from './SlideBody';

interface SlideViewerProps {
  slide: SlidePage;
  totalSlides: number;
  isSidebarOpen: boolean;
  quizSelection?: number;
  aspectRatio: SlideAspectRatio;
  isFullscreen: boolean;
  onToggleSidebar: () => void;
  onPrev: () => void;
  onNext: () => void;
  onSelectQuiz: (pageId: number, optionIndex: number) => void;
  onChangeAspectRatio: (ratio: SlideAspectRatio) => void;
  onToggleFullscreen: () => void;
  onGoToDashboard: () => void;
}

const RATIO_DIMENSIONS: Record<SlideAspectRatio, { width: number; height: number }> = {
  '16:9': { width: 1600, height: 900 },
  '4:3': { width: 1400, height: 1050 },
};

export const SlideViewer: React.FC<SlideViewerProps> = ({
  slide,
  totalSlides,
  isSidebarOpen,
  quizSelection,
  aspectRatio,
  isFullscreen,
  onToggleSidebar,
  onPrev,
  onNext,
  onSelectQuiz,
  onChangeAspectRatio,
  onToggleFullscreen,
  onGoToDashboard,
}) => {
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
  }, [isFullscreen, isSidebarOpen, aspectRatio]);

  const baseDims = RATIO_DIMENSIONS[aspectRatio];
  const isTabletOrDesktop = stageSize.width >= 480 || isFullscreen;
  const isScaledCanvas = Boolean(
    isTabletOrDesktop && stageSize.width > 0 && stageSize.height > 0
  );

  let scale = 1;
  if (isScaledCanvas) {
    const padX = isFullscreen ? 8 : 24;
    const padY = isFullscreen ? 8 : 20;
    const availW = Math.max(240, stageSize.width - padX);
    const availH = Math.max(200, stageSize.height - padY);
    scale = Math.min(availW / baseDims.width, availH / baseDims.height);
  }

  return (
    <div
      className={`flex flex-1 flex-col overflow-hidden ${
        isFullscreen ? 'bg-slate-200/80' : 'bg-slate-100/70'
      }`}
    >
      {/* Responsive Widescreen 16:9 / 4:3 Monitor-Fit Centered Slide Stage */}
      <div
        ref={stageRef}
        className={
          isScaledCanvas
            ? `flex flex-1 items-center justify-center overflow-hidden ${
                isFullscreen ? 'p-1' : 'p-2.5'
              }`
            : 'flex-1 overflow-y-auto p-3 sm:p-5'
        }
      >
        {isScaledCanvas ? (
          <div
            className="relative shrink-0"
            style={{
              width: baseDims.width * scale,
              height: baseDims.height * scale,
            }}
          >
            <div
              style={{
                width: baseDims.width,
                height: baseDims.height,
                transform: `scale(${scale})`,
                transformOrigin: 'top left',
              }}
            >
              <motion.article
                key={slide.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.14 }}
                className={`flex h-full w-full flex-col overflow-y-auto rounded-xl border border-slate-200 bg-white p-6 ${
                  isFullscreen ? 'shadow-xl ring-1 ring-slate-900/5' : 'shadow-sm'
                }`}
              >
                <SlideBody
                  slide={slide}
                  quizSelection={quizSelection}
                  forceDesktopLayout
                  onSelectQuiz={onSelectQuiz}
                />
              </motion.article>
            </div>
          </div>
        ) : (
          <motion.article
            key={slide.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.14 }}
            className="mx-auto flex w-full max-w-[1440px] flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
          >
            <SlideBody
              slide={slide}
              quizSelection={quizSelection}
              forceDesktopLayout={false}
              onSelectQuiz={onSelectQuiz}
            />
          </motion.article>
        )}
      </div>

      {/* Presentation Controls Toolbar (Bottom) */}
      <div
        className={`flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-white px-4 shrink-0 ${
          isFullscreen ? 'py-1' : 'py-2'
        }`}
      >
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleSidebar}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
          >
            <PanelLeft className="h-3.5 w-3.5" />
            <span>{isSidebarOpen ? 'Hide Contents' : 'Contents'}</span>
          </button>

          <span className="hidden sm:inline-block pl-2 font-mono text-xs text-slate-500 tabular-nums">
            Page {slide.id} / {totalSlides}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onGoToDashboard}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
          >
            <LayoutDashboard className="h-3.5 w-3.5" />
            <span>Course Dashboard</span>
          </button>

          {/* Aspect Ratio Switcher: 16:9 Widescreen and 4:3 */}
          <div className="hidden md:flex items-center rounded-md bg-slate-100 p-0.5">
            {(['16:9', '4:3'] as SlideAspectRatio[]).map((ratio) => (
              <button
                key={ratio}
                type="button"
                onClick={() => onChangeAspectRatio(ratio)}
                className={`rounded px-2.5 py-1 text-[11px] font-medium cursor-pointer whitespace-nowrap ${
                  aspectRatio === ratio
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {ratio}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onToggleFullscreen}
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
          >
            {isFullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">{isFullscreen ? 'Exit Full' : 'Fullscreen'}</span>
          </button>

          <div className="flex items-center gap-1 pl-1">
            <button
              type="button"
              onClick={onPrev}
              disabled={slide.id <= 1}
              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer whitespace-nowrap"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              <span>Prev</span>
            </button>
            <button
              type="button"
              onClick={onNext}
              disabled={slide.id >= totalSlides}
              className="inline-flex items-center gap-1 rounded-md bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-40 cursor-pointer whitespace-nowrap"
            >
              <span>Next</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
