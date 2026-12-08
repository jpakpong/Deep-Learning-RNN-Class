import { SlidePage } from '../types/curriculum';

export const SLIDES_CH_7_TO_8: SlidePage[] = [
  // CHAPTER 7: Domain Applications (Pages 38-43)
  {
    id: 38,
    chapterId: 7,
    title: 'Time-Series Forecasting',
    subtitle: 'Sliding Windows, Multi-Horizon Rollouts, and Stationarity',
    objective: 'Construct supervised sliding windows (B, W, d_x) → (B, H, d_y) and evaluate multi-step forecasts.',
    durationMinutes: 9,
    explanation: [
      'In energy grid load, weather, and financial telemetry, models map a historical lookback window $(x_{t-W+1}, \\dots, x_t)$ to future targets $(x_{t+1}, \\dots, x_{t+H})$ via either direct multi-output linear heads or recursive autoregressive prediction.',
      'Crucial preprocessing includes causal train/validation chronological splits (never random shuffles that leak future trends) and fitting scalers strictly on training folds—adjust lookback $W$, horizon $H$, noise $\\sigma$, and encoder family below to inspect the pipeline live.',
    ],
    keyInsight: 'Chronological splitting and causal normalization prevent silent look-ahead leakage in forecasting benchmarks.',
    diagramId: 'timeseries-forecasting-window',
    diagramCaption: 'A rolling historical window feeds the recurrent encoder before projecting $H$ future horizon steps.',
    labId: 'forecasting-lab',
    takeaway: 'Always split time series chronologically and benchmark gated RNNs against simple seasonal baselines.',
  },
  {
    id: 39,
    chapterId: 7,
    title: 'NLP & Sentiment / Text Classification',
    subtitle: 'Token Embeddings, Subword Sequences, and Pooling Strategies',
    objective: 'Combine nn.Embedding with BiLSTM pooling for variable-length document classification.',
    durationMinutes: 7,
    explanation: [
      'Discrete words or subword tokens map to dense vectors $e_t = E[w_t] \\in \\mathbb{R}^{d_{\\text{emb}}}$ via an embedding matrix $E \\in \\mathbb{R}^{|V| \\times d_{\\text{emb}}}$.',
      'Passing embeddings into a 1- or 2-layer Bidirectional LSTM and pooling over non-padding states (combining last valid state, max-pool, and masked mean-pool) yields strong lightweight baselines for sentiment, topic routing, and clinical note triage.',
    ],
    keyInsight: 'Concatenating masked mean-pooling with final bidirectional states preserves both global tone and local keyphrases.',
    diagramId: 'nlp-classification-pipeline',
    diagramCaption: 'Trace TextBiLSTM forward execution step-by-step from masked token IDs and embeddings through BiLSTM pooling to sentiment logits.',
    codeExample: {
      title: 'PyTorch Sentiment Classifier with Masked Mean Pooling',
      language: 'python',
      code: `import torch
import torch.nn as nn

class TextBiLSTM(nn.Module):
    def __init__(self, vocab: int, emb: int, hid: int, classes: int):
        super().__init__()
        self.emb = nn.Embedding(vocab, emb, padding_idx=0)
        self.lstm = nn.LSTM(emb, hid, batch_first=True, bidirectional=True)
        self.fc = nn.Linear(hid * 2, classes)

    def forward(self, ids: torch.Tensor) -> torch.Tensor:
        mask = (ids != 0).unsqueeze(-1).float()       # (B, T, 1)
        out, _ = self.lstm(self.emb(ids))             # (B, T, 2*hid)
        pooled = (out * mask).sum(dim=1) / mask.sum(dim=1).clamp(min=1.0)
        return self.fc(pooled)

net = TextBiLSTM(vocab=2000, emb=64, hid=64, classes=2)
print(tuple(net(torch.randint(0, 2000, (6, 25))).shape))`,
      expectedOutput: `(6, 2)`,
      explanation: 'Multiplying by the binary non-pad mask ensures padded positions contribute zero to the pooled representation.',
    },
    takeaway: 'Masking pad tokens during pooling prevents sequence length differences from biasing classifier logits.',
  },
  {
    id: 40,
    chapterId: 7,
    title: 'Speech & Audio Sequence Processing',
    subtitle: 'Acoustic Frames, Mel-Spectrograms, and Alignment Losses',
    objective: 'Connect frame-level acoustic representations to streaming and bidirectional speech RNNs.',
    durationMinutes: 7,
    explanation: [
      'Raw audio sampled at 16 kHz is segmented into overlapping 25 ms windows with 10 ms hops and transformed into log-Mel spectrograms $X \\in \\mathbb{R}^{B \\times T \\times 80}$, producing 100 acoustic feature vectors per second.',
      'Deep stacked BiLSTMs or unidirectional streaming LSTMs (paired with Connectionist Temporal Classification, CTC, or RNN-Transducer losses) align hundreds of acoustic frames to far shorter character or subword transcripts without frame-level hand alignments.',
    ],
    keyInsight: 'Streaming unidirectional RNN-Transducers process audio frame-by-frame in O(1) memory for low-latency ASR.',
    diagramId: 'speech-spectrogram-rnn',
    diagramCaption: 'Slide the 25 ms window across the 16 kHz waveform and log-Mel spectrogram or animate framewise CTC vs. streaming RNN-T decoding.',
    takeaway: 'Recurrent acoustic encoders remain foundational in low-latency on-device speech and wake-word systems.',
  },
  {
    id: 41,
    chapterId: 7,
    title: 'Temporal Anomaly Detection',
    subtitle: 'Prediction Residuals, Sequence Autoencoders, and Thresholding',
    objective: 'Detect structural and point anomalies from recurrent prediction or reconstruction errors.',
    durationMinutes: 7,
    explanation: [
      'In industrial telemetry, labeled failure events are rare. An RNN or LSTM trained solely on nominal operating sequences learns normal temporal dynamics, producing low residual error $e_t = \\|x_t - \\hat{x}_t\\|_2$ on healthy data.',
      'Alternatively, an LSTM Sequence Autoencoder compresses a window into $h_T$ and reconstructs it; spikes in Mahalanobis distance or smoothed reconstruction error flag emerging sensor faults before catastrophic failure.',
    ],
    keyInsight: 'Unsupervised recurrent models detect novel temporal anomalies by flagging deviations from learned state dynamics.',
    equations: [
      {
        label: 'Anomaly Score & Gaussian Mahalanobis Calibration',
        latex: 'e_t = x_t - \\hat{x}_t, \\qquad s_t = (e_t - \\mu_e)^\\top \\Sigma_e^{-1} (e_t - \\mu_e) > \\tau',
        symbols: [
          { symbol: 'e_t', dimension: '\\mathbb{R}^{d_x}', meaning: 'Prediction or reconstruction residual vector at step $t$' },
          { symbol: '\\mu_e, \\Sigma_e', dimension: '\\text{val fold}', meaning: 'Empirical residual mean and covariance on nominal validation data' },
          { symbol: '\\tau', dimension: '\\mathbb{R}_{>0}', meaning: 'Alarm threshold tuned for target precision/recall' },
        ],
      },
    ],
    diagramId: 'anomaly-reconstruction-error',
    diagramCaption: 'Click any step or start the animation to trace observed telemetry against learned nominal predictions and trigger Mahalanobis fault alerts above τ.',
    numericalExample: {
      title: 'Worked Calculation: Residual & Mahalanobis Score at Peak t = 9',
      given: 'Observed $x_9 = [3.65, 1.50]^\\top$, nominal $\\hat{x}_9 = [1.82, 0.90]^\\top$, mean $\\mu_e = [0, 0]^\\top$, covariance $\\Sigma_e = \\operatorname{diag}(0.25, 0.36)$, threshold $\\tau = 6.5$.',
      steps: [
        'Residual vector: $e_9 = x_9 - \\hat{x}_9 = [3.65 - 1.82,\\; 1.50 - 0.90]^\\top = [1.83,\\; 0.60]^\\top$.',
        'Inverse covariance weights: $\\Sigma_e^{-1} = \\operatorname{diag}(1/0.25,\\; 1/0.36) = \\operatorname{diag}(4.0,\\; 2.78)$.',
        'Mahalanobis score: $s_9 = 4.0(1.83)^2 + \\frac{1}{0.36}(0.60)^2 = 13.40 + 1.00 = 14.40 > \\tau$.',
      ],
      result: 'Since $s_9 = 14.4 > 6.5$, the deviation exceeds $\\tau$ and raises an anomaly alert.',
    },
    takeaway: 'Calibrating multivariate residual covariance on a clean validation set turns RNN predictors into sensitive detectors.',
  },
  {
    id: 42,
    chapterId: 7,
    title: 'System Identification, Sensor Fusion & Robotics Control',
    subtitle: 'Nonlinear State-Space Models and Closed-Loop Execution',
    objective: 'Relate RNN hidden transitions to nonlinear state-space observers in robotics and control.',
    durationMinutes: 7,
    explanation: [
      'Classical control models physical plants via state-space equations $s_t = f(s_{t-1}, u_t)$ and observations $y_t = g(s_t)$. An RNN driven by control actions $u_t$ and sensor measurements $x_t$ acts as a learned nonlinear observer when analytical physics equations are incomplete.',
      'In embedded robotics, GRUs and LSTMs run deterministically in $O(d_h^2)$ per control tick—offering fixed microsecond latency independent of mission duration.',
    ],
    keyInsight: 'An RNN is a learned discrete-time nonlinear state-space model with constant per-step inference cost.',
    diagramId: 'control-system-identification',
    diagramCaption: 'Compare RNN sensor fusion against raw feedback across closed-loop tracking and actuator command plots, or animate the control loop.',
    takeaway: 'Constant O(1) memory per step makes gated RNNs well-suited for real-time embedded estimation and control.',
  },
  {
    id: 43,
    chapterId: 7,
    title: 'Limitations & Comparison with CNNs and Transformers',
    subtitle: 'Selecting the Right Sequence Inductive Bias',
    objective: 'Compare RNNs, Temporal CNNs, and Transformers across training parallelism, inference memory, and horizon.',
    durationMinutes: 8,
    explanation: [
      'RNNs suffer two core bottlenecks: sequential $O(T)$ training dependencies that prevent parallelizing across time steps, and finite fixed-dimension hidden memory $h_t$ that must compress long histories.',
      'Temporal CNNs parallelize across $T$ with bounded receptive fields, while Transformers achieve $O(1)$ path length across all tokens at $O(T^2)$ attention cost. Modern State-Space Models (e.g., S4, Mamba) bridge both worlds—parallelizable via scans during training, $O(1)$ recurrent state at inference.',
    ],
    keyInsight: 'No architecture dominates universally: match sequential latency, context length, and data scale to the model family.',
    diagramId: 'architecture-tradeoffs-radar',
    diagramCaption: 'Click any model family or sequence length T = 128..8,192—or animate across architectures—to compare compute scaling and inductive trade-offs.',
    takeaway: 'RNNs excel in streaming O(1)-state inference; Transformers excel in parallel long-context offline modeling.',
  },

  // CHAPTER 8: Implementation, Labs & Synthesis (Pages 44-49)
  {
    id: 44,
    chapterId: 8,
    title: 'NumPy vs PyTorch Basic RNN Implementation',
    subtitle: 'Translating Equations Line-for-Line into Executable Code',
    objective: 'Verify an analytical PyTorch nn.RNN forward pass against explicit NumPy matrix operations.',
    durationMinutes: 9,
    explanation: [
      'Writing an explicit loop in NumPy and matching it numerically against `torch.nn.RNN` builds absolute confidence in weight naming (`weight_ih_l0`, `weight_hh_l0`, `bias_ih_l0`, `bias_hh_l0`) and tensor layouts.',
      'Note that PyTorch allocates two bias vectors (`bias_ih` and `bias_hh`) by default; their sum equals the single mathematical bias $b_h$.',
    ],
    keyInsight: 'Matching custom NumPy outputs to PyTorch within 1e-6 confirms complete mastery of dimensions and conventions.',
    diagramId: 'numpy-pytorch-tensor-flow',
    diagramCaption: 'Side-by-side comparison equating explicit NumPy matrix loops with PyTorch nn.RNN.',
    codeExample: {
      title: 'Left: NumPy Basic RNN (Explicit Step Loop)',
      language: 'python',
      code: `import numpy as np

np.random.seed(0)
B, T, d_x, d_h = 2, 5, 3, 4
x = np.random.randn(B, T, d_x)        # Input (2, 5, 3)

W_ih = np.random.randn(d_h, d_x) * .5 # Input weights (4, 3)
W_hh = np.random.randn(d_h, d_h) * .5 # Recurrent weights (4, 4)
b_h  = np.zeros(d_h)                  # Combined bias (4,)

h = np.zeros((B, d_h))                # Initial state h_0
states = []
for t in range(T):                    # Explicit time loop
    h = np.tanh(x[:, t] @ W_ih.T + h @ W_hh.T + b_h)
    states.append(h)

out_np = np.stack(states, axis=1)     # Sequence (2, 5, 4)
print("Shapes:", out_np.shape, h.shape, "| Params:", 32)`,
      expectedOutput: `Shapes: (2, 5, 4) (2, 4) | Params: 32`,
      explanation: 'Explicit loop computes $h_t = \\tanh(x_t W_{ih}^\\top + h_{t-1} W_{hh}^\\top + b_h)$ and stacks $(B, T, d_h)$ states.',
    },
    secondaryCodeExample: {
      title: 'Right: PyTorch Basic RNN (torch.nn.RNN)',
      language: 'python',
      code: `import torch
import torch.nn as nn

torch.manual_seed(0)
B, T, d_x, d_h = 2, 5, 3, 4
x = torch.randn(B, T, d_x)            # Input (2, 5, 3)

rnn = nn.RNN(d_x, d_h, batch_first=True)
h_0 = torch.zeros(1, B, d_h)          # (num_layers, B, d_h)
out_pt, h_n = rnn(x, h_0)             # C++/CUDA fused loop

# Internal weights align 1-to-1 with NumPy above:
W_ih, W_hh = rnn.weight_ih_l0, rnn.weight_hh_l0
b_h = rnn.bias_ih_l0 + rnn.bias_hh_l0
h_chk = torch.tanh(x[:, -1] @ W_ih.T + out_pt[:, -2] @ W_hh.T + b_h)
diff = (h_chk - h_n.squeeze(0)).abs().max().item()

print("Shapes:", tuple(out_pt.shape), tuple(h_n.shape), f"| diff: {diff:.6f}")`,
      expectedOutput: `Shapes: (2, 5, 4) (1, 2, 4) | diff: 0.000000`,
      explanation: 'PyTorch runs fused kernels over $(d_h, d)$ matrices; `bias_ih_l0 + bias_hh_l0` matches NumPy $b_h$ within $10^{-6}$.',
    },
    takeaway: 'Every PyTorch recurrent layer is an optimized C++/CUDA execution of the exact affine-plus-activation equations.',
  },
  {
    id: 45,
    chapterId: 8,
    title: 'PyTorch RNN, LSTM, GRU & Bidirectional APIs',
    subtitle: 'Unified Signatures, Stacked Layers, and State Tuples',
    objective: 'Switch cleanly among nn.RNN, nn.LSTM, and nn.GRU while handling hidden state tuples accurately.',
    durationMinutes: 8,
    explanation: [
      'PyTorch standardizes recurrent signatures: `nn.RNN` and `nn.GRU` return `(output, h_n)`, whereas `nn.LSTM` returns `(output, (h_n, c_n))` because it maintains both hidden and cell states.',
      'When `num_layers > 1`, `dropout=p` applies dropout to intermediate layer outputs (not the final layer output and not along recurrent time edges).',
    ],
    keyInsight: 'Remember that nn.LSTM returns a 2-tuple (h_n, c_n) while nn.RNN and nn.GRU return a single h_n tensor.',
    diagramId: 'pytorch-rnn-variants',
    diagramCaption: 'Side-by-side comparison of single-state (RNN/GRU) vs. tuple-state bidirectional LSTM APIs.',
    codeExample: {
      title: 'Left: Single-State APIs (nn.RNN & nn.GRU)',
      language: 'python',
      code: `import torch
import torch.nn as nn

B, T, d_x, d_h, L = 8, 15, 12, 32, 2
x = torch.randn(B, T, d_x)            # Input (8, 15, 12)

# Unidirectional RNN & GRU share (out, h_n) signature
rnn = nn.RNN(d_x, d_h, L, batch_first=True, dropout=0.1)
gru = nn.GRU(d_x, d_h, L, batch_first=True, dropout=0.1)

out_r, h_r = rnn(x)                   # Single h_n tensor
out_g, h_g = gru(x)                   # Final layer: h_g[-1]

match = torch.allclose(h_g[-1], out_g[:, -1, :])
print("RNN:", tuple(out_r.shape), tuple(h_r.shape))
print("GRU:", tuple(out_g.shape), tuple(h_g.shape), "| match:", match)`,
      expectedOutput: `RNN: (8, 15, 32) (2, 8, 32)\nGRU: (8, 15, 32) (2, 8, 32) | match: True`,
      explanation: '`nn.RNN` and `nn.GRU` return `(out, h_n)` with $(L, B, d_h)$ states; `dropout` applies only between stacked layers.',
    },
    secondaryCodeExample: {
      title: 'Right: Tuple-State & Bidirectional (nn.LSTM)',
      language: 'python',
      code: `import torch
import torch.nn as nn

B, T, d_x, d_h, L = 8, 15, 12, 32, 2
x = torch.randn(B, T, d_x)            # Input (8, 15, 12)

# LSTM returns (h_n, c_n); bidirectional=True doubles dims
bilstm = nn.LSTM(
    d_x, d_h, num_layers=L, batch_first=True, bidirectional=True
)
out_l, (h_l, c_l) = bilstm(x)         # out: (8, 15, 64)

# Concat last layer forward [-2] and backward [-1] states
h_bi = torch.cat([h_l[-2], h_l[-1]], dim=-1)  # (8, 64)

print("BiLSTM out:", tuple(out_l.shape), "cat:", tuple(h_bi.shape))
print("States (h, c):", tuple(h_l.shape), tuple(c_l.shape))`,
      expectedOutput: `BiLSTM out: (8, 15, 64) cat: (8, 64)\nStates (h, c): (4, 8, 32) (4, 8, 32)`,
      explanation: 'Unpack 2-tuple `(h_n, c_n)` for LSTM; `bidirectional=True` produces $2d_h$ output features and $(2L, B, d_h)$ states.',
    },
    takeaway: 'Always unpack (h_n, c_n) for LSTM and verify the (D·L, B, d_h) hidden state shape.',
  },
  {
    id: 46,
    chapterId: 8,
    title: 'Dataset, Batching, Training, Validation & Evaluation Loop',
    subtitle: 'Variable-Length Collation, Packed Sequences, and Early Stopping',
    objective: 'Assemble a clean, leak-free PyTorch training and validation pipeline with padded collation.',
    durationMinutes: 9,
    explanation: [
      'Real sequence datasets vary in length. A custom `collate_fn` pads each mini-batch to its longest sequence using `pad_sequence(..., batch_first=True)` and records true lengths.',
      'During training, execute: zero gradients → forward pass (with `pack_padded_sequence` if desired) → masked loss → `backward()` → `clip_grad_norm_` → `optimizer.step()`. Evaluate validation loss under `torch.no_grad()` and `model.eval()`.',
    ],
    keyInsight: 'Switching model.train() / model.eval() and clipping gradients every step guarantees reproducible convergence.',
    diagramId: 'training-validation-pipeline',
    diagramCaption: 'Side-by-side comparison of Dataset/DataLoader dynamic batch collation vs. clipped training and eval steps.',
    codeExample: {
      title: 'Left: Variable-Length Dataset & Padded Collation',
      language: 'python',
      code: `import torch
from torch.utils.data import Dataset, DataLoader
from torch.nn.utils.rnn import pad_sequence

class SeqDataset(Dataset):
    def __init__(self, seqs, labels):
        self.seqs, self.labels = seqs, labels
    def __len__(self): return len(self.seqs)
    def __getitem__(self, i): return self.seqs[i], self.labels[i]

def collate_batch(batch):
    seqs, ys = zip(*batch)
    lens = torch.tensor([len(s) for s in seqs])
    x_pad = pad_sequence(seqs, batch_first=True, padding_value=0)
    return x_pad, lens, torch.tensor(ys)

samples = [torch.tensor([1, 4, 2]), torch.tensor([3, 7])]
ds = SeqDataset(samples, [1, 0])
x_pad, lens, y = next(iter(DataLoader(ds, 2, collate_fn=collate_batch)))
print("Padded:", tuple(x_pad.shape), "| Lens:", lens.tolist())`,
      expectedOutput: `Padded: (2, 3) | Lens: [3, 2]`,
      explanation: '`pad_sequence` pads dynamically to each mini-batch max length ($T_{\\max}=3$) while returning original sequence lengths.',
    },
    secondaryCodeExample: {
      title: 'Right: Training Step (Clipped) & Validation Eval',
      language: 'python',
      code: `import torch
import torch.nn as nn

net = nn.Sequential(nn.Embedding(10, 8), nn.Linear(8, 2))
opt = torch.optim.AdamW(net.parameters(), lr=1e-2)
loss_fn = nn.CrossEntropyLoss()

def train_step(x, target):
    net.train()                         # Enable dropout & grads
    opt.zero_grad()
    loss_fn(net(x).mean(1), target).backward()
    nn.utils.clip_grad_norm_(net.parameters(), max_norm=5.0)
    opt.step()
    return net.training

@torch.no_grad()
def eval_step(x, target):
    net.eval()                          # Freeze dropout & no grads
    return net.training, loss_fn(net(x).mean(1), target).requires_grad

x_pad, y = torch.tensor([[1, 4, 2], [3, 7, 0]]), torch.tensor([1, 0])
print("Train:", train_step(x_pad, y), "| Eval:", eval_step(x_pad, y))`,
      expectedOutput: `Train: True | Eval: (False, False)`,
      explanation: 'Always pair `clip_grad_norm_` during training with `net.eval()` + `@torch.no_grad()` on validation splits.',
    },
    takeaway: 'Dynamic batch padding, gradient clipping, and eval-mode validation form the backbone of sequence engineering.',
  },
  {
    id: 47,
    chapterId: 8,
    title: 'RNN Dynamical Regimes: Oscillation, Saturation & Decay',
    subtitle: 'Interactive Testing of Weight Signs, Bounds, and Activation Stability',
    objective: 'Diagnose saturation, linear growth, and oscillation interactively by varying weights and activations.',
    durationMinutes: 10,
    explanation: [
      'Before deploying deep sequence models, cultivate intuition on a single recurrent unit. Observe how changing $W_{hh}$ from $0.4$ to $-0.9$ induces alternating oscillatory memory, while $W_{hh}=1.3$ with ReLU explodes exponentially.',
      'Use the interactive simulator below to test edge-case weight configurations across 2 to 6 steps and inspect every intermediate number.',
    ],
    keyInsight: 'Negative recurrent weights create alternating temporal parity filters; positive weights integrate smoothed history.',
    diagramId: 'simulator-architecture',
    diagramCaption: 'Signal trace connecting user-adjusted parameters directly to per-step states $h_t$ and readouts $y_t$.',
    labId: 'rnn-unrolling',
    takeaway: 'Testing extreme W_hh signs and activation choices reveals oscillatory, saturating, and explosive regimes immediately.',
  },
  {
    id: 48,
    chapterId: 8,
    title: 'Interactive Architecture & Tensor Explorer',
    subtitle: 'Capacity Planning, Memory Footprint, and Model Selection',
    objective: 'Budget trainable parameters, tensor shapes, and FP32 memory across all five recurrent families.',
    durationMinutes: 9,
    explanation: [
      'Scaling hidden width $d_h$ from $128$ to $512$ increases parameter count by $16\\times$ because recurrent matrices scale as $O(d_h^2)$. Depth $L$ and bidirectionality multiply that budget linearly.',
      'Adjust batch size $B$, sequence length $T$, input width $d_x$, hidden width $d_h$, layer depth $L$, and architecture family below to see exact PyTorch shapes and memory budgets update live across the pipeline.',
    ],
    keyInsight: 'Recurrent parameters grow quadratically with hidden size d_h and linearly with gate count (1×, 3×, 4×).',
    diagramId: 'parameter-scaling-chart',
    diagramCaption: 'Comparative parameter scaling as architecture complexity increases from Vanilla RNN to Bidirectional LSTM.',
    labId: 'architecture-explorer',
    takeaway: 'Right-sizing d_h and choosing GRU vs LSTM prevents overfitting and controls GPU memory usage.',
  },
  {
    id: 49,
    chapterId: 8,
    title: 'Summary',
    subtitle: 'Recurrent Formulations, BPTT Stability, Gating & Attention',
    objective: 'Consolidate the brief narrative arc and main mathematical equations of Recurrent Neural Networks.',
    durationMinutes: 10,
    explanation: [
      'Recurrent Neural Networks process ordered sequences by carrying a Markov state $h_t$ through time with shared weights $(W_{xh}, W_{hh}, W_{hy})$, while Backpropagation Through Time (BPTT) exposes repeated Jacobian products that require norm clipping or gated highways to remain trainable over long horizons.',
      'LSTM and GRU cells replace purely multiplicative $\\tanh$ updates with additive or interpolated memory equations that preserve gradient flow, while bidirectional encoders and soft attention let sequence models combine past and future context and query source states directly.',
    ],
    keyInsight: 'Every RNN design balances state-transition structure against memory horizon, gradient flow, and O(1) inference cost.',
    equations: [
      {
        label: '1 · Vanilla Elman RNN Update & Output Readout',
        latex: 'h_t = \\phi(W_{xh} x_t + W_{hh} h_{t-1} + b_h), \\qquad \\hat{y}_t = \\psi(W_{hy} h_t + b_y)',
        symbols: [],
      },
      {
        label: '2 · Sequence Loss & BPTT Temporal Jacobian',
        latex: '\\mathcal{L} = \\sum_{t=1}^{T} \\ell_t(\\hat{y}_t, y_t), \\qquad \\frac{\\partial h_t}{\\partial h_k} = \\prod_{j=k+1}^{t} \\operatorname{diag}(\\phi\'(a_j))\\,W_{hh}',
        symbols: [],
      },
      {
        label: '3 · Global Gradient Norm Clipping',
        latex: 'g \\leftarrow g \\cdot \\min\\!\\left(1,\\; \\frac{\\tau}{\\|g\\|_2}\\right), \\qquad \\|g\\|_2 \\le \\tau',
        symbols: [],
      },
      {
        label: '4 · LSTM Gates & Additive Cell-State Highway',
        latex: '\\begin{aligned} f_t &= \\sigma(W_f[h_{t-1};x_t]+b_f), & i_t &= \\sigma(W_i[h_{t-1};x_t]+b_i) \\\\ o_t &= \\sigma(W_o[h_{t-1};x_t]+b_o), & \\tilde{c}_t &= \\tanh(W_c[h_{t-1};x_t]+b_c) \\\\ c_t &= f_t\\odot c_{t-1} + i_t\\odot \\tilde{c}_t, & h_t &= o_t\\odot \\tanh(c_t) \\end{aligned}',
        symbols: [],
      },
      {
        label: '5 · GRU Gates & Convex State Interpolation',
        latex: '\\begin{aligned} z_t &= \\sigma(W_z[h_{t-1};x_t]+b_z), & r_t &= \\sigma(W_r[h_{t-1};x_t]+b_r) \\\\ \\tilde{h}_t &= \\tanh(W_h[r_t\\odot h_{t-1};x_t]+b_h), & h_t &= (1-z_t)\\odot h_{t-1} + z_t\\odot \\tilde{h}_t \\end{aligned}',
        symbols: [],
      },
      {
        label: '6 · Bidirectional State & Soft Attention Context',
        latex: 'h_t^{\\text{bi}} = [\\overrightarrow{h}_t;\\overleftarrow{h}_t], \\qquad \\alpha_{t,i} = \\frac{e^{e_{t,i}}}{\\sum_k e^{e_{t,k}}}, \\qquad c_t = \\sum_{i=1}^{S}\\alpha_{t,i}s_i',
        symbols: [],
      },
    ],
    diagramId: 'course-synthesis-roadmap',
    diagramCaption: 'Summary of the brief conceptual arc and core RNN equations across the course.',
    takeaway: 'These six foundational RNN equations unify sequence modeling from Elman cells to gated memory and attention.',
  },
];
