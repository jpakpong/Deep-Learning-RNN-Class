import React from 'react';
import { DiagramId } from '../types/curriculum';
import { RichMathText } from './EquationRenderer';
import { renderAdvancedDiagram } from './diagrams/AdvancedDiagrams';
import { renderFoundationsDiagram } from './diagrams/FoundationsDiagrams';

interface ArchitectureDiagramProps {
  diagramId: DiagramId;
  caption: string;
  compact?: boolean;
  fullHeight?: boolean;
}

const DIAGRAMS_WITH_SIGNAL_LEGEND = new Set<DiagramId>([
  'rnn-intro-timeline',
  'folded-vs-unrolled-loop',
  'overall-rnn-architecture',
  'basic-rnn-parameters',
  'step-computation-flow',
  'hidden-state-memory',
  'matrix-dimensions-map',
  'weight-sharing-unroll',
  'numerical-forward-graph',
  'cardinality-taxonomy',
  'one-to-one-baseline',
  'one-to-many-caption',
  'many-to-one-sentiment',
  'many-to-many-sync',
  'complete-sequence-pipeline',
]);

export const ArchitectureDiagram: React.FC<ArchitectureDiagramProps> = ({
  diagramId,
  caption,
  compact = false,
  fullHeight = false,
}) => {
  const diagram =
    renderFoundationsDiagram(diagramId) || renderAdvancedDiagram(diagramId);
  const showLegend = DIAGRAMS_WITH_SIGNAL_LEGEND.has(diagramId);

  return (
    <div
      className={`rounded-lg border border-slate-200 bg-white ${
        fullHeight ? 'flex h-full min-h-0 flex-col justify-between' : ''
      } ${compact ? 'p-2.5' : 'p-3.5'}`}
    >
      <div
        className={`flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 text-[11px] text-slate-500 shrink-0 ${
          compact ? 'mb-1.5 pb-1.5' : 'mb-2.5 pb-2'
        }`}
      >
        <span className="font-medium text-slate-700">Architectural &amp; Signal Flow Diagram</span>
        {showLegend && (
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-xs bg-blue-600" aria-hidden="true" />
              <span>Inputs / Outputs</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-xs bg-cyan-600" aria-hidden="true" />
              <span>Temporal Links</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-xs bg-orange-600" aria-hidden="true" />
              <span>Memory / Gates</span>
            </span>
          </div>
        )}
      </div>

      <div
        className={`flex items-center justify-center rounded-md bg-slate-50/70 ${
          fullHeight
            ? 'flex-1 min-h-0 p-3 [&>svg]:max-h-full [&>svg]:max-w-full [&>svg]:h-full [&>svg]:w-auto'
            : compact
            ? 'p-1.5 [&>svg]:max-h-[235px] [&>svg]:w-auto'
            : 'p-2.5'
        }`}
      >
        {diagram}
      </div>

      <p
        className={`text-[18px] leading-[1.42] text-slate-600 shrink-0 ${
          fullHeight ? 'mt-2.5 border-t border-slate-100 pt-2' : compact ? 'mt-2' : 'mt-2.5'
        }`}
      >
        <RichMathText text={caption} />
      </p>
    </div>
  );
};
