import { SlidePage } from '../types/curriculum';

export const SLIDES_CH_1_TO_2: SlidePage[] = [
  // CHAPTER 1: Foundations (Pages 1-6)
  {
    id: 1,
    chapterId: 1,
    title: 'Introduction to Recurrent Neural Networks',
    subtitle: 'Modeling Ordered Processes with Persistent State',
    objective: 'Define what makes a neural network recurrent and why internal state enables temporal reasoning.',
    durationMinutes: 6,
    explanation: [
      'A Recurrent Neural Network (RNN) is a neural architecture designed to process ordered sequences $X = (x_1, x_2, \\dots, x_T)$ by maintaining an internal hidden state vector $h_t$ that evolves across time steps.',
      'Unlike static networks that map each input independently to an output, an RNN feeds its previous hidden representation $h_{t-1}$ back into the computation at step $t$, coupling past context with present observations.',
    ],
    keyInsight: 'Recurrence turns depth in space into depth in time while reusing the same learned transition parameters at every step.',
    equations: [
      {
        label: 'Core Recurrent Paradigm',
        latex: 'h_t = f_\\theta(h_{t-1}, x_t)',
        symbols: [
          { symbol: 'x_t', dimension: '\\mathbb{R}^{d_x}', meaning: 'Input observation at discrete step $t$' },
          { symbol: 'h_t', dimension: '\\mathbb{R}^{d_h}', meaning: 'Hidden memory state summarizing steps $1 \\dots t$' },
          { symbol: 'f_\\theta', dimension: '\\text{map}', meaning: 'Parameterized transition function shared across $t$' },
        ],
      },
    ],
    diagramId: 'rnn-intro-timeline',
    diagramCaption: 'Temporal recurrence couples each input $x_t$ with the prior state $h_{t-1}$ via shared transition weights $W_{hh}$.',
    takeaway: 'RNNs compress variable-length histories into a fixed-dimensional state vector updated incrementally at each step.',
  },
  {
    id: 2,
    chapterId: 1,
    title: 'Nature of Sequential Data',
    subtitle: 'Temporal Ordering, Variable Length, and Causal Dependencies',
    objective: 'Distinguish sequential data from i.i.d. tabular data across text, time series, and audio.',
    durationMinutes: 6,
    explanation: [
      'In independent and identically distributed (i.i.d.) datasets, permuting rows leaves the problem unchanged. In sequential data, order carries meaning: reversing words changes syntax, and shuffling sensor readings destroys dynamics.',
      'Sequences also exhibit non-stationary correlations across arbitrary lags and arrive in variable lengths $T$, requiring models whose parameter count does not depend on sequence duration.',
    ],
    keyInsight: 'Sequential tasks demand shift-invariant temporal operators and variable-length processing without fixed input slots.',
    diagramId: 'sequential-data-modalities',
    diagramCaption: 'Three canonical sequential modalities: discrete token streams, continuous multivariate time series, and acoustic frames.',
    numericalExample: {
      title: 'Markov vs Long-Range Context',
      given: 'Consider a sentence of length $T = 18$ where the subject appears at $t = 2$ and the verb agrees at $t = 16$.',
      steps: [
        'A first-order Markov model conditions only on $x_{t-1}$, missing lag $14$.',
        'A recurrent state $h_t$ carries an exponentially or gated summary from $t = 2$ forward to $t = 16$.',
      ],
      result: 'Effective sequence models must propagate information across lags much larger than local windows.',
    },
    takeaway: 'Order sensitivity, variable length T, and long-range temporal dependencies define sequence modeling.',
  },
  {
    id: 3,
    chapterId: 1,
    title: 'Sequence and Tensor Notation',
    subtitle: 'From Mathematical Vectors to Batched 3D PyTorch Tensors',
    objective: 'Master exact mathematical and PyTorch (B, T, d_x) tensor conventions.',
    durationMinutes: 7,
    explanation: [
      'Mathematically, a single sequence is written $X = (x_1, x_2, \\dots, x_T)$ where each step $x_t \\in \\mathbb{R}^{d_x}$ is a $d_x$-dimensional feature vector.',
      'In deep learning frameworks like PyTorch, mini-batches of $B$ sequences padded to length $T$ form a 3D tensor of shape $(B, T, d_x)$ when `batch_first=True` (or $(T, B, d_x)$ by legacy default).',
    ],
    keyInsight: 'Consistent tracking of Batch (B), Time (T), and Feature (d_x) axes prevents silent broadcasting bugs.',
    equations: [
      {
        label: 'Sequence & Batched Tensor Definition',
        latex: 'X = (x_1, x_2, \\dots, x_T), \\quad \\mathbf{X}_{\\text{batch}} \\in \\mathbb{R}^{B \\times T \\times d_x}',
        symbols: [
          { symbol: 'B', dimension: '\\mathbb{N}', meaning: 'Mini-batch size (number of independent sequences)' },
          { symbol: 'T', dimension: '\\mathbb{N}', meaning: 'Number of discrete time steps in the sequence' },
          { symbol: 'd_x', dimension: '\\mathbb{N}', meaning: 'Feature dimensionality per time step' },
        ],
      },
    ],
    diagramId: 'sequence-tensor-cube',
    diagramCaption: 'A 3D batch tensor slices along time $T$ to yield $(B, d_x)$ step matrices for recurrent updates.',
    codeExample: {
      title: 'Constructing a Batched Sequence Tensor in PyTorch',
      language: 'python',
      code: `import torch

B, T, d_x = 4, 10, 6  # 4 sequences, 10 time steps, 6 features each
X = torch.randn(B, T, d_x)
x_t = X[:, 0, :]      # Slice step t=0 -> shape (B, d_x)
print("Full tensor:", tuple(X.shape))
print("Single step:", tuple(x_t.shape))`,
      expectedOutput: `Full tensor: (4, 10, 6)\nSingle step: (4, 6)`,
      explanation: 'Slicing axis $1$ extracts a synchronized time step across all $B$ sequences in the mini-batch.',
    },
    takeaway: 'Every RNN input tensor has three axes: Batch B, Time T, and Input Features d_x.',
  },
  {
    id: 4,
    chapterId: 1,
    title: 'Limitations of Feedforward & Convolutional Models',
    subtitle: 'Why Fixed Windows and Unshared Weights Fail Arbitrary Sequences',
    objective: 'Contrast MLPs, 1D CNNs, and RNNs in parameter sharing and receptive-field growth.',
    durationMinutes: 7,
    explanation: [
      'Flattening a sequence into an MLP requires fixed maximum length $T_{\\max}$ and assigns separate parameters to each time index, failing to generalize a pattern learned at $t=3$ when it reappears at $t=19$.',
      '1D convolutions share kernels across time, achieving translation equivariance, yet a finite kernel width $k$ only captures fixed receptive fields unless stacked deeply or dilated.',
    ],
    keyInsight: 'Recurrent weight sharing grants translation equivariance in time while allowing an unbounded effective horizon.',
    diagramId: 'feedforward-vs-rnn',
    diagramCaption: 'MLP binds parameters to absolute positions; 1D CNN spans fixed $k$-step windows; RNN propagates state indefinitely.',
    takeaway: 'Feedforward nets lack temporal parameter sharing; RNNs reuse identical transition matrices across any position t.',
  },
  {
    id: 5,
    chapterId: 1,
    title: 'Recurrence and Temporal Memory',
    subtitle: 'Dynamical Systems Perspective on Hidden States',
    objective: 'Interpret an RNN as a discrete-time nonlinear dynamical system with feedback.',
    durationMinutes: 7,
    explanation: [
      'A folded RNN diagram shows a self-loop around the hidden state $h_t$. Conceptually, $h_t$ acts as lossy working memory: at each tick, incoming evidence $x_t$ perturbs the existing trajectory $h_{t-1}$.',
      'Because $h_t$ has fixed dimension $d_h$ regardless of sequence length $T$, the network must learn which historical features to preserve and which to overwrite.',
    ],
    keyInsight: 'The hidden state is a fixed-capacity summary of the entire past prefix (x_1, ..., x_t).',
    equations: [
      {
        label: 'Discrete Dynamical Update',
        latex: 'h_t = \\phi\\big(W_{xh}x_t + W_{hh}h_{t-1} + b_h\\big)',
        symbols: [
          { symbol: 'W_{xh}', dimension: 'd_h \\times d_x', meaning: 'Input-to-hidden projection matrix' },
          { symbol: 'W_{hh}', dimension: 'd_h \\times d_h', meaning: 'Recurrent state transition matrix' },
          { symbol: 'b_h', dimension: 'd_h', meaning: 'Hidden bias vector' },
          { symbol: '\\phi', dimension: '\\text{elementwise}', meaning: 'Pointwise nonlinearity (typically $\\tanh$)' },
        ],
      },
    ],
    diagramId: 'folded-vs-unrolled-loop',
    diagramCaption: 'A single folded feedback loop unfolds over time into a deep directed acyclic graph of identical cells.',
    takeaway: 'Folding expresses compactness of parameters; unfolding reveals the exact computational path over time.',
  },
  {
    id: 6,
    chapterId: 1,
    title: 'Overall RNN Architecture',
    subtitle: 'Input Encoding, Recurrent Core, and Output Readout',
    objective: 'Trace the three modular stages of any recurrent neural architecture.',
    durationMinutes: 7,
    explanation: [
      'Every recurrent model separates cleanly into three stages: an input projection (or embedding lookup for discrete tokens), a recurrent transition core updating $h_t$, and a task-specific readout head predicting $y_t$.',
      'Decoupling the internal memory dimension $d_h$ from the input dimension $d_x$ and output dimension $d_y$ lets engineers scale representational capacity independently of data dimensionality.',
    ],
    keyInsight: 'Separating d_x, d_h, and d_y allows a small or sparse input to drive a rich latent memory space.',
    diagramId: 'overall-rnn-architecture',
    diagramCaption: 'Full single-cell dataflow showing matrix projections, summation with bias, activation $\\phi$, and readout $\\psi$.',
    codeExample: {
      title: 'Inspecting PyTorch nn.RNN Module Dimensions',
      language: 'python',
      code: `import torch
import torch.nn as nn

rnn = nn.RNN(input_size=8, hidden_size=16, batch_first=True)
readout = nn.Linear(16, 3)

x = torch.randn(2, 5, 8)        # (B=2, T=5, d_x=8)
h_seq, h_last = rnn(x)          # h_seq: (2, 5, 16), h_last: (1, 2, 16)
logits = readout(h_seq)         # (2, 5, 3)
print("h_seq:", tuple(h_seq.shape), "logits:", tuple(logits.shape))`,
      expectedOutput: `h_seq: (2, 5, 16) logits: (2, 5, 3)`,
      explanation: '`nn.RNN` returns all hidden states $(B, T, d_h)$ plus the final layer state $(1, B, d_h)$; `Linear` projects $d_h$ to $d_y$.',
    },
    takeaway: 'An RNN cleanly decouples input encoding (d_x), recurrent memory (d_h), and task output readout (d_y).',
  },

  // CHAPTER 2: Basic RNN Mathematics (Pages 7-12)
  {
    id: 7,
    chapterId: 2,
    title: 'Elman RNN Model & Parameterization',
    subtitle: 'Counting Every Weight Matrix and Bias Vector',
    objective: 'Enumerate all five trainable parameter tensors in a standard Elman RNN and calculate total parameter count.',
    durationMinutes: 8,
    explanation: [
      'The classic Elman RNN (1990) is governed by five parameter arrays: input-to-hidden $W_{xh}$, hidden-to-hidden $W_{hh}$, hidden bias $b_h$, hidden-to-output $W_{hy}$, and output bias $b_y$.',
      'Notice that the parameter count depends solely on $d_x$, $d_h$, and $d_y$—never on the sequence length $T$.',
    ],
    keyInsight: 'Total parameters scale quadratically with hidden width d_h² due to the recurrent matrix W_hh.',
    equations: [
      {
        label: 'Parameter Count Formula',
        latex: 'N_{\\text{params}} = (d_h d_x + d_h^2 + d_h) + (d_y d_h + d_y)',
        symbols: [
          { symbol: 'd_h d_x', dimension: 'W_{xh}', meaning: 'Weights mapping input vector $x_t$ to hidden units' },
          { symbol: 'd_h^2', dimension: 'W_{hh}', meaning: 'Recurrent weights coupling $h_{t-1}$ to $h_t$' },
          { symbol: 'd_h + d_y', dimension: 'b_h, b_y', meaning: 'Bias offsets for hidden and output layers' },
        ],
      },
    ],
    numericalExample: {
      title: 'Exact Parameter Budget',
      given: '$d_x = 10$, $d_h = 32$, $d_y = 4$ (single bias vector per layer).',
      steps: [
        'Recurrent cell: $32 \\times 10 + 32 \\times 32 + 32 = 320 + 1{,}024 + 32 = 1{,}376$ parameters.',
        'Output linear head: $4 \\times 32 + 4 = 132$ parameters.',
      ],
      result: 'Total $= 1{,}508$ trainable parameters for sequences of any length $T$.',
    },
    diagramId: 'basic-rnn-parameters',
    diagramCaption: 'Each parameter matrix connects a specific pair of vector spaces with fixed dimensions.',
    takeaway: 'Parameter count is independent of sequence length T and dominated by O(d_h²) recurrent weights.',
  },
  {
    id: 8,
    chapterId: 2,
    title: 'Computation Per Time Step',
    subtitle: 'Affine Transformation, Summation, and Pointwise Nonlinearity',
    objective: 'Break down a single time step t into exact linear algebra operations.',
    durationMinutes: 8,
    explanation: [
      'At step $t$, the cell receives two vectors: the current input $x_t$ and the previous hidden state $h_{t-1}$ (initialized to $h_0 = \\mathbf{0}$ when $t=1$).',
      'Computing $W_{xh}x_t + W_{hh}h_{t-1} + b_h$ is algebraically equivalent to concatenating $[x_t; h_{t-1}]$ and multiplying by a single combined matrix $[W_{xh}, W_{hh}]$.',
    ],
    keyInsight: 'Concatenating [x_t; h_{t-1}] turns two small matrix-vector products into one fused BLAS GEMM call.',
    equations: [
      {
        label: 'Pre-Activation & Concatenated Form',
        latex: 'a_t = W_{xh}x_t + W_{hh}h_{t-1} + b_h = \\begin{bmatrix} W_{xh} & W_{hh} \\end{bmatrix} \\begin{bmatrix} x_t \\\\ h_{t-1} \\end{bmatrix} + b_h',
        symbols: [
          { symbol: 'a_t', dimension: '\\mathbb{R}^{d_h}', meaning: 'Pre-activation logit vector at time step $t$' },
          { symbol: '[x_t; h_{t-1}]', dimension: '\\mathbb{R}^{d_x + d_h}', meaning: 'Concatenated input-state column vector' },
        ],
      },
    ],
    diagramId: 'step-computation-flow',
    diagramCaption: 'Two parallel affine projections merge at the summation node before passing through $\\phi$.',
    takeaway: 'Every step t performs one fused affine projection followed by an elementwise activation φ.',
  },
  {
    id: 9,
    chapterId: 2,
    title: 'The Hidden State Vector',
    subtitle: 'Geometry, Boundedness, and Information Compression',
    objective: 'Understand how h_t encodes temporal context and interactively modify its inputs.',
    durationMinutes: 9,
    explanation: [
      'When $\\phi = \\tanh$, every component of $h_t$ stays bounded inside $(-1, +1)$, preventing unbounded state growth during long forward passes.',
      'Use the interactive explorer below to adjust $x_t$, $h_{t-1}$, weight scales, and activation $\\phi$ to observe how current evidence competes with prior state.',
    ],
    keyInsight: 'When ||W_hh|| is small, old memory fades rapidly; when ||W_hh|| dominates ||W_xh||, prior state persists.',
    diagramId: 'hidden-state-memory',
    diagramCaption: 'Hidden units act as distributed coordinates balancing new input projections against recurrent persistence.',
    labId: 'hidden-state-explorer',
    takeaway: 'The hidden state h_t balances new evidence W_xh x_t against retained memory W_hh h_{t-1}.',
  },
  {
    id: 10,
    chapterId: 2,
    title: 'State & Output Equations with Dimensions',
    subtitle: 'Row-Vector vs Column-Vector Conventions',
    objective: 'Verify matrix multiplication conformability for both mathematical column vectors and batched row matrices.',
    durationMinutes: 8,
    explanation: [
      'In mathematical derivations, vectors are columns: $W_{xh} \\in \\mathbb{R}^{d_h \\times d_x}$ multiplies $x_t \\in \\mathbb{R}^{d_x \\times 1}$ from the left.',
      'In batched code, each batch item is a row of $X_t \\in \\mathbb{R}^{B \\times d_x}$, so frameworks compute $X_t W_{xh}^\\top + H_{t-1} W_{hh}^\\top + b_h$ yielding shape $(B, d_h)$.',
    ],
    keyInsight: 'Checking inner dimensions guarantees mathematical derivations match PyTorch weight shapes (d_h, d_x).',
    equations: [
      {
        label: 'Column-Vector State & Output Equations',
        latex: 'h_t = \\phi(W_{xh} x_t + W_{hh} h_{t-1} + b_h), \\quad y_t = \\psi(W_{hy} h_t + b_y)',
        symbols: [
          { symbol: 'W_{xh} x_t', dimension: '(d_h \\times d_x)(d_x \\times 1) \\to d_h', meaning: 'Conforming input projection' },
          { symbol: 'W_{hh} h_{t-1}', dimension: '(d_h \\times d_h)(d_h \\times 1) \\to d_h', meaning: 'Conforming recurrent projection' },
          { symbol: 'W_{hy} h_t', dimension: '(d_y \\times d_h)(d_h \\times 1) \\to d_y', meaning: 'Conforming output readout projection' },
        ],
      },
    ],
    numericalExample: {
      title: 'Dimension & Shape Trace ($B = 8,\\; d_x = 12,\\; d_h = 20,\\; d_y = 4$)',
      given: 'Column input $x_t \\in \\mathbb{R}^{12 \\times 1}$ vs batched row-major $X_t \\in \\mathbb{R}^{8 \\times 12}$ and $H_{t-1} \\in \\mathbb{R}^{8 \\times 20}$.',
      steps: [
        'Column form: $(20 \\times 12)(12 \\times 1) + (20 \\times 20)(20 \\times 1) \\to h_t \\in \\mathbb{R}^{20 \\times 1}$.',
        'Batched recurrence: $X_t W_{xh}^\\top$ is $(8 \\times 12)(12 \\times 20) = (8 \\times 20)$; $H_{t-1} W_{hh}^\\top$ is $(8 \\times 20)$.',
        'Output readout: $Y_t = \\psi(H_t W_{hy}^\\top + b_y)$ maps $(8 \\times 20)(20 \\times 4) \\to (8 \\times 4)$.',
      ],
      result: 'Step state $H_t$ has shape $(8, 20)$ and step output $Y_t$ has shape $(8, 4)$.',
    },
    diagramId: 'matrix-dimensions-map',
    diagramCaption: 'Inner matrix dimensions cancel cleanly: $(d_h \\times d_x)(d_x \\times 1) = (d_h \\times 1)$.',
    takeaway: 'Always verify that inner matrix dimensions align before writing recurrent forward or backward code.',
  },
  {
    id: 11,
    chapterId: 2,
    title: 'Unrolling Through Time & Shared Weights',
    subtitle: 'Converting Recurrence into an Acyclic Computation Graph',
    objective: 'Simulate temporal unrolling across T steps and verify weight invariance.',
    durationMinutes: 10,
    explanation: [
      'Unrolling expands the recurrent loop for a concrete sequence of length $T$ into $T$ chained layers. Each layer $t$ receives $x_t$ and $h_{t-1}$ and references the exact same weight matrices $W_{xh}, W_{hh}, W_{hy}$.',
      'Experiment with the interactive unrolling simulator below: step forward and backward, alter $W_{hh}$ or activation $\\phi$, and watch $h_t$ and $y_t$ evolve.',
    ],
    keyInsight: 'Unrolling reveals that an RNN of length T has effective computational depth T, even though parameters are shared.',
    diagramId: 'weight-sharing-unroll',
    diagramCaption: 'Every step $t = 1, \\dots, T$ executes the identical weight tensors $W_{xh}$, $W_{hh}$, and $W_{hy}$.',
    labId: 'rnn-unrolling',
    takeaway: 'Shared weights keep parameter count constant while unrolling exposes a T-layer computational graph.',
  },
  {
    id: 12,
    chapterId: 2,
    title: 'Worked Numerical Forward Pass',
    subtitle: 'Hand-Computed Three-Step Elman RNN Trace',
    objective: 'Compute exact floating-point states and outputs across three time steps by hand and in NumPy.',
    durationMinutes: 9,
    explanation: [
      'Tracing concrete numbers eliminates any ambiguity in matrix order, bias addition, and nonlinearity application.',
      'Let $d_x=1, d_h=2, d_y=1$ with initial state $h_0 = [0, 0]^\\top$, $W_{xh} = [0.5, -0.5]^\\top$, $W_{hh} = [[0.6, 0.0], [0.2, 0.5]]$, $b_h = [0, 0]^\\top$, $W_{hy} = [1.0, 0.5]$, $b_y = 0$, and scalar input sequence $X = (1.0, 0.5, -1.0)$.',
    ],
    keyInsight: 'Step-by-step numerical verification is the fastest unit test for custom recurrent implementations.',
    numericalExample: {
      title: '3-Step Scalar-to-Vector Forward Pass ($\\phi = \\tanh$)',
      given: '$h_0 = [0, 0]^\\top$, $x_1 = 1.0$, $x_2 = 0.5$, $x_3 = -1.0$.',
      steps: [
        '$t=1$: $a_1 = [0.5, -0.5]^\\top \\to h_1 = \\tanh(a_1) = [0.4621, -0.4621]^\\top \\to y_1 = 1.0(0.4621) + 0.5(-0.4621) = 0.2311$.',
        '$t=2$: $a_2 = [0.25, -0.25]^\\top + [0.2773, -0.1386]^\\top = [0.5273, -0.3886]^\\top \\to h_2 = [0.4833, -0.3702]^\\top \\to y_2 = 0.2982$.',
        '$t=3$: $a_3 = [-0.5, 0.5]^\\top + [0.2900, -0.0884]^\\top = [-0.2100, 0.4116]^\\top \\to h_3 = [-0.2070, 0.3900]^\\top \\to y_3 = -0.0120$.',
      ],
      result: 'Final output sequence $Y = (0.2311, 0.2982, -0.0120)$.',
    },
    diagramId: 'numerical-forward-graph',
    diagramCaption: 'Each state vector $h_t$ feeds directly into both readout $y_t$ and the next state transition $a_{t+1}$.',
    codeExample: {
      title: 'Verifying the Hand-Computed Forward Pass in NumPy',
      language: 'python',
      code: `import numpy as np

W_xh = np.array([[0.5], [-0.5]])
W_hh = np.array([[0.6, 0.0], [0.2, 0.5]])
W_hy = np.array([[1.0, 0.5]])
h = np.zeros((2, 1))

for t, x_val in enumerate([1.0, 0.5, -1.0], start=1):
    x = np.array([[x_val]])
    h = np.tanh(W_xh @ x + W_hh @ h)
    y = W_hy @ h
    print(f"t={t} | h={h.ravel().round(4)} | y={float(y):.4f}")`,
      expectedOutput: `t=1 | h=[ 0.4621 -0.4621] | y=0.2311\nt=2 | h=[ 0.4833 -0.3702] | y=0.2982\nt=3 | h=[-0.207   0.39  ] | y=-0.0120`,
      explanation: 'NumPy matches our analytical 4-decimal trace at every time step.',
    },
    takeaway: 'Concrete small-dimensional numerical traces validate tensor shapes, matrix transpose conventions, and recurrence.',
  },
];
