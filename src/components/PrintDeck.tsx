import React from 'react';
import { SlidePage } from '../types/curriculum';
import { DashboardPrintPage } from './DashboardView';
import { SlideBody } from './SlideBody';

interface PrintDeckProps {
  slides: SlidePage[];
  quizResults: Record<number, number>;
}

const noopSelectQuiz = () => {};

/**
 * Renders the Course Dashboard cover page followed by all 49 slides in exact 16:9 (1600x900)
 * layout scaled cleanly onto dedicated 16in x 9in landscape print pages in full vector quality.
 */
export const PrintDeck: React.FC<PrintDeckProps> = ({ slides, quizResults }) => {
  return (
    <div
      id="print-deck-root"
      aria-hidden="true"
      className="fixed -left-[99999px] top-0 pointer-events-none opacity-0"
    >
      {/* Page 1: Course Dashboard Cover Page */}
      <div className="print-slide-page print-slide-break">
        <div className="print-slide-frame">
          <div className="print-slide-scaler">
            <DashboardPrintPage />
          </div>
        </div>
      </div>

      {/* Pages 2-50: All Curriculum Slides */}
      {slides.map((slide, idx) => (
        <div
          key={slide.id}
          className={`print-slide-page ${idx < slides.length - 1 ? 'print-slide-break' : ''}`}
        >
          <div className="print-slide-frame">
            <div className="print-slide-scaler">
              <article className="flex h-full w-full flex-col overflow-hidden bg-white p-6">
                <SlideBody
                  slide={slide}
                  quizSelection={quizResults[slide.id]}
                  forceDesktopLayout
                  onSelectQuiz={noopSelectQuiz}
                  printMode
                />
              </article>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
