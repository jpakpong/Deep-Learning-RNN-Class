import {
  ChevronLeft,
  ChevronRight,
  Code2,
  FlaskConical,
  LayoutDashboard,
  Maximize2,
  Minimize2,
  Network,
  PanelLeft,
} from 'lucide-react';
import { motion } from 'motion/react';
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { SlideAspectRatio, SlidePage } from '../types/curriculum';
import { ArchitectureDiagram } from './ArchitectureDiagram';
import { CodeExample } from './CodeExample';
import { EquationRenderer, RichMathText } from './EquationRenderer';
import { KnowledgeCheck } from './KnowledgeCheck';
import { InteractiveLabRouter } from './labs/InteractiveLabRouter';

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

type StageTab = 'lab' | 'diagram' | 'code';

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
  const [activeTab, setActiveTab] = useState<StageTab>(() =>
    slide.labId ? 'lab' : 'diagram'
  );
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [stageSize, setStageSize] = useState<{ width: number; height: number }>({
    width: 0,
    height: 0,
  });

  useEffect(() => {
    setActiveTab(slide.labId ? 'lab' : 'diagram');
  }, [slide.id, slide.labId]);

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

  const renderNumericalExample = (compact = false) => {
    if (!slide.numericalExample) return null;
    return (
      <div
        className={`rounded-lg border border-orange-200 bg-orange-50/40 ${
          compact
            ? 'p-3 text-[15px] leading-[1.36]'
            : 'p-3.5 text-[18px] leading-[1.45]'
        }`}
      >
        <div className="font-semibold text-orange-950">
          <RichMathText text={slide.numericalExample.title} />
        </div>
        <p className="mt-1 text-slate-700">
          <RichMathText text={slide.numericalExample.given} />
        </p>
        <ul
          className={`mt-1.5 space-y-1 text-slate-800 ${
            compact ? 'text-[15px] leading-[1.36]' : 'text-[18px] leading-[1.45]'
          }`}
        >
          {slide.numericalExample.steps.map((st, sIdx) => (
            <li key={sIdx}>
              • <RichMathText text={st} />
            </li>
          ))}
        </ul>
        <div className="mt-1.5 border-t border-orange-200/70 pt-1.5 font-semibold text-orange-900">
          <RichMathText text={slide.numericalExample.result} />
        </div>
      </div>
    );
  };

  const renderKnowledgeCheck = () => {
    if (!slide.knowledgeCheck) return null;
    return (
      <KnowledgeCheck
        pageId={slide.id}
        check={slide.knowledgeCheck}
        selectedOption={quizSelection}
        onSelect={onSelectQuiz}
      />
    );
  };

  const renderSlideBody = (forceDesktopLayout: boolean) => {
    const hasEq = Boolean(slide.equations && slide.equations.length > 0);
    const hasNum = Boolean(slide.numericalExample);
    const hasKc = Boolean(slide.knowledgeCheck);
    const hasLab = Boolean(slide.labId);
    const hasCode = Boolean(slide.codeExample);
    const hasDualCode = Boolean(slide.codeExample && slide.secondaryCodeExample);
    const leftCardsCount = (hasEq ? 1 : 0) + (hasNum ? 1 : 0) + (hasKc ? 1 : 0);

    // Layout archetypes for optimal space balance across all 48 slides:
    // 1. Heavy slides (2+ cards): split cards across left & right columns
    const splitHeavyToRight = leftCardsCount >= 2;
    // 2. Prose-only + Lab/Code slides: put prose + diagram on left, full lab/code on right
    const pairDiagramLeftWithVisualRight =
      slide.id !== 6 &&
      slide.id !== 9 &&
      slide.id !== 11 &&
      slide.id !== 19 &&
      slide.id !== 27 &&
      slide.id !== 29 &&
      slide.id !== 35 &&
      slide.id !== 38 &&
      slide.id !== 47 &&
      slide.id !== 48 &&
      !hasDualCode &&
      leftCardsCount === 0 &&
      (hasLab || hasCode);
    // 3. Prose-only + Diagram (or Slide 6 / 9 / 11 / 19 / 27 / 29 / 35 / 38 / 47 / 48) slides: horizontal 2-col prose on top + visual stage below
    const isTopEditorialShowcase =
      !hasDualCode &&
      (slide.id === 6 ||
        slide.id === 9 ||
        slide.id === 11 ||
        slide.id === 19 ||
        slide.id === 27 ||
        slide.id === 29 ||
        slide.id === 35 ||
        slide.id === 38 ||
        slide.id === 47 ||
        slide.id === 48 ||
        (leftCardsCount === 0 && !hasLab && !hasCode));

    const leftSpanClass = forceDesktopLayout
      ? hasLab && !splitHeavyToRight
        ? 'col-span-5'
        : 'col-span-6'
      : hasLab && !splitHeavyToRight
      ? 'lg:col-span-5'
      : 'lg:col-span-6';

    const rightSpanClass = forceDesktopLayout
      ? hasLab && !splitHeavyToRight
        ? 'col-span-7'
        : 'col-span-6'
      : hasLab && !splitHeavyToRight
      ? 'lg:col-span-7'
      : 'lg:col-span-6';

    const renderVisualStage = (allowFullHeight: boolean, compactDiagram: boolean) => (
      <>
        {(hasLab || hasCode) && (
          <div className="flex items-center justify-between gap-2 shrink-0">
            <div className="inline-flex rounded-lg bg-slate-100 p-1">
              {hasLab && (
                <button
                  type="button"
                  onClick={() => setActiveTab('lab')}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    activeTab === 'lab'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <FlaskConical className="h-3.5 w-3.5 text-cyan-600" />
                  <span>Interactive Lab</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setActiveTab('diagram')}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  activeTab === 'diagram'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Network className="h-3.5 w-3.5 text-orange-600" />
                <span>Diagram</span>
              </button>

              {hasCode && (
                <button
                  type="button"
                  onClick={() => setActiveTab('code')}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    activeTab === 'code'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Code2 className="h-3.5 w-3.5 text-blue-600" />
                  <span>Python / PyTorch</span>
                </button>
              )}
            </div>
          </div>
        )}

        <div className={compactDiagram ? 'shrink-0' : 'flex-1 min-h-0'}>
          {activeTab === 'lab' && slide.labId ? (
            <InteractiveLabRouter labId={slide.labId} />
          ) : activeTab === 'code' && slide.codeExample ? (
            <CodeExample spec={slide.codeExample} fullHeight={allowFullHeight} />
          ) : (
            <ArchitectureDiagram
              diagramId={slide.diagramId}
              caption={slide.diagramCaption}
              compact={compactDiagram}
              fullHeight={allowFullHeight}
            />
          )}
        </div>
      </>
    );

    const isTopAndBottomFoundations =
      slide.id === 1 || slide.id === 2 || slide.id === 3 || slide.id === 5 || slide.id === 8 || slide.id === 18 || slide.id === 23;
    const isSlide7SplitBottom = slide.id === 7;
    const isSlide12SplitNumerical = slide.id === 12;
    const isSlide14SplitEquation =
      slide.id === 10 || slide.id === 14 || slide.id === 15 || slide.id === 16 || slide.id === 17;
    const isSlide20LeftDiagramRightMath =
      slide.id === 20 ||
      slide.id === 21 ||
      slide.id === 22 ||
      slide.id === 24 ||
      slide.id === 28 ||
      slide.id === 31 ||
      slide.id === 37;
    const isTopTextLeftMathRightDiagram = slide.id === 41;
    const isEquationsSummary = slide.id === 49 && Boolean(slide.equations && slide.equations.length >= 2);

    return (
      <>
        {/* Slide Top Header */}
        <header className="border-b border-slate-200 pb-3 shrink-0">
          <div
            className={
              forceDesktopLayout
                ? 'flex flex-row items-baseline justify-between gap-4'
                : 'flex flex-col gap-1.5 lg:flex-row lg:items-baseline lg:justify-between'
            }
          >
            <h1
              className={
                forceDesktopLayout
                  ? 'text-[34px] font-bold leading-tight tracking-tight text-slate-900'
                  : 'text-2xl font-bold leading-tight tracking-tight text-slate-900 sm:text-3xl lg:text-[34px]'
              }
            >
              <RichMathText text={slide.title} />
            </h1>
            <p className="text-[18px] font-medium text-cyan-800 shrink-0">
              <RichMathText text={slide.subtitle} />
            </p>
          </div>
        </header>

        {isEquationsSummary && slide.equations ? (
          /* Course / RNN Equations Summary (Balanced Top Brief Text + Two-Column Equations Sheet) */
          <div className="mt-4 flex flex-1 min-h-0 flex-col gap-4">
            {slide.explanation.length > 0 && (
              <div
                className={
                  forceDesktopLayout
                    ? `grid gap-6 shrink-0 ${
                        slide.explanation.length >= 2 ? 'grid-cols-2' : 'grid-cols-1'
                      }`
                    : `grid grid-cols-1 gap-4 shrink-0 ${
                        slide.explanation.length >= 2 ? 'lg:grid-cols-2 lg:gap-6' : ''
                      }`
                }
              >
                {slide.explanation.map((para, idx) => (
                  <p
                    key={idx}
                    className="border-l-2 border-blue-500/40 pl-4 text-[21px] leading-[1.44] text-slate-700"
                  >
                    <RichMathText text={para} />
                  </p>
                ))}
              </div>
            )}

            <div
              className={
                forceDesktopLayout
                  ? 'grid flex-1 min-h-0 grid-cols-12 gap-5 items-start'
                  : 'grid flex-1 grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-5 lg:items-start'
              }
            >
              <div className={`space-y-3 ${forceDesktopLayout ? 'col-span-6' : 'lg:col-span-6'}`}>
                <EquationRenderer
                  equations={slide.equations.slice(0, Math.ceil(slide.equations.length / 2))}
                  large
                />
              </div>
              <div className={`space-y-3 ${forceDesktopLayout ? 'col-span-6' : 'lg:col-span-6'}`}>
                <EquationRenderer
                  equations={slide.equations.slice(Math.ceil(slide.equations.length / 2))}
                  large
                />
              </div>
            </div>
          </div>
        ) : hasDualCode && slide.codeExample && slide.secondaryCodeExample ? (
          /* Side-by-Side Code Comparison (e.g. Slide 44: NumPy left vs PyTorch right below top prose) */
          <div className="mt-4 flex flex-1 min-h-0 flex-col gap-4">
            <div
              className={
                forceDesktopLayout
                  ? `grid gap-6 shrink-0 ${
                      slide.explanation.length >= 2 ? 'grid-cols-2' : 'grid-cols-1'
                    }`
                  : `grid grid-cols-1 gap-4 shrink-0 ${
                      slide.explanation.length >= 2 ? 'lg:grid-cols-2 lg:gap-6' : ''
                    }`
              }
            >
              {slide.explanation.map((para, idx) => (
                <p
                  key={idx}
                  className="border-l-2 border-blue-500/40 pl-4 text-[19px] leading-[1.46] text-slate-700"
                >
                  <RichMathText text={para} />
                </p>
              ))}
            </div>

            <div
              className={
                forceDesktopLayout
                  ? 'grid flex-1 min-h-0 grid-cols-12 gap-5 items-stretch'
                  : 'grid flex-1 grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-5 lg:items-stretch'
              }
            >
              <div className={`flex flex-col min-h-0 ${forceDesktopLayout ? 'col-span-6' : 'lg:col-span-6'}`}>
                <CodeExample spec={slide.codeExample} fullHeight={forceDesktopLayout} />
              </div>
              <div className={`flex flex-col min-h-0 ${forceDesktopLayout ? 'col-span-6' : 'lg:col-span-6'}`}>
                <CodeExample spec={slide.secondaryCodeExample} fullHeight={forceDesktopLayout} />
              </div>
            </div>
          </div>
        ) : isSlide12SplitNumerical ? (
          /* Slide 12: Top Row (Explanation on Left, 3-Step Numerical Trace on Right) + Diagram/Python selector below */
          <div className="mt-3.5 flex flex-1 min-h-0 flex-col gap-3.5">
            <div
              className={
                forceDesktopLayout
                  ? 'grid grid-cols-12 gap-5 items-center shrink-0'
                  : 'grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-5 lg:items-center shrink-0'
              }
            >
              <div
                className={`space-y-2.5 text-[20px] leading-[1.46] text-slate-700 ${
                  forceDesktopLayout ? 'col-span-5' : 'lg:col-span-5'
                }`}
              >
                {slide.explanation.map((para, idx) => (
                  <p key={idx}>
                    <RichMathText text={para} />
                  </p>
                ))}
              </div>

              <div className={`${forceDesktopLayout ? 'col-span-7' : 'lg:col-span-7'}`}>
                {renderNumericalExample()}
              </div>
            </div>

            <div className="flex flex-1 min-h-0 flex-col space-y-2.5">
              {renderVisualStage(forceDesktopLayout, false)}
            </div>
          </div>
        ) : isSlide7SplitBottom ? (
          /* Slide 7: Top Row (Explanation + Equation) with Diagram & Calculate block side-by-side below */
          <div className="mt-4 flex flex-1 min-h-0 flex-col gap-4">
            <div
              className={
                forceDesktopLayout
                  ? 'grid grid-cols-12 gap-6 items-center shrink-0'
                  : 'grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-6 lg:items-center shrink-0'
              }
            >
              <div
                className={`space-y-2.5 text-[20px] leading-[1.48] text-slate-700 ${
                  forceDesktopLayout ? 'col-span-6' : 'lg:col-span-6'
                }`}
              >
                {slide.explanation.map((para, idx) => (
                  <p key={idx}>
                    <RichMathText text={para} />
                  </p>
                ))}
              </div>

              <div className={`space-y-3 ${forceDesktopLayout ? 'col-span-6' : 'lg:col-span-6'}`}>
                {hasEq && slide.equations && <EquationRenderer equations={slide.equations} />}
              </div>
            </div>

            <div
              className={
                forceDesktopLayout
                  ? 'grid flex-1 min-h-0 grid-cols-12 gap-5 items-stretch'
                  : 'grid flex-1 grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-5 lg:items-stretch'
              }
            >
              <div
                className={`flex flex-col min-h-0 space-y-2.5 ${
                  forceDesktopLayout ? 'col-span-7' : 'lg:col-span-7'
                }`}
              >
                {renderVisualStage(forceDesktopLayout, false)}
              </div>

              <div
                className={`flex flex-col justify-center min-h-0 ${
                  forceDesktopLayout ? 'col-span-5' : 'lg:col-span-5'
                }`}
              >
                {renderNumericalExample()}
              </div>
            </div>
          </div>
        ) : isSlide14SplitEquation ? (
          /* Slide 14: Top Editorial Prose + Side-by-Side Diagram/Code Stage & Static Single-Step Forward Map */
          <div className="mt-4 flex flex-1 min-h-0 flex-col gap-4">
            <div
              className={
                forceDesktopLayout
                  ? `grid gap-6 shrink-0 ${
                      slide.explanation.length >= 2 ? 'grid-cols-2' : 'grid-cols-1'
                    }`
                  : `grid grid-cols-1 gap-4 shrink-0 ${
                      slide.explanation.length >= 2 ? 'lg:grid-cols-2 lg:gap-6' : ''
                    }`
              }
            >
              {slide.explanation.map((para, idx) => (
                <p
                  key={idx}
                  className="border-l-2 border-blue-500/40 pl-4 text-[20px] leading-[1.48] text-slate-700"
                >
                  <RichMathText text={para} />
                </p>
              ))}
            </div>

            <div
              className={
                forceDesktopLayout
                  ? 'grid flex-1 min-h-0 grid-cols-12 gap-5 items-stretch'
                  : 'grid flex-1 grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-5 lg:items-stretch'
              }
            >
              <div
                className={`flex flex-col min-h-0 space-y-2.5 ${
                  forceDesktopLayout ? 'col-span-6' : 'lg:col-span-6'
                }`}
              >
                {renderVisualStage(forceDesktopLayout, false)}
              </div>

              <div
                className={`flex flex-col justify-center space-y-3 min-h-0 ${
                  forceDesktopLayout ? 'col-span-6' : 'lg:col-span-6'
                }`}
              >
                {hasEq && slide.equations && <EquationRenderer equations={slide.equations} />}
                {renderNumericalExample()}
              </div>
            </div>
          </div>
        ) : isTopTextLeftMathRightDiagram ? (
          /* Slide 41: Top Editorial Prose + Left (Equation + Calculation Example) & Right (Flow Diagram) */
          <div className="mt-4 flex flex-1 min-h-0 flex-col gap-4">
            <div
              className={
                forceDesktopLayout
                  ? `grid gap-6 shrink-0 ${
                      slide.explanation.length >= 2 ? 'grid-cols-2' : 'grid-cols-1'
                    }`
                  : `grid grid-cols-1 gap-4 shrink-0 ${
                      slide.explanation.length >= 2 ? 'lg:grid-cols-2 lg:gap-6' : ''
                    }`
              }
            >
              {slide.explanation.map((para, idx) => (
                <p
                  key={idx}
                  className="border-l-2 border-blue-500/40 pl-4 text-[19px] leading-[1.46] text-slate-700"
                >
                  <RichMathText text={para} />
                </p>
              ))}
            </div>

            <div
              className={
                forceDesktopLayout
                  ? 'grid flex-1 min-h-0 grid-cols-12 gap-5 items-stretch'
                  : 'grid flex-1 grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-5 lg:items-stretch'
              }
            >
              <div
                className={`flex flex-col justify-center space-y-3 min-h-0 ${
                  forceDesktopLayout ? 'col-span-6' : 'lg:col-span-6'
                }`}
              >
                {hasEq && slide.equations && <EquationRenderer equations={slide.equations} />}
                {renderNumericalExample(true)}
              </div>

              <div
                className={`flex flex-col min-h-0 space-y-2.5 ${
                  forceDesktopLayout ? 'col-span-6' : 'lg:col-span-6'
                }`}
              >
                {renderVisualStage(forceDesktopLayout, false)}
              </div>
            </div>
          </div>
        ) : isSlide20LeftDiagramRightMath ? (
          /* Slide 20: Left 1/2 (Intro Prose + Resized Flow Diagram below) & Right 1/2 (Expanded Equations + Worked Example) */
          <div
            className={
              forceDesktopLayout
                ? 'mt-3.5 grid flex-1 min-h-0 grid-cols-12 gap-5 items-stretch'
                : 'mt-4 grid flex-1 grid-cols-1 gap-5 lg:grid-cols-12 lg:items-stretch'
            }
          >
            <div
              className={`flex flex-col space-y-3 min-h-0 ${
                forceDesktopLayout ? 'col-span-6' : 'lg:col-span-6'
              }`}
            >
              <div className="space-y-2.5 text-[20px] leading-[1.46] text-slate-700 shrink-0">
                {slide.explanation.map((para, idx) => (
                  <p key={idx}>
                    <RichMathText text={para} />
                  </p>
                ))}
              </div>

              <div className="flex flex-1 min-h-0 flex-col space-y-2.5">
                {renderVisualStage(forceDesktopLayout, false)}
              </div>
            </div>

            <div
              className={`flex flex-col justify-center space-y-2.5 min-h-0 ${
                forceDesktopLayout ? 'col-span-6' : 'lg:col-span-6'
              }`}
            >
              {hasEq && slide.equations && <EquationRenderer equations={slide.equations} />}
              {renderNumericalExample(true)}
            </div>
          </div>
        ) : isTopAndBottomFoundations ? (
          /* Slides 1-5 & 8: Top Row (Explanation + Equation / Example / Knowledge Check) with Diagram/Code stage below */
          <div className="mt-4 flex flex-1 min-h-0 flex-col gap-4">
            <div
              className={
                forceDesktopLayout
                  ? 'grid grid-cols-12 gap-6 items-center shrink-0'
                  : 'grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-6 lg:items-center shrink-0'
              }
            >
              <div
                className={`space-y-2.5 text-[20px] leading-[1.48] text-slate-700 ${
                  forceDesktopLayout ? 'col-span-6' : 'lg:col-span-6'
                }`}
              >
                {slide.explanation.map((para, idx) => (
                  <p key={idx}>
                    <RichMathText text={para} />
                  </p>
                ))}
              </div>

              <div className={`space-y-3 ${forceDesktopLayout ? 'col-span-6' : 'lg:col-span-6'}`}>
                {hasEq && slide.equations && <EquationRenderer equations={slide.equations} />}
                {renderNumericalExample()}
                {renderKnowledgeCheck()}
              </div>
            </div>

            <div className="flex flex-1 min-h-0 flex-col space-y-2.5">
              {slide.id === 23 && slide.labId ? (
                <div className="flex-1 min-h-0">
                  <InteractiveLabRouter
                    labId={slide.labId}
                    forceDesktopLayout={forceDesktopLayout}
                  />
                </div>
              ) : (
                renderVisualStage(forceDesktopLayout, false)
              )}
            </div>
          </div>
        ) : isTopEditorialShowcase ? (
          /* Archetype 3: Balanced Top Editorial Prose + Full-Width Widescreen Diagram Showcase */
          <div className="mt-4 flex flex-1 min-h-0 flex-col gap-4">
            <div
              className={
                forceDesktopLayout
                  ? `grid gap-6 shrink-0 ${
                      slide.explanation.length >= 2 ? 'grid-cols-2' : 'grid-cols-1'
                    }`
                  : `grid grid-cols-1 gap-4 shrink-0 ${
                      slide.explanation.length >= 2 ? 'lg:grid-cols-2 lg:gap-6' : ''
                    }`
              }
            >
              {slide.explanation.map((para, idx) => (
                <p
                  key={idx}
                  className="border-l-2 border-blue-500/40 pl-4 text-[20px] leading-[1.48] text-slate-700"
                >
                  <RichMathText text={para} />
                </p>
              ))}
            </div>

            <div className="flex flex-1 min-h-0 flex-col space-y-2.5">
              {(slide.id === 9 ||
                slide.id === 11 ||
                slide.id === 19 ||
                slide.id === 27 ||
                slide.id === 29 ||
                slide.id === 35 ||
                slide.id === 38 ||
                slide.id === 47 ||
                slide.id === 48) &&
              slide.labId ? (
                <div className="flex-1 min-h-0">
                  <InteractiveLabRouter
                    labId={slide.labId}
                    forceDesktopLayout={forceDesktopLayout}
                  />
                </div>
              ) : (
                renderVisualStage(forceDesktopLayout, false)
              )}
            </div>
          </div>
        ) : (
          /* Balanced Two-Column Layout */
          <div
            className={`${
              forceDesktopLayout
                ? 'mt-3.5 grid flex-1 min-h-0 grid-cols-12 gap-5 items-stretch'
                : 'mt-4 grid flex-1 grid-cols-1 gap-5 lg:grid-cols-12 lg:items-stretch'
            }`}
          >
            {/* Left Column */}
            <div
              className={`flex flex-col space-y-3 min-h-0 ${
                leftCardsCount === 1 && !hasLab && !hasCode ? 'justify-center' : ''
              } ${leftSpanClass}`}
            >
              <div className="space-y-2.5 text-[20px] leading-[1.48] text-slate-700 shrink-0">
                {slide.explanation.map((para, idx) => (
                  <p key={idx}>
                    <RichMathText text={para} />
                  </p>
                ))}
              </div>

              {hasEq && slide.equations && <EquationRenderer equations={slide.equations} />}

              {splitHeavyToRight ? (
                !hasEq && renderNumericalExample()
              ) : (
                <>
                  {renderNumericalExample()}
                  {renderKnowledgeCheck()}
                </>
              )}

              {pairDiagramLeftWithVisualRight && (
                <div className="flex-1 min-h-0">
                  <ArchitectureDiagram
                    diagramId={slide.diagramId}
                    caption={slide.diagramCaption}
                    fullHeight={forceDesktopLayout}
                  />
                </div>
              )}
            </div>

            {/* Right Column */}
            <div className={`flex flex-col space-y-3 min-h-0 ${rightSpanClass}`}>
              {pairDiagramLeftWithVisualRight ? (
                <div className="flex-1 min-h-0">
                  {hasLab && slide.labId ? (
                    <InteractiveLabRouter labId={slide.labId} />
                  ) : hasCode && slide.codeExample ? (
                    <CodeExample spec={slide.codeExample} fullHeight={forceDesktopLayout} />
                  ) : null}
                </div>
              ) : (
                <>
                  {renderVisualStage(!splitHeavyToRight && forceDesktopLayout, splitHeavyToRight)}

                  {splitHeavyToRight && (
                    <>
                      {hasEq && renderNumericalExample()}
                      {renderKnowledgeCheck()}
                    </>
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </>
    );
  };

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
                {renderSlideBody(true)}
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
            {renderSlideBody(false)}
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
