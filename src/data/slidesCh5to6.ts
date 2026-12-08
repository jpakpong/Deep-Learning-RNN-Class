import { SlidePage } from '../types/curriculum';

export const SLIDES_CH_5_TO_6: SlidePage[] = [
  // CHAPTER 5: Gated Recurrent Architectures (Pages 26-31) — Architectural Core Priority
  {
    id: 26,
    chapterId: 5,
    title: 'Long Short-Term Memory (LSTM) Overview',
    subtitle: 'Solving Vanishing Gradients with an Additive Memory Highway',
    objective: 'Explain why separating cell state c_t from hidden state h_t stabilizes long-horizon memory.',
    durationMinutes: 10,
    explanation: [
      'Introduced by Hochreiter & Schmidhuber (1997) and refined with forget gates by Gers et al. (2000), the LSTM decouples long-term storage—the cell state $c_t$—from working readout $h_t$.',
      'Instead of repeatedly multiplying $h_{t-1}$ by $W_{hh}$ and squeezing through $\\tanh$ at every tick, $c_t$ evolves primarily via elementwise addition controlled by learned sigmoid gates in $(0, 1)$.',
    ],
    keyInsight: 'An additive cell-state highway avoids repeated matrix-tanh shrinkage across time steps.',
    diagramId: 'lstm-memory-overview',
    diagramCaption: 'The upper cell-state highway runs straight across the LSTM cell with only elementwise gating.',
    takeaway: 'LSTM introduces a protected cell state c_t alongside h_t to preserve long-range information.',
  },
  {
    id: 27,
    chapterId: 5,
    title: 'LSTM Gates and Complete Equations',
    subtitle: 'Forget, Input, Candidate, Cell Update, and Output Equations',
    objective: 'Write and interpret all six LSTM equations and experiment directly with gate values.',
    durationMinutes: 12,
    explanation: [
      'Each LSTM step computes three sigmoid gates ($f_t, i_t, o_t \\in (0,1)^{d_h}$) and one candidate memory update ($\\tilde{c}_t \\in (-1,1)^{d_h}$) from $[h_{t-1}, x_t]$, accounting for $4\\times$ the parameters of a vanilla RNN.',
      'Adjust $c_{t-1}$, $h_{t-1}$, $x_t$, and the four gates below to watch how $f_t$ retains prior memory, $i_t \\odot \\tilde{c}_t$ writes candidate features, and $o_t$ exposes $h_t$ in real time.',
    ],
    keyInsight: 'Because LSTM has 4 parallel affine projections (f, i, c̃, o), its parameter count is exactly 4× a vanilla RNN of equal width.',
    diagramId: 'lstm-gates-anatomy',
    diagramCaption: 'All four gate sub-networks read $x_t$ and $h_{t-1}$ in parallel to regulate $c_t$ and $h_t$.',
    labId: 'lstm-cell',
    takeaway: 'f_t erases old cell slots, i_t writes new candidate content, and o_t controls what enters h_t.',
  },
  {
    id: 28,
    chapterId: 5,
    title: 'LSTM Information & Gradient Flow',
    subtitle: 'How the Constant Error Carousel Prevents Exponential Decay',
    objective: 'Derive ∂c_t/∂c_{t-1} to see why LSTM preserves gradients over 100+ steps.',
    durationMinutes: 10,
    explanation: [
      'Differentiating the cell update $c_t = f_t \\odot c_{t-1} + i_t \\odot \\tilde{c}_t$ with respect to $c_{t-1}$ yields a direct diagonal Jacobian $\\operatorname{diag}(f_t)$ alongside secondary gate paths through $h_{t-1}$.',
      'When forget bias $b_f > 0$ initializes $f_j \\approx 1$, backward gradients $\\prod_{j=k+1}^t f_j$ cruise uninterrupted across dozens of steps without hitting $W_{hh}$ or $\\tanh\'$ shrinkage.',
    ],
    keyInsight: 'When forget gate f_t ≈ 1, the partial derivative ∂c_t/∂c_{t-1} ≈ I lets gradients cruise backward cleanly.',
    equations: [
      {
        label: 'Direct Cell-State Jacobian & Highway',
        latex: '\\frac{\\partial c_t}{\\partial c_{t-1}} = \\operatorname{diag}(f_t) + \\text{indirect gate paths via } h_{t-1}',
        symbols: [
          { symbol: '\\operatorname{diag}(f_t)', dimension: 'd_h \\times d_h', meaning: 'Direct additive-highway derivative without $W_{hh}$ multiplication' },
        ],
      },
      {
        label: 'Multi-Step Highway Retention vs. Vanilla RNN Bound',
        latex: '\\frac{\\partial c_t}{\\partial c_k} \\approx \\prod_{j=k+1}^{t} \\operatorname{diag}(f_j) \\approx \\mathbf{I} \\;\\; (f_j \\to 1), \\qquad \\left\\|\\frac{\\partial h_t}{\\partial h_k}\\right\\|_2 \\le \\left(\\sigma_{\\max}(W_{hh})\\right)^{t-k}',
        symbols: [
          { symbol: '\\prod f_j', dimension: '\\in (0, 1)^{d_h}', meaning: 'Learned forget-gate retention stays near $1$ for persistent context' },
          { symbol: '\\sigma_{\\max}(W_{hh})', dimension: '< 1', meaning: 'Contractive vanilla spectral norm causing exponential decay' },
        ],
      },
    ],
    diagramId: 'lstm-constant-error-carousel',
    diagramCaption: 'Top: LSTM Constant Error Carousel preserves gradients via diag($f_j$). Bottom: Vanilla RNN shrinks gradients through $W_{hh}^\\top \\tanh\'$.',
    numericalExample: {
      title: 'Gradient Survival Over 40 Steps: Vanilla RNN vs. LSTM',
      given: 'Effective per-step factor $\\rho_{\\text{RNN}} = 0.75$ in a vanilla $\\tanh$ RNN vs. forget retention $f_j = 0.98$ (with bias $b_f = 1.0$) in an LSTM cell across lag $\\Delta t = 40$.',
      steps: [
        'Vanilla RNN over $40$ steps: $\\|\\partial h_{40}/\\partial h_0\\| \\approx 0.75^{40} = 1.01 \\times 10^{-5}$ (gradient vanishes).',
        'LSTM cell highway over $40$ steps: $\\prod_{j=1}^{40} f_j = 0.98^{40} = 0.4457$ ($44.6\\%$ of signal retained).',
        'Survival advantage ratio: $0.98^{40} / 0.75^{40} \\approx 4.41 \\times 10^{4}$ stronger credit assignment at lag $40$.',
      ],
      result: 'LSTM retains $4$ orders of magnitude stronger gradient signal than vanilla RNN at lag $40$.',
    },
    takeaway: 'Additive cell updates governed by f_t ≈ 1 replace exponential shrinkage with controllable retention.',
  },
  {
    id: 29,
    chapterId: 5,
    title: 'Gated Recurrent Unit (GRU) Gates & Equations',
    subtitle: 'Streamlined Two-Gate Memory with Convex Interpolation',
    objective: 'Derive the GRU equations under the standard PyTorch/Cho et al. convention and test them interactively.',
    durationMinutes: 11,
    explanation: [
      'Proposed by Cho et al. (2014), the GRU merges cell state $c_t$ and hidden state $h_t$ into a single vector $h_t$ and reduces three gates to two: update gate $z_t$ and reset gate $r_t$ ($25\\%$ fewer parameters than LSTM).',
      'Under the PyTorch `nn.GRU` convex-blend convention, $h_t = (1 - z_t) \\odot h_{t-1} + z_t \\odot \\tilde{h}_t$: use the sliders below to observe $z_t=0$ retaining $h_{t-1}$ verbatim while $r_t$ gates prior memory inside $\\tilde{h}_t$.',
    ],
    keyInsight: 'GRU ties retention (1 − z_t) and writing (z_t) together, eliminating one gate and saving 25% of parameters vs LSTM.',
    diagramId: 'gru-gates-anatomy',
    diagramCaption: 'Update gate $z_t$ interpolates between prior $h_{t-1}$ and candidate $\\tilde{h}_t$ gated by reset $r_t$.',
    labId: 'gru-cell',
    takeaway: 'GRU achieves comparable accuracy to LSTM on many sequence tasks with 25% fewer parameters and faster step speed.',
  },
  {
    id: 30,
    chapterId: 5,
    title: 'RNN vs LSTM vs GRU Comparison',
    subtitle: 'Parameter Counts, Inductive Biases, and Selection Criteria',
    objective: 'Select quantitatively between Vanilla RNN, GRU, and LSTM given sequence length and compute budget.',
    durationMinutes: 8,
    explanation: [
      'A Vanilla RNN requires $1\\times$ recurrent cell matrices, a GRU requires $3\\times$ ($z, r, \\tilde{h}$), and an LSTM requires $4\\times$ ($f, i, \\tilde{c}, o$).',
      'LSTM excels when long-term storage and selective hidden exposure must be decoupled (e.g., long acoustic sequences or hierarchical syntax), while GRU is often preferred on smaller datasets or edge hardware due to lower parameter variance.',
    ],
    keyInsight: 'Choose Vanilla RNN only for very short lags; choose GRU for parameter efficiency and LSTM for maximum gating flexibility.',
    diagramId: 'rnn-lstm-gru-comparison',
    diagramCaption: 'Adjust $d_x$ and $d_h$ or select an architecture row to inspect live parameter scaling ($1\\times / 3\\times / 4\\times$), state topology, and selection criteria.',
    takeaway: 'LSTM (4×) and GRU (3×) trade modest compute overhead for dramatic gains in long-horizon gradient flow.',
  },
  {
    id: 31,
    chapterId: 5,
    title: 'Bidirectional Recurrent Neural Networks',
    subtitle: 'Fusing Past and Future Context Across Complete Sequences',
    objective: 'Formulate forward and backward recurrent passes and concatenate their hidden representations.',
    durationMinutes: 9,
    explanation: [
      'Causal RNNs only observe $x_1, \\dots, x_t$ at step $t$. In offline tasks like NER, POS tagging, or audio transcription, future tokens $x_{t+1}, \\dots, x_T$ help disambiguate the current token.',
      'A Bidirectional RNN (Schuster & Paliwal, 1997) runs a forward sweep $\\overrightarrow{h}_t$ ($1 \\to T$) and backward sweep $\\overleftarrow{h}_t$ ($T \\to 1$), concatenating $h_t = [\\overrightarrow{h}_t; \\overleftarrow{h}_t] \\in \\mathbb{R}^{2d_h}$.',
    ],
    keyInsight: 'Bidirectional RNNs double output dimension to 2·d_h and require the full sequence upfront (non-causal).',
    equations: [
      {
        label: 'Bidirectional Recurrence & State Concatenation',
        latex: '\\overrightarrow{h}_t = \\text{RNN}_{\\text{fwd}}(x_t, \\overrightarrow{h}_{t-1}), \\quad \\overleftarrow{h}_t = \\text{RNN}_{\\text{bwd}}(x_t, \\overleftarrow{h}_{t+1}), \\quad h_t = \\begin{bmatrix} \\overrightarrow{h}_t \\\\ \\overleftarrow{h}_t \\end{bmatrix} \\in \\mathbb{R}^{2d_h}',
        symbols: [
          { symbol: '\\overrightarrow{h}_t, \\overleftarrow{h}_t', dimension: '\\mathbb{R}^{d_h}', meaning: 'Left-to-right (past) and right-to-left (future) hidden states' },
        ],
      },
      {
        label: 'Sequence Output & Final Layer Tensor Shapes (L Layers)',
        latex: 'Y_{\\text{out}} \\in \\mathbb{R}^{B \\times T \\times 2d_h}, \\qquad H_n, C_n \\in \\mathbb{R}^{2L \\times B \\times d_h}',
        symbols: [
          { symbol: '2d_h', dimension: '\\text{Concat}', meaning: 'Stacked forward and backward channels per time step' },
          { symbol: '2L', dimension: '\\text{Layers}', meaning: 'Interleaved forward/backward terminal layer states in $H_n$' },
        ],
      },
    ],
    numericalExample: {
      title: 'Worked Trace: Concatenation & BiLSTM Output Shapes',
      given: 'Token $t=2$ has $\\overrightarrow{h}_2 = [0.64, -0.31]^\\top$, $\\overleftarrow{h}_2 = [0.48, 0.72]^\\top$ ($d_h=2$); $2$-layer PyTorch BiLSTM receives $B=4, T=10, d_x=16, d_h=24$.',
      steps: [
        'Concatenation at $t=2$: $h_2 = [\\overrightarrow{h}_2; \\overleftarrow{h}_2] = [0.64, -0.31, 0.48, 0.72]^\\top \\in \\mathbb{R}^{4}$.',
        'Output tensor `out`: shape $(B, T, 2d_h) = (4, 10, 2 \\times 24) = (4, 10, 48)$.',
        'Final states `h_n, c_n`: shape $(2L, B, d_h) = (2 \\times 2, 4, 24) = (4, 4, 24)$.',
      ],
      result: 'Every step $t$ exposes $2d_h$ features fusing full past ($1..t$) and future ($t..T$) evidence.',
    },
    diagramId: 'bidirectional-rnn',
    diagramCaption: 'Forward (teal) and backward (orange) sweeps concatenate cleanly at every step $t$ into $y_t\\,[2d_h]$.',
    codeExample: {
      title: 'Bidirectional LSTM Output Shapes in PyTorch',
      language: 'python',
      code: `import torch
import torch.nn as nn

bilstm = nn.LSTM(input_size=16, hidden_size=24, num_layers=2, batch_first=True, bidirectional=True)
x = torch.randn(4, 10, 16)
out, (h_n, c_n) = bilstm(x)
print("out:", tuple(out.shape))   # (B, T, 2 * d_h)
print("h_n:", tuple(h_n.shape))   # (num_layers * 2, B, d_h)`,
      expectedOutput: `out: (4, 10, 48)\nh_n: (4, 4, 24)`,
      explanation: '`out` doubles feature width to $48$ ($24$ fwd $+ 24$ bwd), while `h_n` stacks $2$ layers $\\times 2$ directions $= 4$.',
    },
    takeaway: 'Use bidirectional recurrence whenever full-sequence context is available at inference time; avoid it for causal streaming.',
  },

  // CHAPTER 6: Sequence Learning & Attention (Pages 32-37)
  {
    id: 32,
    chapterId: 6,
    title: 'Encoder-Decoder Architecture',
    subtitle: 'Decoupling Source Length $S$ from Target Length $T$',
    objective: 'Understand how an encoder summarizes a source sequence into a state that conditions a decoder.',
    durationMinutes: 8,
    explanation: [
      'When input and output sequences have different lengths and non-monotonic alignments (such as English-to-French translation), synchronized RNNs fail.',
      'Sutskever et al. (2014) and Cho et al. (2014) introduced the Encoder-Decoder framework: an encoder RNN reads source $X = (x_1, \\dots, x_S)$ into a final context state $c = s_S$, which initializes a separate decoder RNN emitting $(y_1, \\dots, y_T)$.',
    ],
    keyInsight: 'Encoder-Decoder overcomes the fixed-alignment constraint but creates a fixed-width information bottleneck at c = s_S.',
    diagramId: 'encoder-decoder-bridge',
    diagramCaption: 'The encoder compresses $S$ source tokens into one fixed vector $c$ that initializes the decoder.',
    takeaway: 'Encoder-Decoder decouples source length S from target length T via a latent bridge state.',
  },
  {
    id: 33,
    chapterId: 6,
    title: 'Seq2Seq Training: Teacher Forcing & Autoregressive Decoding',
    subtitle: 'Exposure Bias and Inference-Time Beam Search',
    objective: 'Contrast ground-truth teacher forcing during training with greedy/beam autoregressive decoding at inference.',
    durationMinutes: 8,
    explanation: [
      'During training, feeding the decoder’s own noisy prediction $\\hat{y}_{t-1}$ into step $t$ compounds errors early and destabilizes optimization. Teacher forcing instead feeds the true ground-truth token $y^*_{t-1}$ at every decoder step.',
      'At test time, ground truth is unavailable, so the decoder runs autoregressively—creating a train-test mismatch known as exposure bias, often mitigated with scheduled sampling or beam search.',
    ],
    keyInsight: 'Teacher forcing accelerates training convergence; autoregressive beam search recovers coherent multi-step decoding.',
    diagramId: 'seq2seq-teacher-forcing',
    diagramCaption: 'Training feeds ground-truth tokens $y^*_{t-1}$ for fast parallel target alignment; inference feeds predictions $\\hat{y}_{t-1}$.',
    takeaway: 'Teacher forcing stabilizes Seq2Seq training, while beam search reduces compounding errors during autoregressive inference.',
  },
  {
    id: 34,
    chapterId: 6,
    title: 'Attention Mechanism Concepts',
    subtitle: 'Breaking the Fixed-Length Bottleneck with Dynamic Retrieval',
    objective: 'Motivate soft content-based attention over all encoder states s_1, ..., s_S.',
    durationMinutes: 8,
    explanation: [
      'Compressing a 60-word paragraph into a single 512-dimensional vector $s_S$ causes translation quality to degrade sharply with sentence length.',
      'Bahdanau et al. (2015) solved this bottleneck by retaining all encoder hidden states $(s_1, \\dots, s_S)$ and letting the decoder dynamically query and blend relevant source positions at each target step $t$.',
    ],
    keyInsight: 'Attention replaces one static summary vector with a step-specific weighted average over all source states.',
    diagramId: 'attention-intuition',
    diagramCaption: 'At each decoder step, normalized weights $\\alpha_{t,i}$ selectively amplify relevant encoder states $s_i$.',
    takeaway: 'Soft attention gives the decoder direct differentiable access to every encoder hidden state.',
  },
  {
    id: 35,
    chapterId: 6,
    title: 'Attention Mathematics & Worked Example',
    subtitle: 'Alignment Scores, Softmax Weights, and Context Vectors',
    objective: 'Compute exact alignment scores e_{t,i}, softmax weights α_{t,i}, and context vector c_t.',
    durationMinutes: 10,
    explanation: [
      'At decoder step $t$, an alignment function scores compatibility between current decoder state $h_t$ and each encoder state $s_i$: either multiplicative/dot ($e_{t,i} = h_t^\\top s_i$), scaled dot, or additive Bahdanau ($e_{t,i} = v_a^\\top \\tanh(W_a h_t + U_a s_i)$).',
      'Applying softmax across $i = 1, \\dots, S$ normalizes scores into probabilities $\\alpha_{t,i}$ and forms context $c_t = \\sum_i \\alpha_{t,i} s_i$: adjust query components, sharpness $\\beta$, and scoring mode below to watch alignment flow react live.',
    ],
    keyInsight: 'Softmax guarantees ∑_i α_{t,i} = 1, turning c_t into a convex combination of source representations.',
    diagramId: 'attention-math-flow',
    diagramCaption: 'Compatibility scores normalize via softmax into weights $\\alpha_{t,i}$ that blend encoder states into $c_t$.',
    labId: 'attention-lab',
    takeaway: 'Every attention step computes scores e_{t,i}, normalizes to α_{t,i}, and aggregates s_i into context c_t.',
  },
  {
    id: 36,
    chapterId: 6,
    title: 'RNN Attention & Alignment Visualization',
    subtitle: 'Interpreting Soft Alignment Matrices and Non-Monotonic Reordering',
    objective: 'Interpret 2D soft alignment heatmaps and inspect step-by-step differentiable context blending.',
    durationMinutes: 8,
    explanation: [
      'Stacking the weight vectors $\\alpha_t \\in \\mathbb{R}^S$ across decoder steps $t = 1, \\dots, T$ produces a 2D alignment matrix showing monotonic diagonal structure or non-monotonic word-order swaps (such as adjective-noun inversions across languages).',
      'Unlike hard discrete pointers, soft attention is everywhere differentiable and trains end-to-end with cross-entropy loss.',
    ],
    keyInsight: 'Alignment matrices expose interpretable token-to-token correspondence learned purely from end-to-end supervision.',
    diagramId: 'attention-alignment-matrix',
    diagramCaption: 'Click any target row or start the flow animation to contrast non-monotonic word-order swaps with monotonic diagonal alignment.',
    takeaway: '2D soft alignment heatmaps reveal monotonic tracking and non-monotonic phrase swaps learned end-to-end.',
  },
  {
    id: 37,
    chapterId: 6,
    title: 'From RNNs to Transformers',
    subtitle: 'Parallelism, Self-Attention, and Positional Encoding',
    objective: 'Explain how removing recurrence unlocked GPU parallelism while requiring explicit positional encodings.',
    durationMinutes: 8,
    explanation: [
      'Even with attention, an RNN encoder-decoder still computes $h_1, h_2, \\dots, h_T$ sequentially: step $t$ cannot start until $h_{t-1}$ finishes, limiting GPU utilization during training.',
      'Vaswani et al. (2017) replaced recurrence with Self-Attention: path length drops from $O(T)$ to $O(1)$ and training parallelizes across $T$, at the cost of $O(T^2)$ memory and explicit Positional Encodings.',
    ],
    keyInsight: 'Transformers trade O(T) sequential depth for O(1) parallel depth and O(T²) pairwise attention.',
    equations: [
      {
        label: 'Scaled Dot-Product Self-Attention',
        latex: '\\operatorname{Attn}(Q, K, V) = \\operatorname{softmax}\\!\\left(\\frac{QK^\\top}{\\sqrt{d_k}}\\right) V, \\qquad Q, K, V \\in \\mathbb{R}^{T \\times d_k}',
        symbols: [
          { symbol: 'QK^\\top / \\sqrt{d_k}', dimension: 'T \\times T', meaning: 'All-pairs token compatibility matrix computed in $O(1)$ parallel depth' },
        ],
      },
      {
        label: 'Sinusoidal Positional Encoding & Complexity Trade-off',
        latex: 'PE_{(pos, 2i)} = \\sin\\!\\left(\\frac{pos}{10000^{2i/d}}\\right), \\qquad \\text{Path}_{\\text{RNN}} = O(T) \\;\\text{ vs }\\; \\text{Path}_{\\text{Attn}} = O(1)',
        symbols: [
          { symbol: 'PE_{(pos, 2i)}', dimension: '\\mathbb{R}^d', meaning: 'Order signal injected because self-attention is permutation-equivariant' },
        ],
      },
    ],
    diagramId: 'rnn-to-transformer',
    diagramCaption: 'Top: RNN executes $T$ sequential steps in $O(T)$ depth. Bottom: Self-Attention links every token pair in $O(1)$ depth.',
    numericalExample: {
      title: 'Worked Calculation: Parallel Path, Memory & 2-Token Attention',
      given: 'Compare $T=512$ tokens and trace $q_1=[2,0]^\\top$ with keys $k_1=[2,0]^\\top, k_2=[0,2]^\\top$ ($d_k=2$), values $v_1=3.0, v_2=1.0$.',
      steps: [
        'Sequential depth: RNN requires $512$ serial steps ($O(T)$), while Self-Attention links all positions in $1$ parallel layer ($O(1)$), storing $512^2 = 262{,}144$ scores per head.',
        'Scaled logits ($\\sqrt{d_k} = \\sqrt{2}$): $z_{11} = 4/\\sqrt{2} \\approx 2.83$, $z_{12} = 0$ $\\Rightarrow$ $\\alpha_{11} = \\frac{e^{2.83}}{e^{2.83}+1} \\approx 0.944$, $\\alpha_{12} \\approx 0.056$.',
        'Parallel context readout: $z_1 = 0.944(3.0) + 0.056(1.0) = 2.89$.',
      ],
      result: 'Self-Attention cuts dependency path from $512$ steps to $1$ while trading $O(1)$ state for $O(T^2)$ pairwise scores.',
    },
    takeaway: 'Self-attention parallelizes training at O(T²) cost, while RNNs retain O(1) per-step inference memory.',
  },
];
