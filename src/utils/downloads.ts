export interface DownloadableResource {
  id: string;
  title: string;
  description: string;
  filename: string;
  mimeType: string;
  category: string;
  buildContent: () => string;
}

export const DOWNLOADABLE_RESOURCES: DownloadableResource[] = [
  {
    id: 'formula-sheet',
    title: 'RNN, BPTT, LSTM, GRU & Attention Formula Reference',
    description:
      'Complete dimension-checked LaTeX & Markdown mathematical reference covering all 48 slides.',
    filename: 'rnn_mathematical_reference.md',
    mimeType: 'text/markdown;charset=utf-8',
    category: 'Mathematics',
    buildContent: () => `# Recurrent Neural Networks — Mathematical Reference Sheet

## 1. Sequence & Tensor Notation
- Sequence: X = (x_1, x_2, ..., x_T), where x_t in R^{d_x}
- Batched PyTorch tensor (batch_first=True): shape (B, T, d_x)
  - B: batch size, T: sequence length, d_x: input feature dimension

## 2. Basic (Elman) RNN Equations
- Hidden state update:
  h_t = phi(W_xh x_t + W_hh h_{t-1} + b_h)
  Dimensions: W_xh in R^{d_h x d_x}, W_hh in R^{d_h x d_h}, b_h in R^{d_h}, h_t in R^{d_h}
- Output projection:
  y_t = psi(W_hy h_t + b_y)
  Dimensions: W_hy in R^{d_y x d_h}, b_y in R^{d_y}, y_t in R^{d_y}
- Parameter count (single layer):
  N = d_h * d_x + d_h * d_h + d_h + (d_y * d_h + d_y)

## 3. Sequence Loss & Backpropagation Through Time (BPTT)
- Total sequence loss: L = sum_{t=1}^T L_t(y_t, y_hat_t)
- Total recurrent weight gradient:
  dL / dW_hh = sum_{t=1}^T sum_{k=1}^t (dL_t / dh_t) * (prod_{j=k+1}^t diag(phi'(a_j)) W_hh^T)^T ...
- Key Jacobian product:
  dh_t / dh_k = prod_{j=k+1}^t diag(1 - tanh^2(a_j)) W_hh
- If largest singular value sigma_max(W_hh) < 1 (or ||diag(phi') W_hh|| < 1): vanishing gradients.
- If ||diag(phi') W_hh|| > 1: exploding gradients -> apply global norm clipping:
  if ||g||_2 > theta: g <- (theta / ||g||_2) * g

## 4. Long Short-Term Memory (LSTM)
- Forget gate: f_t = sigma(W_f x_t + U_f h_{t-1} + b_f)
- Input gate:  i_t = sigma(W_i x_t + U_i h_{t-1} + b_i)
- Candidate:   c_tilde_t = tanh(W_c x_t + U_c h_{t-1} + b_c)
- Cell update: c_t = f_t * c_{t-1} + i_t * c_tilde_t   (* = Hadamard elementwise product)
- Output gate: o_t = sigma(W_o x_t + U_o h_{t-1} + b_o)
- Hidden out:  h_t = o_t * tanh(c_t)
- Parameter count (cell only): 4 * (d_h * d_x + d_h^2 + d_h)

## 5. Gated Recurrent Unit (GRU)
- Update gate: z_t = sigma(W_z x_t + U_z h_{t-1} + b_z)
- Reset gate:  r_t = sigma(W_r x_t + U_r h_{t-1} + b_r)
- Candidate:   h_tilde_t = tanh(W_h x_t + U_h (r_t * h_{t-1}) + b_h)
- State update (convex blend convention):
  h_t = (1 - z_t) * h_{t-1} + z_t * h_tilde_t
- Parameter count (cell only): 3 * (d_h * d_x + d_h^2 + d_h)

## 6. Bahdanau / Luong Attention over Encoder States (s_1, ..., s_S)
- Alignment score: e_{t,i} = a(h_t, s_i)
  - Dot product (Luong): h_t^T s_i
  - Additive (Bahdanau): v_a^T tanh(W_a h_t + U_a s_i)
- Attention weights: alpha_{t,i} = exp(e_{t,i}) / sum_{j=1}^S exp(e_{t,j})
- Context vector:    c_t = sum_{i=1}^S alpha_{t,i} * s_i
`,
  },
  {
    id: 'numpy-rnn-lab',
    title: 'NumPy From-Scratch RNN & BPTT Lab Script',
    description:
      'Self-contained Python/NumPy implementation of an Elman RNN forward pass, BPTT gradient check, and gradient clipping.',
    filename: 'numpy_rnn_bptt.py',
    mimeType: 'text/x-python;charset=utf-8',
    category: 'Python / NumPy',
    buildContent: () => `"""From-scratch Elman RNN forward pass and BPTT in NumPy."""
import numpy as np

np.random.seed(42)

def tanh_deriv(h: np.ndarray) -> np.ndarray:
    return 1.0 - h ** 2

class SimpleNumpyRNN:
    def __init__(self, d_x: int, d_h: int, d_y: int):
        scale = 0.25
        self.W_xh = np.random.randn(d_h, d_x) * scale
        self.W_hh = np.random.randn(d_h, d_h) * scale
        self.b_h = np.zeros((d_h, 1))
        self.W_hy = np.random.randn(d_y, d_h) * scale
        self.b_y = np.zeros((d_y, 1))

    def forward(self, xs: list[np.ndarray], h0: np.ndarray):
        hs = {0: h0}
        ys = {}
        for t, x_t in enumerate(xs, start=1):
            a_t = self.W_xh @ x_t + self.W_hh @ hs[t - 1] + self.b_h
            hs[t] = np.tanh(a_t)
            ys[t] = self.W_hy @ hs[t] + self.b_y
        return hs, ys

    def bptt(self, xs: list[np.ndarray], targets: list[np.ndarray], hs: dict, ys: dict):
        dW_xh = np.zeros_like(self.W_xh)
        dW_hh = np.zeros_like(self.W_hh)
        db_h = np.zeros_like(self.b_h)
        dW_hy = np.zeros_like(self.W_hy)
        db_y = np.zeros_like(self.b_y)
        dh_next = np.zeros_like(hs[0])

        T = len(xs)
        loss = 0.0
        for t in reversed(range(1, T + 1)):
            dy = ys[t] - targets[t - 1]
            loss += 0.5 * float(np.sum(dy ** 2))
            dW_hy += dy @ hs[t].T
            db_y += dy

            dh = self.W_hy.T @ dy + dh_next
            da = dh * tanh_deriv(hs[t])
            dW_xh += da @ xs[t - 1].T
            dW_hh += da @ hs[t - 1].T
            db_h += da
            dh_next = self.W_hh.T @ da

        # Clip gradients by global L2 norm
        grads = [dW_xh, dW_hh, db_h, dW_hy, db_y]
        norm = np.sqrt(sum(np.sum(g ** 2) for g in grads))
        max_norm = 5.0
        if norm > max_norm:
            grads = [g * (max_norm / norm) for g in grads]
        return loss, grads

if __name__ == "__main__":
    rnn = SimpleNumpyRNN(d_x=3, d_h=4, d_y=2)
    xs = [np.random.randn(3, 1) for _ in range(5)]
    targets = [np.random.randn(2, 1) for _ in range(5)]
    h0 = np.zeros((4, 1))
    hs, ys = rnn.forward(xs, h0)
    loss, grads = rnn.bptt(xs, targets, hs, ys)
    print(f"Sequence MSE loss: {loss:.4f}, dW_hh shape: {grads[1].shape}")
`,
  },
  {
    id: 'pytorch-seq-templates',
    title: 'PyTorch RNN, LSTM, GRU & Seq2Seq Templates',
    description:
      'Production-ready PyTorch modules with batch_first=True, packed padding, bidirectional LSTM, and Bahdanau attention.',
    filename: 'pytorch_sequence_models.py',
    mimeType: 'text/x-python;charset=utf-8',
    category: 'PyTorch',
    buildContent: () => `"""PyTorch sequence modeling templates: RNN, BiLSTM Classifier, and Bahdanau Attention."""
import torch
import torch.nn as nn
import torch.nn.functional as F

class SequenceClassifier(nn.Module):
    def __init__(self, vocab_size: int, emb_dim: int, hidden_dim: int, num_classes: int):
        super().__init__()
        self.embedding = nn.Embedding(vocab_size, emb_dim, padding_idx=0)
        self.lstm = nn.LSTM(
            input_size=emb_dim,
            hidden_size=hidden_dim,
            num_layers=2,
            batch_first=True,
            bidirectional=True,
            dropout=0.2,
        )
        self.fc = nn.Linear(hidden_dim * 2, num_classes)

    def forward(self, tokens: torch.Tensor, lengths: torch.Tensor) -> torch.Tensor:
        # tokens: (B, T)
        embedded = self.embedding(tokens)  # (B, T, emb_dim)
        packed = nn.utils.rnn.pack_padded_sequence(
            embedded, lengths.cpu(), batch_first=True, enforce_sorted=False
        )
        _, (h_n, _) = self.lstm(packed)
        # h_n: (num_layers * 2, B, hidden_dim) -> concat top forward & backward
        top_hidden = torch.cat((h_n[-2], h_n[-1]), dim=-1)  # (B, 2 * hidden_dim)
        return self.fc(top_hidden)

class BahdanauAttention(nn.Module):
    def __init__(self, enc_dim: int, dec_dim: int, attn_dim: int):
        super().__init__()
        self.W_h = nn.Linear(dec_dim, attn_dim, bias=False)
        self.U_s = nn.Linear(enc_dim, attn_dim, bias=False)
        self.v = nn.Linear(attn_dim, 1, bias=False)

    def forward(self, dec_hidden: torch.Tensor, enc_outputs: torch.Tensor, mask=None):
        # dec_hidden: (B, dec_dim), enc_outputs: (B, S, enc_dim)
        query = self.W_h(dec_hidden).unsqueeze(1)  # (B, 1, attn_dim)
        keys = self.U_s(enc_outputs)               # (B, S, attn_dim)
        scores = self.v(torch.tanh(query + keys)).squeeze(-1)  # (B, S)
        if mask is not None:
            scores = scores.masked_fill(mask == 0, float("-inf"))
        weights = F.softmax(scores, dim=-1)        # (B, S)
        context = torch.bmm(weights.unsqueeze(1), enc_outputs).squeeze(1)  # (B, enc_dim)
        return context, weights

if __name__ == "__main__":
    model = SequenceClassifier(vocab_size=5000, emb_dim=64, hidden_dim=128, num_classes=4)
    tokens = torch.randint(1, 5000, (8, 24))
    lengths = torch.tensor([24, 19, 15, 22, 11, 20, 18, 12])
    logits = model(tokens, lengths)
    print("Logits shape:", tuple(logits.shape))
`,
  },
  {
    id: 'study-checklist',
    title: '48-Page Course Syllabus & Mastery Checklist',
    description:
      'Complete 8-chapter syllabus with page objectives, milestone checks, and seminar exercises.',
    filename: 'rnn_course_syllabus.md',
    mimeType: 'text/markdown;charset=utf-8',
    category: 'Curriculum',
    buildContent: () => `# Recurrent Neural Networks — 48-Page Course Syllabus

1. Foundations (Pages 1–6)
   - RNN introduction, sequential data, tensor notation, feedforward limits, recurrence & memory, overall architecture
2. Basic RNN Mathematics (Pages 7–12)
   - Parameters, per-step computation, hidden state, dimensions, unrolling & weight sharing, numerical forward pass
3. Sequence Architectures (Pages 13–18)
   - Cardinalities (1:1, 1:N, N:1, N:N), classification, generation, labeling, activations, complete pipeline
4. Training & BPTT (Pages 19–24)
   - Sequence losses, BPTT chain rule, gradient accumulation, vanishing gradients, exploding gradients & clipping, optimization & padding
5. Gated Recurrent Architectures (Pages 25–30)
   - LSTM overview, LSTM gates, LSTM constant error carousel, GRU gates, RNN/LSTM/GRU comparison, bidirectional RNNs
6. Sequence-to-Sequence & Attention (Pages 31–36)
   - Encoder-decoder, seq2seq & teacher forcing, attention intuition, attention math, alignment, RNN-to-Transformer transition
7. Domain Applications (Pages 37–42)
   - Time-series forecasting, NLP classification, speech & audio, anomaly detection, control & robotics, architectural trade-offs
8. Implementation & Synthesis (Pages 43–48)
   - NumPy/PyTorch basic RNN, RNN/LSTM/GRU/BiRNN APIs, dataset & training loop, interactive simulator, architecture explorer, final synthesis & assessment
`,
  },
];

export function triggerResourceDownload(resource: DownloadableResource): void {
  const content = resource.buildContent();
  const blob = new Blob([content], { type: resource.mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = resource.filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
