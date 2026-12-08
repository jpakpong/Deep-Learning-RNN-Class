import { Check, Copy, Terminal } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { CodeExampleSpec } from '../types/curriculum';
import { RichMathText } from './EquationRenderer';

interface CodeExampleProps {
  spec: CodeExampleSpec;
  fullHeight?: boolean;
}

const KEYWORDS = new Set([
  'import',
  'from',
  'as',
  'def',
  'class',
  'return',
  'for',
  'in',
  'range',
  'if',
  'else',
  'elif',
  'with',
  'super',
  'self',
  'True',
  'False',
  'None',
  'and',
  'or',
  'not',
]);

const BUILTINS = new Set([
  'torch',
  'nn',
  'F',
  'np',
  'print',
  'len',
  'tuple',
  'zip',
  'enumerate',
  'reversed',
  'float',
  'int',
  'sum',
]);

function highlightPythonLine(line: string): React.ReactNode[] {
  const commentIndex = line.indexOf('#');
  const codePart = commentIndex >= 0 ? line.slice(0, commentIndex) : line;
  const commentPart = commentIndex >= 0 ? line.slice(commentIndex) : '';

  const tokens: React.ReactNode[] = [];
  const tokenRegex = /(".*?"|'.*?'|\b\d+(?:\.\d+)?\b|\b[A-Za-z_][A-Za-z0-9_]*\b)/g;
  let lastIdx = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(codePart)) !== null) {
    if (match.index > lastIdx) {
      tokens.push(codePart.slice(lastIdx, match.index));
    }
    const word = match[0];
    if (word.startsWith('"') || word.startsWith("'")) {
      tokens.push(
        <span key={match.index} className="text-emerald-700">
          {word}
        </span>
      );
    } else if (/^\d/.test(word)) {
      tokens.push(
        <span key={match.index} className="text-orange-700">
          {word}
        </span>
      );
    } else if (KEYWORDS.has(word)) {
      tokens.push(
        <span key={match.index} className="font-medium text-blue-700">
          {word}
        </span>
      );
    } else if (BUILTINS.has(word)) {
      tokens.push(
        <span key={match.index} className="text-cyan-700">
          {word}
        </span>
      );
    } else {
      tokens.push(word);
    }
    lastIdx = match.index + word.length;
  }

  if (lastIdx < codePart.length) {
    tokens.push(codePart.slice(lastIdx));
  }

  if (commentPart) {
    tokens.push(
      <span key="comment" className="italic text-slate-400">
        {commentPart}
      </span>
    );
  }

  return tokens.length > 0 ? tokens : [' '];
}

export const CodeExample: React.FC<CodeExampleProps> = ({ spec, fullHeight = false }) => {
  const [copied, setCopied] = useState(false);

  const lines = useMemo(() => spec.code.split('\n'), [spec.code]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(spec.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback if clipboard unavailable
      setCopied(false);
    }
  };

  return (
    <div
      className={`rounded-lg border border-slate-200 bg-white overflow-hidden ${
        fullHeight ? 'flex h-full min-h-0 flex-col' : ''
      }`}
    >
      <div className="flex items-center justify-between gap-4 border-b border-slate-200 bg-slate-50 px-3.5 py-2 shrink-0">
        <div className="min-w-0">
          <span className="text-xs font-semibold text-slate-800">{spec.title}</span>
          <span className="ml-2 text-xs text-slate-500">Python 3</span>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-600" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5 text-slate-500" />
              <span>Copy Code</span>
            </>
          )}
        </button>
      </div>

      <div
        className={`overflow-auto bg-slate-50/40 p-3 font-mono text-[13px] leading-relaxed text-slate-800 ${
          fullHeight ? 'flex-1 min-h-0' : ''
        }`}
      >
        <table className="w-full border-collapse">
          <tbody>
            {lines.map((line, idx) => (
              <tr key={idx}>
                <td className="w-7 select-none pr-3 text-right text-[11px] text-slate-400 tabular-nums">
                  {idx + 1}
                </td>
                <td className="whitespace-pre">{highlightPythonLine(line)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="border-t border-slate-200 bg-slate-900 px-3.5 py-2.5 text-slate-100 shrink-0">
        <div className="mb-1 flex items-center gap-1.5 text-[11px] font-medium text-cyan-300">
          <Terminal className="h-3.5 w-3.5" />
          <span>Expected Output</span>
        </div>
        <pre className="overflow-x-auto font-mono text-[12px] leading-snug text-slate-200 whitespace-pre-wrap">
          {spec.expectedOutput}
        </pre>
      </div>

      <div className="border-t border-slate-200 bg-white px-4 py-3 text-[18px] leading-[1.45] text-slate-600 shrink-0">
        <RichMathText text={spec.explanation} />
      </div>
    </div>
  );
};
