export type DiagramId =
  | 'rnn-intro-timeline'
  | 'sequential-data-modalities'
  | 'sequence-tensor-cube'
  | 'feedforward-vs-rnn'
  | 'folded-vs-unrolled-loop'
  | 'overall-rnn-architecture'
  | 'basic-rnn-parameters'
  | 'step-computation-flow'
  | 'hidden-state-memory'
  | 'matrix-dimensions-map'
  | 'weight-sharing-unroll'
  | 'numerical-forward-graph'
  | 'cardinality-taxonomy'
  | 'one-to-one-baseline'
  | 'many-to-one-sentiment'
  | 'one-to-many-caption'
  | 'many-to-many-sync'
  | 'activation-curves'
  | 'complete-sequence-pipeline'
  | 'sequence-loss-aggregation'
  | 'bptt-chain-rule'
  | 'bptt-gradient-accumulation'
  | 'vanishing-gradient-decay'
  | 'exploding-gradient-clipping'
  | 'truncated-bptt-padding'
  | 'lstm-memory-overview'
  | 'lstm-gates-anatomy'
  | 'lstm-constant-error-carousel'
  | 'gru-gates-anatomy'
  | 'rnn-lstm-gru-comparison'
  | 'bidirectional-rnn'
  | 'encoder-decoder-bridge'
  | 'seq2seq-teacher-forcing'
  | 'attention-intuition'
  | 'attention-math-flow'
  | 'attention-alignment-matrix'
  | 'rnn-to-transformer'
  | 'timeseries-forecasting-window'
  | 'nlp-classification-pipeline'
  | 'speech-spectrogram-rnn'
  | 'anomaly-reconstruction-error'
  | 'control-system-identification'
  | 'architecture-tradeoffs-radar'
  | 'numpy-pytorch-tensor-flow'
  | 'pytorch-rnn-variants'
  | 'training-validation-pipeline'
  | 'simulator-architecture'
  | 'parameter-scaling-chart'
  | 'course-synthesis-roadmap';

export type LabId =
  | 'rnn-unrolling'
  | 'hidden-state-explorer'
  | 'bptt-explorer'
  | 'lstm-cell'
  | 'gru-cell'
  | 'attention-lab'
  | 'forecasting-lab'
  | 'architecture-explorer';

export interface EquationSymbol {
  symbol: string;
  dimension: string;
  meaning: string;
}

export interface EquationSpec {
  latex: string;
  label?: string;
  symbols: EquationSymbol[];
}

export interface NumericalExampleSpec {
  title: string;
  given: string;
  steps: string[];
  result: string;
}

export interface CodeExampleSpec {
  title: string;
  language: 'python';
  code: string;
  expectedOutput: string;
  explanation: string;
}

export interface KnowledgeCheckSpec {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface SlidePage {
  id: number;
  chapterId: number;
  title: string;
  subtitle: string;
  objective: string;
  durationMinutes: number;
  explanation: string[];
  keyInsight: string;
  equations?: EquationSpec[];
  numericalExample?: NumericalExampleSpec;
  diagramId: DiagramId;
  diagramCaption: string;
  labId?: LabId;
  codeExample?: CodeExampleSpec;
  secondaryCodeExample?: CodeExampleSpec;
  knowledgeCheck?: KnowledgeCheckSpec;
  takeaway: string;
}

export interface Chapter {
  id: number;
  number: string;
  title: string;
  description: string;
  estimatedMinutes: number;
  pageIds: number[];
}

export interface CourseProgress {
  currentPageId: number;
  completedIds: number[];
  bookmarkedIds: number[];
  quizResults: Record<number, number>;
  lastVisitedAt: string;
}

export type SlideAspectRatio = '16:9' | '4:3';
