import katex from 'katex';
import React, { useMemo } from 'react';
import { EquationSpec } from '../types/curriculum';

interface InlineMathProps {
  latex: string;
  className?: string;
}

export const InlineMath: React.FC<InlineMathProps> = ({ latex, className = '' }) => {
  const html = useMemo(() => {
    try {
      return katex.renderToString(latex, {
        displayMode: false,
        throwOnError: false,
        strict: false,
      });
    } catch {
      return latex;
    }
  }, [latex]);

  return (
    <span
      className={`inline-block align-baseline ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};

interface RichMathTextProps {
  text: string;
  className?: string;
}

/** Renders prose containing $...$ inline LaTeX segments safely. */
export const RichMathText: React.FC<RichMathTextProps> = ({ text, className = '' }) => {
  const parts = useMemo(() => {
    const segments: Array<{ type: 'text' | 'math'; value: string }> = [];
    let cursor = 0;
    const regex = /\$([^$]+)\$/g;
    let match: RegExpExecArray | null;
    while ((match = regex.exec(text)) !== null) {
      if (match.index > cursor) {
        segments.push({ type: 'text', value: text.slice(cursor, match.index) });
      }
      segments.push({ type: 'math', value: match[1] });
      cursor = match.index + match[0].length;
    }
    if (cursor < text.length) {
      segments.push({ type: 'text', value: text.slice(cursor) });
    }
    return segments;
  }, [text]);

  return (
    <span className={className}>
      {parts.map((part, idx) =>
        part.type === 'math' ? (
          <InlineMath key={idx} latex={part.value} className="mx-0.5 text-slate-900" />
        ) : (
          <React.Fragment key={idx}>{part.value}</React.Fragment>
        )
      )}
    </span>
  );
};

interface EquationRendererProps {
  equations: EquationSpec[];
  large?: boolean;
}

export const EquationRenderer: React.FC<EquationRendererProps> = ({
  equations,
  large = false,
}) => {
  return (
    <div className="space-y-2.5">
      {equations.map((eq, index) => {
        const displayHtml = katex.renderToString(eq.latex, {
          displayMode: true,
          throwOnError: false,
          strict: false,
        });

        return (
          <div
            key={index}
            className={`rounded-lg border border-slate-200 bg-white ${
              large ? 'p-3.5 text-[20px]' : 'p-3.5 text-[18px]'
            }`}
          >
            {eq.label && (
              <div
                className={`mb-1 flex items-center justify-between font-medium text-slate-600 ${
                  large ? 'text-[20px]' : 'text-[18px]'
                }`}
              >
                <span>
                  <RichMathText text={eq.label} />
                </span>
              </div>
            )}
            <div
              className="overflow-x-auto py-0.5 text-slate-900"
              dangerouslySetInnerHTML={{ __html: displayHtml }}
            />
            {eq.symbols.length > 0 && (
              <div className="mt-2.5 border-t border-slate-100 pt-2.5">
                <div className="grid grid-cols-1 gap-1.5">
                  {eq.symbols.map((sym, sIdx) => (
                    <div
                      key={sIdx}
                      className={`flex items-baseline gap-2 leading-[1.4] text-slate-600 ${
                        large ? 'text-[20px]' : 'text-[18px]'
                      }`}
                    >
                      <span className="shrink-0 font-medium text-slate-900">
                        <InlineMath latex={sym.symbol} />
                      </span>
                      <span
                        className={`shrink-0 text-cyan-700 ${
                          large ? 'text-[20px]' : 'text-[18px]'
                        }`}
                      >
                        <InlineMath latex={sym.dimension} />
                      </span>
                      <span className="text-slate-600">
                        <RichMathText text={sym.meaning} />
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
