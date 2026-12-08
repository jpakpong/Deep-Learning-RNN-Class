import { Chapter } from '../types/curriculum';

export const CHAPTERS: Chapter[] = [
  {
    id: 1,
    number: '01',
    title: 'Foundations of Sequence Modeling',
    description:
      'Sequential dependencies, tensor conventions, limits of feedforward networks, and recurrent temporal memory.',
    estimatedMinutes: 40,
    pageIds: [1, 2, 3, 4, 5, 6],
  },
  {
    id: 2,
    number: '02',
    title: 'Basic RNN Mathematics',
    description:
      'Elman RNN parameterization, step-wise recurrence, hidden-state geometry, matrix dimensions, unrolling, and numerical passes.',
    estimatedMinutes: 50,
    pageIds: [7, 8, 9, 10, 11, 12],
  },
  {
    id: 3,
    number: '03',
    title: 'Sequence Architectures & Nonlinearities',
    description:
      'One-to-one, one-to-many, many-to-one, and many-to-many topologies, activation functions, and full sequence pipelines.',
    estimatedMinutes: 50,
    pageIds: [13, 14, 15, 16, 17, 18, 19],
  },
  {
    id: 4,
    number: '04',
    title: 'Training & Backpropagation Through Time',
    description:
      'Sequence loss aggregation, BPTT chain-rule derivation, vanishing and exploding gradients, clipping, and truncated BPTT.',
    estimatedMinutes: 60,
    pageIds: [20, 21, 22, 23, 24, 25],
  },
  {
    id: 5,
    number: '05',
    title: 'Gated Recurrent Architectures',
    description:
      'LSTM constant error carousel, forget/input/output gates, GRU reset/update equations, and bidirectional recurrence.',
    estimatedMinutes: 60,
    pageIds: [26, 27, 28, 29, 30, 31],
  },
  {
    id: 6,
    number: '06',
    title: 'Sequence-to-Sequence & Attention',
    description:
      'Encoder-decoder bottlenecks, teacher forcing, Bahdanau/Luong attention mechanics, and transition to Transformers.',
    estimatedMinutes: 50,
    pageIds: [32, 33, 34, 35, 36, 37],
  },
  {
    id: 7,
    number: '07',
    title: 'Domain Applications & Comparative Analysis',
    description:
      'Forecasting, NLP classification, speech spectrograms, anomaly detection, control systems, and CNN/Transformer trade-offs.',
    estimatedMinutes: 45,
    pageIds: [38, 39, 40, 41, 42, 43],
  },
  {
    id: 8,
    number: '08',
    title: 'Implementation, Laboratories & Synthesis',
    description:
      'NumPy and PyTorch implementations, packed batching loops, interactive simulators, exercises, and foundational references.',
    estimatedMinutes: 55,
    pageIds: [44, 45, 46, 47, 48, 49],
  },
];

export const COURSE_METADATA = {
  title: 'Recurrent Neural Networks',
  subtitle: 'Mathematical Foundations, Architectures, and Sequence Learning',
  totalPages: 49,
  totalChapters: 8,
  totalHours: '6h 45m',
  audience: 'Undergraduate & Graduate Deep Learning · NLP · Time Series · Engineering',
  objectives: [
    'Formulate sequence problems using batched tensor notation and recurrent state transitions.',
    'Derive Backpropagation Through Time (BPTT) and diagnose vanishing versus exploding Jacobian products.',
    'Analyze and implement LSTM, GRU, bidirectional, encoder-decoder, and attention mechanisms.',
    'Build reproducible NumPy and PyTorch sequence models with proper padding, masking, and gradient clipping.',
  ],
};
