import { SlidePage } from '../types/curriculum';

export const SLIDES_CH_3_TO_4: SlidePage[] = [
  // CHAPTER 3: Architectures (Pages 13-18)
  {
    id: 13,
    chapterId: 3,
    title: 'Sequence Mapping Cardinalities',
    subtitle: 'One-to-One, One-to-Many, Many-to-One, and Many-to-Many',
    objective: 'Classify sequence learning tasks by input-to-output temporal cardinality.',
    durationMinutes: 7,
    explanation: [
      'Recurrent architectures adapt flexibly across four structural mappings: One-to-One (static MLP baseline), One-to-Many (single context generating a sequence), Many-to-One (sequence summarized into a single label), and Many-to-Many (aligned or unaligned sequence transduction).',
      'Selecting the correct cardinality determines which time steps consume inputs $x_t$ and which steps emit supervised targets $\\hat{y}_t$.',
    ],
    keyInsight: 'The same recurrent cell powers radically different tasks simply by changing where inputs enter and outputs are read.',
    diagramId: 'cardinality-taxonomy',
    diagramCaption: 'Taxonomy of recurrent input/output topologies across four canonical temporal mappings.',
    takeaway: 'Every sequence task maps onto 1:1, 1:N, N:1, or N:N input-output alignments.',
  },
  {
    id: 14,
    chapterId: 3,
    title: 'One-to-One Static Mapping',
    subtitle: 'Fixed-Size Feedforward Baseline Without Recurrence',
    objective: 'Establish the non-recurrent one-to-one mapping baseline before introducing temporal loops.',
    durationMinutes: 6,
    explanation: [
      'In a One-to-One architecture, a single fixed-dimensional input vector $x \\in \\mathbb{R}^{d_x}$ passes once through a hidden transformation to yield one output $y \\in \\mathbb{R}^{d_y}$—the standard Multilayer Perceptron (MLP) setting with $T = 1$.',
      'Because there is no previous state $h_{t-1}$ and no recurrent transition matrix $W_{hh}$, each sample is evaluated independently with zero cross-step memory.',
    ],
    keyInsight: 'One-to-One mappings correspond to T = 1 static networks where W_hh is absent and no state carries across inputs.',
    equations: [
      {
        label: 'Static Single-Step Forward Map',
        latex: 'h = \\phi(W_{xh} x + b_h), \\quad y = \\psi(W_{hy} h + b_y)',
        symbols: [
          { symbol: 'x', dimension: '\\mathbb{R}^{d_x}', meaning: 'Single fixed-size input feature vector ($T = 1$)' },
          { symbol: 'h, y', dimension: '\\mathbb{R}^{d_h},\\, \\mathbb{R}^{d_y}', meaning: 'Hidden representation and static output with no prior state $h_{t-1}$' },
        ],
      },
      {
        label: 'Zero Recurrence & Independent Sample Objective',
        latex: 'h^{(i)} \\perp h^{(i-1)}, \\quad \\mathcal{L} = \\frac{1}{B}\\sum_{i=1}^{B} \\ell(y^{(i)}, \\hat{y}^{(i)})',
        symbols: [
          { symbol: 'B', dimension: '\\mathbb{N}', meaning: 'Independent batch samples evaluated via 2D tensors $(B, d_x)$' },
          { symbol: 'P', dimension: 'd_h(d_x + d_y + 1) + d_y', meaning: 'Total parameters (no $d_h^2$ term because $W_{hh}$ is absent)' },
        ],
      },
    ],
    diagramId: 'one-to-one-baseline',
    diagramCaption: 'Only a single input $x$ and output $y$ exist at $T = 1$ with no horizontal recurrent link.',
    codeExample: {
      title: 'One-to-One Static Feedforward Baseline in PyTorch',
      language: 'python',
      code: `import torch
import torch.nn as nn

class OneToOneMLP(nn.Module):
    def __init__(self, d_x: int, d_h: int, d_y: int):
        super().__init__()
        self.net = nn.Sequential(
            nn.Linear(d_x, d_h),
            nn.Tanh(),
            nn.Linear(d_h, d_y),
        )

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        return self.net(x)  # (B, d_x) -> (B, d_y), no time axis

model = OneToOneMLP(d_x=16, d_h=32, d_y=4)
out = model(torch.randn(5, 16))
print("Output shape:", tuple(out.shape))`,
      expectedOutput: `Output shape: (5, 4)`,
      explanation: 'A One-to-One model operates on 2D tensors `(B, d_x)` without temporal recurrence or a time dimension $T$.',
    },
    takeaway: 'One-to-One models handle fixed-size static inputs and outputs without recurrent memory across steps.',
  },
  {
    id: 15,
    chapterId: 3,
    title: 'One-to-Many Sequence Generation',
    subtitle: 'Conditioned Autoregressive Sampling & Image Captioning',
    objective: 'Explain how a single static context vector seeds autoregressive sequence generation.',
    durationMinutes: 7,
    explanation: [
      'In One-to-Many generation, a single context vector $z$ (such as a CNN image embedding or class prompt) initializes $h_0$ or feeds $x_1$.',
      'At each subsequent step $t$, the decoder emits a probability distribution $y_t$, samples or picks token $\\hat{w}_t$, and feeds $\\hat{w}_t$ back as the next input $x_{t+1}$ until an `<EOS>` token terminates generation.',
    ],
    keyInsight: 'Autoregressive feedback converts a single conditioning vector into coherent variable-length trajectories.',
    equations: [
      {
        label: 'Context Initialization & Recurrent Step',
        latex: 'h_0 = \\tanh(W_{zh} z + b_0), \\quad h_t = \\phi(W_{hh} h_{t-1} + W_{xh} x_t + b_h)',
        symbols: [
          { symbol: 'z', dimension: '\\mathbb{R}^{d_z}', meaning: 'Single static context vector seeding initial state $h_0$' },
          { symbol: 'h_t', dimension: '\\mathbb{R}^{d_h}', meaning: 'Decoder hidden state propagated across generated steps' },
        ],
      },
      {
        label: 'Token Readout & Autoregressive Feedback',
        latex: 'y_t = \\operatorname{softmax}(W_{hy} h_t + b_y), \\quad x_{t+1} = E[\\hat{w}_t]',
        symbols: [
          { symbol: 'y_t', dimension: '\\Delta^{V-1}', meaning: 'Probability distribution over vocabulary $V$ at step $t$' },
          { symbol: '\\hat{w}_t', dimension: '\\{1,\\dots,V\\}', meaning: 'Token sampled or picked from $y_t$ and fed back until `<EOS>`' },
        ],
      },
    ],
    diagramId: 'one-to-many-caption',
    diagramCaption: 'A single initial conditioning vector seeds a chain of recurrent steps emitting sequential tokens.',
    codeExample: {
      title: 'One-to-Many Autoregressive Generator in PyTorch',
      language: 'python',
      code: `import torch
import torch.nn as nn

class OneToManyRNN(nn.Module):
    def __init__(self, ctx_dim: int, d_h: int, vocab: int):
        super().__init__()
        self.init_h = nn.Linear(ctx_dim, d_h)
        self.emb = nn.Embedding(vocab, d_h)
        self.rnn = nn.RNN(d_h, d_h, batch_first=True)
        self.head = nn.Linear(d_h, vocab)

    def forward(self, z: torch.Tensor, steps: int):
        h = torch.tanh(self.init_h(z)).unsqueeze(0)          # (1, B, d_h)
        tok = torch.zeros(z.size(0), 1, dtype=torch.long)    # <BOS> token
        outs = []
        for _ in range(steps):
            out, h = self.rnn(self.emb(tok), h)
            logits = self.head(out.squeeze(1))               # (B, vocab)
            outs.append(logits)
            tok = logits.argmax(dim=-1, keepdim=True)        # Feedback x_{t+1}
        return torch.stack(outs, dim=1)                      # (B, steps, vocab)

gen = OneToManyRNN(ctx_dim=64, d_h=32, vocab=50)
print("Generated:", tuple(gen(torch.randn(4, 64), steps=6).shape))`,
      expectedOutput: `Generated: (4, 6, 50)`,
      explanation: 'One static context vector $z$ initializes $h_0$, and each emitted token feeds back into the next time step.',
    },
    takeaway: 'One-to-Many generation feeds each sampled prediction back as the input to the next step.',
  },
  {
    id: 16,
    chapterId: 3,
    title: 'Many-to-One Sequence Classification',
    subtitle: 'Sentiment Analysis, Intent Detection, and Terminal Readouts',
    objective: 'Read out final hidden state h_T (or pooled states) for sequence-level classification.',
    durationMinutes: 7,
    explanation: [
      'In Many-to-One models, the RNN consumes tokens $x_1, \\dots, x_T$ sequentially without emitting intermediate losses, then maps the terminal hidden vector $h_T$ (or mean-pooled $\\bar{h}$) through a linear classifier and softmax.',
      'For variable-length padded sequences, extracting $h_T$ at each sample’s true unpadded length prevents trailing pad tokens from overwriting useful state.',
    ],
    keyInsight: 'Many-to-One compresses an entire variable-length trajectory into a single decision vector h_T.',
    equations: [
      {
        label: 'Sequential State Accumulation & Mean Pooling',
        latex: 'h_t = \\phi(W_{hh} h_{t-1} + W_{xh} x_t + b_h), \\quad \\bar{h} = \\frac{1}{T} \\sum_{t=1}^{T} h_t',
        symbols: [
          { symbol: 'h_t', dimension: '\\mathbb{R}^{d_h}', meaning: 'Hidden state updated over tokens $t = 1, \\dots, T$ with no intermediate loss' },
          { symbol: '\\bar{h}', dimension: '\\mathbb{R}^{d_h}', meaning: 'Optional mean-pooled summary across unpadded sequence steps' },
        ],
      },
      {
        label: 'Terminal Softmax Readout',
        latex: '\\hat{p} = \\operatorname{softmax}(W_{hy} h_T + b_y), \\quad \\mathcal{L}_{\\text{CE}} = -\\sum_{c=1}^{C} y_c \\log \\hat{p}_c',
        symbols: [
          { symbol: 'h_T', dimension: '\\mathbb{R}^{d_h}', meaning: 'Hidden state extracted at each sample’s true unpadded length $T$' },
          { symbol: 'C', dimension: '\\mathbb{N}', meaning: 'Number of mutually exclusive classes ($\\hat{p} \\in \\Delta^{C-1}$)' },
        ],
      },
    ],
    diagramId: 'many-to-one-sentiment',
    diagramCaption: 'Inputs enter at $t = 1, 2, 3$ while classification readout occurs solely at the terminal state.',
    codeExample: {
      title: 'Many-to-One Sequence Classifier in PyTorch',
      language: 'python',
      code: `import torch
import torch.nn as nn

class ManyToOneRNN(nn.Module):
    def __init__(self, d_x: int, d_h: int, num_classes: int):
        super().__init__()
        self.rnn = nn.RNN(d_x, d_h, batch_first=True)
        self.head = nn.Linear(d_h, num_classes)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        # x: (B, T, d_x) -> h_last: (1, B, d_h)
        _, h_last = self.rnn(x)
        return self.head(h_last.squeeze(0))  # (B, num_classes)

model = ManyToOneRNN(d_x=16, d_h=32, num_classes=3)
logits = model(torch.randn(5, 12, 16))
print("Logits shape:", tuple(logits.shape))`,
      expectedOutput: `Logits shape: (5, 3)`,
      explanation: 'Squeezing the layer axis from `h_last` gives the final hidden state per batch item for classification.',
    },
    takeaway: 'Many-to-One models aggregate temporal evidence into h_T before applying a single classification head.',
  },
  {
    id: 17,
    chapterId: 3,
    title: 'Many-to-Many Sequence Labeling',
    subtitle: 'Aligned Token Tagging vs Delayed Transduction',
    objective: 'Contrast synchronized step-by-step labeling with unaligned encoder-decoder transduction.',
    durationMinutes: 8,
    explanation: [
      'Synchronized Many-to-Many architectures emit one prediction $y_t$ for every input $x_t$—ideal for Named Entity Recognition (NER), Part-of-Speech tagging, and frame-level activity recognition.',
      'Delayed Many-to-Many (Encoder-Decoder) decouples input length $S$ from output length $T$, essential for machine translation where word order and length differ between languages.',
    ],
    keyInsight: 'Synchronized tagging shares length T between input and output; translation requires decoupled lengths S and T.',
    equations: [
      {
        label: 'Synchronized Recurrence & Stepwise Tagging',
        latex: 'h_t = \\phi(W_{hh} h_{t-1} + W_{xh} x_t + b_h), \\quad \\hat{y}_t = \\operatorname{softmax}(W_{hy} h_t + b_y)',
        symbols: [
          { symbol: 'x_t, \\hat{y}_t', dimension: '\\mathbb{R}^{d_x},\\, \\Delta^{K-1}', meaning: 'Aligned input and predicted tag distribution at step $t = 1, \\dots, T$' },
          { symbol: 'K', dimension: '\\mathbb{N}', meaning: 'Number of discrete output classes (e.g., POS or NER tags)' },
        ],
      },
      {
        label: 'Aligned Sequence Loss & Delayed Transduction',
        latex: '\\mathcal{L}_{\\text{sync}} = -\\sum_{t=1}^{T} \\sum_{k=1}^{K} y_{t,k} \\log \\hat{y}_{t,k}, \\quad \\text{Enc}(x_{1:S}) \\to \\text{Dec}(y_{1:T})',
        symbols: [
          { symbol: '\\mathcal{L}_{\\text{sync}}', dimension: '\\mathbb{R}_{\\ge 0}', meaning: 'Cross-entropy summed across every supervised step $t = 1, \\dots, T$' },
          { symbol: 'S, T', dimension: '\\mathbb{N}', meaning: 'Decoupled source and target lengths in Encoder-Decoder translation' },
        ],
      },
    ],
    diagramId: 'many-to-many-sync',
    diagramCaption: 'Every step $t$ aligns an observed input $x_t$ with a supervised output $y_t$.',
    codeExample: {
      title: 'Synchronized Many-to-Many Sequence Tagger in PyTorch',
      language: 'python',
      code: `import torch
import torch.nn as nn

class ManyToManyTagger(nn.Module):
    def __init__(self, d_x: int, d_h: int, num_tags: int):
        super().__init__()
        self.rnn = nn.RNN(d_x, d_h, batch_first=True)
        self.head = nn.Linear(d_h, num_tags)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        # x: (B, T, d_x) -> h_seq: (B, T, d_h)
        h_seq, _ = self.rnn(x)
        return self.head(h_seq)       # (B, T, num_tags): one label per step

model = ManyToManyTagger(d_x=16, d_h=32, num_tags=5)
logits = model(torch.randn(4, 10, 16))
print("Tag logits:", tuple(logits.shape))`,
      expectedOutput: `Tag logits: (4, 10, 5)`,
      explanation: 'Applying `nn.Linear` across `h_seq` emits a tag distribution at every step $t = 1, \\dots, T$.',
    },
    takeaway: 'Choose synchronized Many-to-Many when targets align 1-to-1 with input time steps.',
  },
  {
    id: 18,
    chapterId: 3,
    title: 'Activation Functions: tanh, Sigmoid, and ReLU',
    subtitle: 'Boundedness, Saturation Derivatives, and Gradient Stability',
    objective: 'Compare tanh, sigmoid, and ReLU derivatives and their effect on recurrent state stability.',
    durationMinutes: 8,
    explanation: [
      'Standard RNNs favor $\\tanh(a) \\in (-1, 1)$ because it is zero-centered and keeps hidden state norms bounded over long unrolls, though its derivative $1 - \\tanh^2(a) \\le 1$ vanishes in saturated tails.',
      'Sigmoid $\\sigma(a) \\in (0, 1)$ has maximum derivative $0.25$ at $a=0$ (too contractive for plain state transitions, but ideal for multiplicative gates). ReLU avoids upper saturation for $a>0$ yet risks unbounded activation explosion without careful initialization (e.g., IRNN).',
    ],
    keyInsight: 'Sigmoid belongs in gates (0 to 1); tanh belongs in candidate/state updates (-1 to +1).',
    equations: [
      {
        label: 'Activation Functions',
        latex: '\\tanh(a) = \\frac{e^a - e^{-a}}{e^a + e^{-a}}, \\quad \\sigma(a) = \\frac{1}{1 + e^{-a}}, \\quad \\operatorname{ReLU}(a) = \\max(0, a)',
        symbols: [],
      },
      {
        label: 'Activation Derivatives',
        latex: "\\tanh'(a) = 1 - \\tanh^2(a), \\;\\; \\sigma'(a) = \\sigma(a)(1 - \\sigma(a)), \\;\\; \\operatorname{ReLU}'(a) = \\mathbf{1}_{a > 0}",
        symbols: [
          { symbol: '\\tanh\'(0)', dimension: '= 1.0', meaning: 'Maximum slope at origin; approaches $0$ as $|a|$ grows' },
          { symbol: '\\sigma\'(0)', dimension: '= 0.25', meaning: 'Repeated multiplication by $\\le 0.25$ shrinks gradients rapidly' },
        ],
      },
    ],
    diagramId: 'activation-curves',
    diagramCaption: 'Comparison of $\\tanh$, sigmoid $\\sigma$, and $\\text{ReLU}$ ranges and saturation behavior.',
    takeaway: 'tanh bounds state magnitudes while keeping zero-centered symmetry; sigmoid is reserved for gating.',
  },
  {
    id: 19,
    chapterId: 3,
    title: 'Complete Sequence Pipeline & Architecture Explorer',
    subtitle: 'End-to-End Shapes from Raw Inputs to Task Predictions',
    objective: 'Trace tensor dimensions across embeddings, stacked recurrent layers, and task heads interactively.',
    durationMinutes: 8,
    explanation: [
      'Production sequence pipelines chain preprocessing (tokenization or windowing), embedding/feature normalization, multi-layer recurrent blocks, dropout regularization between layers, and task-specific output heads.',
      'Use the interactive Architecture Explorer below to test how batch size, sequence length, hidden width, and layer depth govern tensor shapes and parameter counts.',
    ],
    keyInsight: 'Always inspect intermediate tensor shapes and parameter counts before committing to a hyperparameter budget.',
    diagramId: 'complete-sequence-pipeline',
    diagramCaption: 'End-to-end pipeline connecting batched input tensors through recurrent memory to loss computation.',
    labId: 'architecture-explorer',
    takeaway: 'Every production sequence pipeline is verified by tracking shapes (B, T, d_x) → (B, T, D·d_h) → (B, d_y).',
  },

  // CHAPTER 4: Training & BPTT (Pages 20-25) — Mathematical Core Priority
  {
    id: 20,
    chapterId: 4,
    title: 'Sequence Loss Functions',
    subtitle: 'Step-Wise MSE, Token Cross-Entropy, and Sequence Aggregation',
    objective: 'Formulate total sequence loss L as the sum or masked mean of per-step losses L_t.',
    durationMinutes: 9,
    explanation: [
      'For sequence prediction or labeling, a local loss $L_t(y_t, \\hat{y}_t)$ measures discrepancy at step $t$: Mean Squared Error $\\frac{1}{2}\\|y_t - \\hat{y}_t\\|_2^2$ for continuous regression, or Cross-Entropy $-\\sum_c \\hat{y}_{t,c} \\log p_{t,c}$ for discrete tokens/classes.',
      'The total sequence loss sums (or averages over valid non-padded tokens) across all supervised time steps $t = 1, \\dots, T$.',
    ],
    keyInsight: 'Summing step losses L = ∑ L_t distributes error signals back into every time step of the unrolled graph.',
    equations: [
      {
        label: 'Total Masked Sequence Loss & Mean Normalization',
        latex: 'L = \\sum_{t=1}^{T} m_t \\, L_t(y_t, \\hat{y}_t), \\qquad \\bar{L} = \\frac{1}{\\sum_{t=1}^{T} m_t} \\sum_{t=1}^{T} m_t \\, L_t(y_t, \\hat{y}_t)',
        symbols: [
          { symbol: 'L, \\bar{L}', dimension: '\\mathbb{R}_{\\ge 0}', meaning: 'Total summed loss vs. mean loss normalized by valid non-pad length' },
          { symbol: 'm_t', dimension: '\\{0, 1\\}', meaning: 'Mask indicator ($m_t = 1$ for valid tokens, $m_t = 0$ for `PAD`)' },
        ],
      },
      {
        label: 'Step-Wise Cross-Entropy & Regression MSE Losses',
        latex: 'L_t^{\\text{CE}} = -\\sum_{c=1}^{C} \\hat{y}_{t,c} \\log p_{t,c}, \\qquad L_t^{\\text{MSE}} = \\frac{1}{2}\\|y_t - \\hat{y}_t\\|_2^2',
        symbols: [
          { symbol: 'p_t', dimension: '\\Delta^{C-1}', meaning: 'Softmax class probabilities $p_{t,c} = \\operatorname{softmax}(y_t)_c$' },
          { symbol: 'y_t, \\hat{y}_t', dimension: '\\mathbb{R}^{d_y}', meaning: 'Model prediction (logits or scalar/vector) and target at step $t$' },
        ],
      },
    ],
    numericalExample: {
      title: 'Worked Example: Masked Sequence Cross-Entropy & MSE ($T = 3$)',
      given: 'Mask $m = [1, 1, 0]$ (step $3$ is `PAD`); valid target probabilities are $p_{1,c^*} = 0.80, p_{2,c^*} = 0.50$, and 1D regression outputs $y = [0.70, 1.40]$ vs. targets $\\hat{y} = [1.00, 1.00]$.',
      steps: [
        'Step Cross-Entropy: $L_1^{\\text{CE}} = -\\ln(0.80) \\approx 0.223$, $L_2^{\\text{CE}} = -\\ln(0.50) \\approx 0.693$, and masked $m_3 L_3^{\\text{CE}} = 0$.',
        'Aggregate CE Loss: total $L^{\\text{CE}} = 0.223 + 0.693 + 0 = 0.916$; masked mean $\\bar{L}^{\\text{CE}} = 0.916 / 2 = 0.458$.',
        'Step Regression MSE: $L_1^{\\text{MSE}} = \\frac{1}{2}(0.70 - 1.00)^2 = 0.045$, $L_2^{\\text{MSE}} = \\frac{1}{2}(1.40 - 1.00)^2 = 0.080$.',
        'Aggregate MSE Loss: total $L^{\\text{MSE}} = 0.045 + 0.080 = 0.125$; masked mean $\\bar{L}^{\\text{MSE}} = 0.125 / 2 = 0.0625$.',
      ],
      result: 'Mask $m_3 = 0$ zeroes padding loss and gradient, giving valid means $\\bar{L}^{\\text{CE}} = 0.458$ and $\\bar{L}^{\\text{MSE}} = 0.0625$.',
    },
    diagramId: 'sequence-loss-aggregation',
    diagramCaption: 'Per-step losses $L_t$ compare outputs $y_t$ against targets $\\hat{y}_t$, sum into $L$, and inject backward gradient signals down into the unrolled graph.',
    takeaway: 'Sequence training minimizes total loss summed over supervised steps, masking out padding positions.',
  },
  {
    id: 21,
    chapterId: 4,
    title: 'Backpropagation Through Time (BPTT) & Chain Rule',
    subtitle: 'Deriving Temporal Gradients on the Unrolled Graph',
    objective: 'Derive the exact chain-rule decomposition of ∂L/∂W_hh through unrolled states.',
    durationMinutes: 11,
    explanation: [
      'Because $W_{hh}$ is reused at every step $k = 1, \\dots, t$, perturbing $W_{hh}$ changes $h_k$ directly AND indirectly alters every subsequent hidden state $h_{k+1}, \\dots, h_t$.',
      'Applying the multivariable chain rule to a loss term $L_t$ gives a sum over all causal ancestors $k \\le t$, linked by a product of step-to-step Jacobians $\\frac{\\partial h_j}{\\partial h_{j-1}}$.',
    ],
    keyInsight: 'BPTT is standard backpropagation on the unrolled graph with gradients from all time steps summed into shared weights.',
    equations: [
      {
        label: 'BPTT Chain Rule for Total Sequence Loss',
        latex: '\\frac{\\partial L}{\\partial W_{hh}} = \\sum_{t=1}^{T} \\frac{\\partial L_t}{\\partial W_{hh}} = \\sum_{t=1}^{T} \\sum_{k=1}^{t} \\frac{\\partial L_t}{\\partial h_t} \\left(\\prod_{j=k+1}^{t} \\frac{\\partial h_j}{\\partial h_{j-1}}\\right) \\frac{\\partial^+ h_k}{\\partial W_{hh}}',
        symbols: [
          { symbol: '\\frac{\\partial L_t}{\\partial h_t}', dimension: '1 \\times d_h', meaning: 'Immediate output error backpropagated into state $h_t$' },
          { symbol: '\\frac{\\partial^+ h_k}{\\partial W_{hh}}', dimension: '\\text{tensor}', meaning: 'Immediate (non-recursive) derivative at step $k$ holding $h_{k-1}$ fixed' },
        ],
      },
      {
        label: 'Step-to-Step Temporal Jacobian ($h_j = \\tanh(a_j)$)',
        latex: '\\frac{\\partial h_j}{\\partial h_{j-1}} = \\operatorname{diag}\\!\\big(\\phi\'(a_j)\\big)\\, W_{hh} = \\operatorname{diag}\\!\\big(1 - h_j^2\\big)\\, W_{hh}',
        symbols: [
          { symbol: '\\phi\'(a_j)', dimension: '\\mathbb{R}^{d_h}', meaning: 'Element-wise local derivative $1 - h_j^2 \\in (0, 1]$ for $\\tanh$' },
          { symbol: 'W_{hh}', dimension: 'd_h \\times d_h', meaning: 'Shared recurrent matrix multiplied across every lag $(t - k)$' },
        ],
      },
    ],
    numericalExample: {
      title: 'Worked Example: 2-Step Scalar BPTT Gradient ($d_h = 1$)',
      given: 'Scalar $\\tanh$ RNN with $W_{hh} = 0.5$, cached states $h_0 = 0.5, h_1 = 0.4, h_2 = 0.6$, and terminal error $\\frac{\\partial L_2}{\\partial h_2} = 1.0$.',
      steps: [
        'Local $\\tanh$ slopes: $1 - h_2^2 = 1 - 0.36 = 0.64$ and $1 - h_1^2 = 1 - 0.16 = 0.84$.',
        'Direct term ($k=2$): $\\frac{\\partial^+ h_2}{\\partial W_{hh}} = (1 - h_2^2) h_1 = 0.64 \\times 0.4 = 0.256 \\implies 1.0 \\times 0.256 = 0.256$.',
        'Temporal Jacobian ($j=2$): $\\frac{\\partial h_2}{\\partial h_1} = (1 - h_2^2) W_{hh} = 0.64 \\times 0.5 = 0.32$.',
        'Ancestor term ($k=1$): $\\frac{\\partial^+ h_1}{\\partial W_{hh}} = 0.84 \\times h_0 = 0.42 \\implies 1.0 \\times 0.32 \\times 0.42 = 0.1344$.',
      ],
      result: 'Total BPTT gradient $\\frac{\\partial L_2}{\\partial W_{hh}} = 0.256 + 0.1344 = 0.3904$.',
    },
    diagramId: 'bptt-chain-rule',
    diagramCaption: 'Backward error $\\delta_t$ flows leftward from $L_t$ through repeated Jacobian products $\\partial h_j / \\partial h_{j-1}$ into every ancestor step $k \\le t$.',
    takeaway: 'Every step k ≤ t contributes to ∂L_t/∂W_hh via a chain of (t − k) temporal Jacobian multiplications.',
  },
  {
    id: 22,
    chapterId: 4,
    title: 'Parameter & Hidden-State Gradient Accumulation',
    subtitle: 'Efficient Reverse-Mode Recursion in $O(T)$ Time',
    objective: 'Implement exact reverse-mode BPTT recursion without recomputing nested sums.',
    durationMinutes: 11,
    explanation: [
      'Evaluating the double sum $\\sum_t \\sum_{k\\le t}$ naively would cost $O(T^2)$. Instead, reverse-mode autodiff sweeps backward once from $t = T$ down to $t = 1$, maintaining a running hidden gradient $\\delta_h^{(t)} = \\frac{\\partial L}{\\partial h_t}$.',
      'At each step $t$, $\\delta_h^{(t)}$ combines the direct gradient from $L_t$ plus the gradient arriving from step $t+1$: $\\delta_h^{(t)} = W_{hy}^\\top \\frac{\\partial L_t}{\\partial y_t} + W_{hh}^\\top \\delta_a^{(t+1)}$, where $\\delta_a^{(t)} = \\delta_h^{(t)} \\odot \\phi\'(a_t)$.',
    ],
    keyInsight: 'A single backward sweep accumulates exact gradients for W_xh, W_hh, and b_h in O(T) steps.',
    equations: [
      {
        label: 'Reverse-Mode State & Pre-Activation Error ($t = T \\to 1$)',
        latex: '\\delta_h^{(t)} = W_{hy}^\\top \\frac{\\partial L_t}{\\partial y_t} + W_{hh}^\\top \\delta_a^{(t+1)}, \\qquad \\delta_a^{(t)} = \\delta_h^{(t)} \\odot (1 - h_t^2)',
        symbols: [
          { symbol: '\\delta_h^{(t)},\\, \\delta_a^{(t)}', dimension: '\\mathbb{R}^{d_h}', meaning: 'Running state gradient and pre-activation $\\tanh$ error at step $t$' },
          { symbol: '\\delta_a^{(T+1)}', dimension: '= \\mathbf{0}', meaning: 'Zero boundary gradient past the final time step $T$' },
        ],
      },
      {
        label: 'Accumulated Shared Parameter Gradients ($O(T)$ Sweep)',
        latex: '\\nabla_{W_{hh}} L = \\sum_{t=1}^{T} \\delta_a^{(t)} h_{t-1}^\\top, \\quad \\nabla_{W_{xh}} L = \\sum_{t=1}^{T} \\delta_a^{(t)} x_t^\\top, \\quad \\nabla_{b_h} L = \\sum_{t=1}^{T} \\delta_a^{(t)}',
        symbols: [
          { symbol: '\\nabla_{W_{hh}} L,\\, \\nabla_{W_{xh}} L', dimension: 'd_h\\times d_h,\\; d_h\\times d_x', meaning: 'Exact weight gradients summed over all $T$ backward steps' },
          { symbol: 'x_t,\\, h_{t-1}', dimension: '\\mathbb{R}^{d_x},\\; \\mathbb{R}^{d_h}', meaning: 'Cached forward tensors reused for outer-product accumulation' },
        ],
      },
    ],
    numericalExample: {
      title: 'Worked Example: 2-Step Reverse-Mode Sweep ($t = 2 \\to 1$)',
      given: 'Scalar RNN ($W_{hh} = 0.5, W_{hy} = 1.0$) with cached $x = [1.0, 0.5]$, $h = [0.2, 0.4, 0.5]$, and output errors $\\frac{\\partial L_1}{\\partial y_1} = 0.5$, $\\frac{\\partial L_2}{\\partial y_2} = 1.0$ ($\\delta_a^{(3)} = 0$).',
      steps: [
        'At $t=2$: $\\delta_h^{(2)} = 1.0(1.0) + 0 = 1.0$; $\\delta_a^{(2)} = 1.0(1 - 0.5^2) = 0.75$.',
        'Buffer at $t=2$: $\\Delta W_{hh} = 0.75(0.4) = 0.300$, $\\Delta W_{xh} = 0.75(0.5) = 0.375$.',
        'At $t=1$: $\\delta_h^{(1)} = 1.0(0.5) + 0.5(0.75) = 0.875$; $\\delta_a^{(1)} = 0.875(1 - 0.4^2) = 0.735$.',
        'Buffer at $t=1$: $\\Delta W_{hh} = 0.735(0.2) = 0.147$, $\\Delta W_{xh} = 0.735(1.0) = 0.735$.',
      ],
      result: 'Summed gradients: $\\nabla_{W_{hh}} L = 0.447$, $\\nabla_{W_{xh}} L = 1.110$, and $\\nabla_{b_h} L = 0.75 + 0.735 = 1.485$.',
    },
    diagramId: 'bptt-gradient-accumulation',
    diagramCaption: 'Backward recursion merges local loss gradient with future gradient $\\delta_a^{(t+1)}$ and updates shared parameter buffers in one $O(T)$ sweep.',
    codeExample: {
      title: 'Exact BPTT Backward Sweep in NumPy',
      language: 'python',
      code: `import numpy as np

# Given cached forward dicts xs, hs, dys for t=1..T and weights W_hy, W_hh
dW_hh = np.zeros_like(W_hh)
dW_xh = np.zeros_like(W_xh)
dh_next = np.zeros_like(hs[0])

for t in reversed(range(1, T + 1)):
    dh = W_hy.T @ dys[t] + dh_next          # (d_h, 1)
    da = dh * (1.0 - hs[t] ** 2)            # tanh'(a_t) = 1 - h_t^2
    dW_xh += da @ xs[t].T                   # Accumulate input weights
    dW_hh += da @ hs[t - 1].T               # Accumulate recurrent weights
    dh_next = W_hh.T @ da                   # Propagate backward to t-1`,
      expectedOutput: `Accumulates exact dW_xh, dW_hh over T steps in one O(T) backward pass`,
      explanation: 'Caching forward activations $h_t$ enables exact reverse-mode accumulation via one $O(T)$ backward loop.',
    },
    takeaway: 'Reverse-mode BPTT avoids redundant work by propagating a single running state gradient dh_next backward.',
  },
  {
    id: 23,
    chapterId: 4,
    title: 'The Vanishing Gradient Problem',
    subtitle: 'Exponential Spectral Decay Across Long Temporal Horizons',
    objective: 'Prove mathematically why vanilla RNNs fail to learn dependencies across large time lags.',
    durationMinutes: 10,
    explanation: [
      'Inspect the temporal Jacobian product $\\prod_{j=k+1}^t \\text{diag}(\\phi\'(a_j)) W_{hh}$. Because $|\\tanh\'(a)| \\le 1$ (and typically $\\ll 1$ away from zero), if the largest singular value $\\sigma_{\\max}(W_{hh}) < 1$, the matrix product norm shrinks exponentially as $(t - k)$ grows.',
      'Even at modest decay factor $0.75$ per step, a lag of $30$ steps attenuates the gradient signal by $0.75^{30} \\approx 1.78 \\times 10^{-4}$—drowning distant credit assignment beneath short-term noise. Explore this behavior interactively below.',
    ],
    keyInsight: 'When ||diag(φ′) W_hh|| < 1, gradients vanish exponentially, blinding vanilla RNNs to long-range causes.',
    equations: [
      {
        label: 'Exponential Upper Bound on Temporal Jacobians',
        latex: '\\left\\|\\frac{\\partial h_t}{\\partial h_k}\\right\\|_2 \\le \\prod_{j=k+1}^{t} \\|\\text{diag}(\\phi\'(a_j))\\|_2 \\, \\|W_{hh}\\|_2 \\le \\left(\\gamma_{\\phi} \\sigma_{\\max}(W_{hh})\\right)^{t-k}',
        symbols: [
          { symbol: '\\gamma_{\\phi}', dimension: '\\le 1', meaning: 'Supremum of $|\\phi\'(a)|$ ($1.0$ for $\\tanh$, $0.25$ for $\\sigma$)' },
          { symbol: '\\sigma_{\\max}(W_{hh})', dimension: '\\mathbb{R}_{\\ge 0}', meaning: 'Spectral norm (largest singular value) of $W_{hh}$' },
        ],
      },
    ],
    diagramId: 'vanishing-gradient-decay',
    diagramCaption: 'Repeated multiplication by eigenvalues $< 1$ drives early-step gradients exponentially toward zero.',
    labId: 'bptt-explorer',
    takeaway: 'Vanishing gradients occur because repeated Jacobian products shrink exponentially when spectral radius < 1.',
  },
  {
    id: 24,
    chapterId: 4,
    title: 'Exploding Gradients & Gradient Norm Clipping',
    subtitle: 'Preventing Numerical Divergence Without Biasing Direction',
    objective: 'Diagnose exploding gradients (σ_max > 1) and apply global L2 gradient norm clipping.',
    durationMinutes: 10,
    explanation: [
      'Conversely, if $\\sigma_{\\max}(\\text{diag}(\\phi\')W_{hh}) > 1$, the product $\\prod_{j=k+1}^t \\frac{\\partial h_j}{\\partial h_{j-1}}$ grows exponentially, creating steep "cliffs" in the loss landscape that catapult SGD/Adam weights to `NaN`.',
      'Pascanu et al. (2013) introduced global gradient norm clipping: whenever the concatenated parameter gradient vector $g$ has $L_2$ norm $\\|g\\|_2 > \\theta$, rescale the entire vector uniformly by $\\theta / \\|g\\|_2$.',
    ],
    keyInsight: 'Global norm clipping caps step size at θ while preserving the exact relative direction across all parameters.',
    equations: [
      {
        label: 'Global $L_2$ Gradient Norm & Clipping Factor',
        latex: '\\|g\\|_2 = \\sqrt{\\sum_{p} \\|\\nabla_p L\\|_F^2}, \\qquad s = \\min\\!\\left(1,\\; \\frac{\\theta}{\\|g\\|_2}\\right)',
        symbols: [
          { symbol: '\\|g\\|_2', dimension: '\\mathbb{R}_{\\ge 0}', meaning: 'Global $L_2$ norm computed across all model parameter tensors' },
          { symbol: '\\theta', dimension: '\\mathbb{R}_{>0}', meaning: 'Maximum allowed gradient norm radius (typically $1.0$ to $5.0$)' },
        ],
      },
      {
        label: 'Direction-Preserving Uniform Gradient Rescaling',
        latex: '\\nabla_p L_{\\text{clip}} = s \\cdot \\nabla_p L \\;\\; (\\forall p), \\qquad \\frac{\\|\\nabla_q L_{\\text{clip}}\\|}{\\|\\nabla_r L_{\\text{clip}}\\|} = \\frac{\\|\\nabla_q L\\|}{\\|\\nabla_r L\\|}',
        symbols: [
          { symbol: 's', dimension: '(0, 1]', meaning: 'Uniform scalar applied identically to every parameter tensor $p$' },
          { symbol: '\\nabla_p L_{\\text{clip}}', dimension: '\\text{param}', meaning: 'Clipped gradient preserving exact relative parameter update direction' },
        ],
      },
    ],
    numericalExample: {
      title: 'Worked Example: Global Norm Clipping & Step Size ($\\theta = 5.0$)',
      given: 'Backprop yields $\\nabla W_{xh} = [3.6, 4.8]$ (norm $6.0$) and $\\nabla W_{hh} = [8.0]$ (norm $8.0$); threshold $\\theta = 5.0$, learning rate $\\eta = 0.1$.',
      steps: [
        'Global Norm: $\\|g\\|_2 = \\sqrt{6.0^2 + 8.0^2} = \\sqrt{36 + 64} = 10.0 > \\theta$.',
        'Scale Factor: $s = \\min(1,\\, 5.0 / 10.0) = 0.50$ applied uniformly to all tensors.',
        'Clipped Gradients: $\\nabla W_{xh}^{\\text{clip}} = [1.8, 2.4]$ (norm $3.0$); $\\nabla W_{hh}^{\\text{clip}} = [4.0]$.',
        'Verify Bound: $\\|g_{\\text{clip}}\\|_2 = \\sqrt{3.0^2 + 4.0^2} = 5.0 = \\theta$; $3:4$ ratio preserved.',
      ],
      result: 'Safe update $-\\eta\\, g_{\\text{clip}}$ halves step magnitude ($-0.1[1.8, 2.4], -0.1[4.0]$) without biasing direction.',
    },
    diagramId: 'exploding-gradient-clipping',
    diagramCaption: 'Norm clipping projects oversized gradients onto the sphere of radius $\\theta$ without altering direction.',
    codeExample: {
      title: 'Gradient Clipping in PyTorch Training Loop',
      language: 'python',
      code: `loss.backward()
# Always clip AFTER loss.backward() and BEFORE optimizer.step()
grad_norm = torch.nn.utils.clip_grad_norm_(model.parameters(), max_norm=5.0)
optimizer.step()
print(f"Pre-clip global norm: {grad_norm:.3f}")`,
      expectedOutput: `Pre-clip global norm: 10.000`,
      explanation: '`clip_grad_norm_` mutates parameter `.grad` tensors in place and returns the pre-clip global $L_2$ norm.',
    },
    takeaway: 'Gradient clipping stabilizes exploding cliffs in RNNs, whereas vanishing gradients require architectural gating.',
  },
  {
    id: 25,
    chapterId: 4,
    title: 'Optimization, Truncated BPTT, Batching & Masking',
    subtitle: 'Practical Engineering for Variable-Length Sequence Training',
    objective: 'Apply Adam, truncated BPTT, padding masks, and pack_padded_sequence safely.',
    durationMinutes: 9,
    explanation: [
      'For very long streams ($T = 10{,}000+$), full BPTT exhausts GPU memory storing $T$ activation graphs. Truncated BPTT (TBPTT) processes chunks of length $K$, detaching $h_t$ (`h.detach()`) between chunks so forward memory persists while backward graphs stay bounded at depth $K$.',
      'When batching variable-length sequences, shorter sequences are padded with a sentinel token (`PAD=0`). Loss masks (`ignore_index=0`) and `pack_padded_sequence` ensure padding never corrupts states or gradients.',
    ],
    keyInsight: 'Truncated BPTT bounds memory at O(K), while sequence masking prevents padding from distorting loss and hidden states.',
    diagramId: 'truncated-bptt-padding',
    diagramCaption: 'Forward hidden state $h_t$ carries across chunk boundaries via `h.detach()` while backward gradients stop at detach barriers and padding masks zero out `PAD` tokens.',
    takeaway: 'Combine Adam, gradient norm clipping, TBPTT detaching, and length masking for stable sequence convergence.',
  },
];
