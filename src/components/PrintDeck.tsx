import React from 'react';
import { SlidePage } from '../types/curriculum';
import { SlideBody } from './SlideBody';

interface PrintDeckProps {
  slides: SlidePage[];
  quizResults: Record<number, number>;
}

const noopSelectQuiz = () => {};

/**
 * Renders all slides offscreen in exact 16:9 (1600x900) layout scaled cleanly to 16in x 9in
 * print pages so the browser produces crisp vector PDFs with selectable text, KaTeX math, and SVGs.
 */
export const PrintDeck: React.FC<PrintDeckProps> = ({ slides, quizResults }) => {
  return (
    <div
      id="print-deck-root"
      aria-hidden="true"
      className="fixed -left-[99999px] top-0 pointer-events-none opacity-0 print:static print:left-auto print:opacity-100 print:pointer-events-auto print:block"
    >
      {slides.map((slide, idx) => (
        <div
          key={slide.id}
          className={`print-slide-page ${idx < slides.length - 1 ? 'print-slide-break' : ''}`}
        >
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
      ))}
    </div>
  );
};
