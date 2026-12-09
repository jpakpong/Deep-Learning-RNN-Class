import { Code2, FlaskConical, Network } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { SlidePage } from '../types/curriculum';
import { ArchitectureDiagram } from './ArchitectureDiagram';
import { CodeExample } from './CodeExample';
import { EquationRenderer, RichMathText } from './EquationRenderer';
import { KnowledgeCheck } from './KnowledgeCheck';
import { InteractiveLabRouter } from './labs/InteractiveLabRouter';

export type StageTab = 'lab' | 'diagram' | 'code';

interface SlideBodyProps {
  slide: SlidePage;
  quizSelection?: number;
  forceDesktopLayout: boolean;
  onSelectQuiz: (pageId: number, optionIndex: number) => void;
  printMode?: boolean;
}

export const SlideBody: React.FC<SlideBodyProps> = ({
  slide,
  quizSelection,
  forceDesktopLayout,
  onSelectQuiz,
  printMode = false,
}) => {
  const [activeTab, setActiveTab] = useState<StageTab>(() =>
    slide.labId ? 'lab' : 'diagram'
  );

  useEffect(() => {
    setActiveTab(slide.labId ? 'lab' : 'diagram');
  }, [slide.id, slide.labId]);

  const hasEq = Boolean(slide.equations && slide.equations.length > 0);
  const hasNum = Boolean(slide.numericalExample);
  const hasKc = Boolean(slide.knowledgeCheck);
  const hasLab = Boolean(slide.labId);
  const hasCode = Boolean(slide.codeExample);
  const hasDualCode = Boolean(slide.codeExample && slide.secondaryCodeExample);
  const leftCardsCount = (hasEq ? 1 : 0) + (hasNum ? 1 : 0) + (hasKc ? 1 : 0);

  const splitHeavyToRight = leftCardsCount >= 2;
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

  const renderVisualStage = (allowFullHeight: boolean, compactDiagram: boolean) => (
    <>
      {!printMode && (hasLab || hasCode) && (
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
          <InteractiveLabRouter labId={slide.labId} forceDesktopLayout={forceDesktopLayout} />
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
    slide.id === 1 ||
    slide.id === 2 ||
    slide.id === 3 ||
    slide.id === 5 ||
    slide.id === 8 ||
    slide.id === 18 ||
    slide.id === 23;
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
        <div
          className={`${
            forceDesktopLayout
              ? 'mt-3.5 grid flex-1 min-h-0 grid-cols-12 gap-5 items-stretch'
              : 'mt-4 grid flex-1 grid-cols-1 gap-5 lg:grid-cols-12 lg:items-stretch'
          }`}
        >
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

          <div className={`flex flex-col space-y-3 min-h-0 ${rightSpanClass}`}>
            {pairDiagramLeftWithVisualRight ? (
              <div className="flex-1 min-h-0">
                {hasLab && slide.labId ? (
                  <InteractiveLabRouter
                    labId={slide.labId}
                    forceDesktopLayout={forceDesktopLayout}
                  />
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
