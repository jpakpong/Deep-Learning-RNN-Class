import { CheckCircle2, HelpCircle, XCircle } from 'lucide-react';
import React from 'react';
import { KnowledgeCheckSpec } from '../types/curriculum';
import { RichMathText } from './EquationRenderer';

interface KnowledgeCheckProps {
  pageId: number;
  check: KnowledgeCheckSpec;
  selectedOption?: number;
  onSelect: (pageId: number, optionIndex: number) => void;
}

export const KnowledgeCheck: React.FC<KnowledgeCheckProps> = ({
  pageId,
  check,
  selectedOption,
  onSelect,
}) => {
  const hasAnswered = typeof selectedOption === 'number';
  const isCorrect = selectedOption === check.correctIndex;

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3.5 text-[18px]">
      <div className="mb-1.5 flex items-center gap-2 text-[18px] font-semibold text-blue-700">
        <HelpCircle className="h-5 w-5 shrink-0" />
        <span>Milestone Knowledge Check</span>
      </div>
      <p className="mb-2.5 text-[18px] font-medium leading-[1.45] text-slate-900">
        <RichMathText text={check.question} />
      </p>

      <div className="space-y-1.5">
        {check.options.map((option, idx) => {
          const isSelected = selectedOption === idx;
          const isRightOption = idx === check.correctIndex;
          let optionClasses =
            'border-slate-200 bg-slate-50/50 text-slate-700 hover:border-blue-300 hover:bg-blue-50/40';

          if (hasAnswered) {
            if (isRightOption) {
              optionClasses = 'border-emerald-300 bg-emerald-50 text-emerald-900';
            } else if (isSelected) {
              optionClasses = 'border-rose-300 bg-rose-50 text-rose-900';
            } else {
              optionClasses = 'border-slate-200 bg-white text-slate-400';
            }
          }

          return (
            <button
              key={idx}
              type="button"
              onClick={() => onSelect(pageId, idx)}
              className={`flex w-full items-center justify-between gap-3 rounded-md border px-3 py-2 text-left text-[18px] leading-[1.4] transition-colors cursor-pointer ${optionClasses}`}
            >
              <span>
                <span className="mr-2 font-mono font-semibold text-slate-500">
                  {String.fromCharCode(65 + idx)}.
                </span>
                <RichMathText text={option} />
              </span>
              {hasAnswered && isRightOption && (
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
              )}
              {hasAnswered && isSelected && !isRightOption && (
                <XCircle className="h-5 w-5 shrink-0 text-rose-600" />
              )}
            </button>
          );
        })}
      </div>

      {hasAnswered && (
        <div
          className={`mt-2.5 rounded-md border px-3 py-2 text-[18px] leading-[1.45] ${
            isCorrect
              ? 'border-emerald-200 bg-emerald-50/70 text-emerald-900'
              : 'border-amber-200 bg-amber-50/70 text-amber-900'
          }`}
        >
          <span className="font-semibold">
            {isCorrect ? 'Correct: ' : 'Review: '}
          </span>
          <RichMathText text={check.explanation} />
        </div>
      )}
    </div>
  );
};
