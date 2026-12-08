import { Play, Square } from 'lucide-react';
import { motion } from 'motion/react';
import React, { useEffect, useState } from 'react';
import { DiagramId } from '../../types/curriculum';
import { SharedDefs, SvgMath } from './FoundationsDiagrams';

type CompareArchId = 'all' | 'rnn' | 'gru' | 'lstm';

const RnnGruLstmComparisonDiagram: React.FC = () => {
  const [dx, setDx] = useState(32);
  const [dh, setDh] = useState(64);
  const [selected, setSelected] = useState<CompareArchId>('all');

  const basePerGate = dh * dx + dh * dh + 2 * dh;

  const rows: Array<{
    id: Exclude<CompareArchId, 'all'>;
    name: string;
    mult: number;
    params: number;
    wih: number;
    whh: number;
    biases: number;
    subLatex: string;
    flowLatex: string;
    eqLatex: string;
    horizonPct: number;
    horizonLabel: string;
    speedPct: number;
    speedLabel: string;
    useCase: string;
    color: string;
    bg: string;
    border: string;
  }> = [
    {
      id: 'rnn',
      name: 'Vanilla RNN',
      mult: 1,
      params: basePerGate,
      wih: dh * dx,
      whh: dh * dh,
      biases: 2 * dh,
      subLatex: '0\\text{ gates} \\cdot h_t\\text{ only}',
      flowLatex: 'x_t, h_{t-1} \\to \\tanh \\to h_t',
      eqLatex: 'h_t = \\tanh(W_{ih}x_t + W_{hh}h_{t-1} + b)',
      horizonPct: 18,
      horizonLabel: '~10 steps',
      speedPct: 100,
      speedLabel: '1.0× compute',
      useCase: 'Fast baseline for very short local lags without persistent context.',
      color: '#64748B',
      bg: '#F8FAFC',
      border: '#94A3B8',
    },
    {
      id: 'gru',
      name: 'GRU',
      mult: 3,
      params: 3 * basePerGate,
      wih: 3 * dh * dx,
      whh: 3 * dh * dh,
      biases: 6 * dh,
      subLatex: '2\\text{ gates }(z, r) \\cdot h_t\\text{ only}',
      flowLatex: 'r_t\\text{ reset} \\to (1-z_t)h_{t-1}+z_t\\tilde{h}_t',
      eqLatex: 'h_t = (1-z_t)\\odot h_{t-1} + z_t\\odot\\tilde{h}_t',
      horizonPct: 84,
      horizonLabel: '100+ steps',
      speedPct: 68,
      speedLabel: '3× (−25% vs LSTM)',
      useCase: 'Edge hardware & smaller datasets needing strong memory with fewer weights.',
      color: '#0891B2',
      bg: '#ECFEFF',
      border: '#0891B2',
    },
    {
      id: 'lstm',
      name: 'LSTM',
      mult: 4,
      params: 4 * basePerGate,
      wih: 4 * dh * dx,
      whh: 4 * dh * dh,
      biases: 8 * dh,
      subLatex: '3\\text{ gates} + c_t \\cdot (c_t, h_t)',
      flowLatex: 'f_t, i_t\\text{ highway } c_t \\xrightarrow{o_t} h_t',
      eqLatex: 'c_t = f_t\\odot c_{t-1} + i_t\\odot\\tilde{c}_t',
      horizonPct: 100,
      horizonLabel: '150+ steps',
      speedPct: 50,
      speedLabel: '4× (full gating)',
      useCase: 'Decouples long-term storage c_t from readout h_t for deep syntax/audio.',
      color: '#EA580C',
      bg: '#FFF7ED',
      border: '#EA580C',
    },
  ];

  const focusedRow = selected === 'all' ? null : rows.find((r) => r.id === selected) ?? null;

  return (
    <svg
      viewBox="0 0 960 338"
      className="w-full h-auto"
      role="img"
      aria-label="Interactive RNN vs GRU vs LSTM Parameter Scaling and Architecture Selection Diagram"
    >
      <SharedDefs />

      {/* Top Interactive Dimensions & Architecture Filter Strip */}
      <foreignObject x="14" y="6" width="932" height="46">
        <div className="flex h-full w-full items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-3 py-1">
          <div className="flex items-center gap-4 text-[12px] text-slate-700">
            <label className="flex items-center gap-2 font-medium whitespace-nowrap">
              <span>
                Input{' '}
                <strong className="font-mono text-blue-700">
                  d<sub>x</sub> = {dx}
                </strong>
              </span>
              <input
                type="range"
                min={8}
                max={128}
                step={8}
                value={dx}
                onChange={(e) => setDx(Number(e.target.value))}
                className="w-24 accent-blue-600 cursor-pointer"
              />
            </label>
            <label className="flex items-center gap-2 font-medium whitespace-nowrap">
              <span>
                Hidden{' '}
                <strong className="font-mono text-orange-700">
                  d<sub>h</sub> = {dh}
                </strong>
              </span>
              <input
                type="range"
                min={16}
                max={256}
                step={16}
                value={dh}
                onChange={(e) => setDh(Number(e.target.value))}
                className="w-24 accent-orange-600 cursor-pointer"
              />
            </label>
          </div>

          <div className="flex items-center gap-1 rounded-md bg-slate-100 p-0.5 text-[11.5px]">
            {[
              { id: 'all' as const, label: 'Compare All' },
              { id: 'rnn' as const, label: 'Vanilla RNN (1×)' },
              { id: 'gru' as const, label: 'GRU (3×)' },
              { id: 'lstm' as const, label: 'LSTM (4×)' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSelected(tab.id)}
                className={`rounded px-2.5 py-1 font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  selected === tab.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </foreignObject>

      {/* Left Column: 3 Interactive Scaling & Flow Comparison Rows */}
      {rows.map((row, idx) => {
        const ry = 60 + idx * 90;
        const isActive = selected === 'all' || selected === row.id;
        const isFocused = selected === row.id;
        const barW = (row.mult / 4) * 296;

        return (
          <g
            key={row.id}
            onClick={() => setSelected(isFocused ? 'all' : row.id)}
            style={{ cursor: 'pointer' }}
            opacity={isActive ? 1 : 0.42}
          >
            <rect
              x="16"
              y={ry}
              width="562"
              height="80"
              rx="10"
              fill={isFocused ? row.bg : '#FFFFFF'}
              stroke={isFocused ? row.border : '#CBD5E1'}
              strokeWidth={isFocused ? '2.2' : '1.4'}
            />

            {/* Model Title, Gate Topology, Mini Flow */}
            <text x="32" y={ry + 25} fontSize="15" fontWeight="700" fill="#0F172A">
              {row.name}
            </text>
            <SvgMath cx={32} cy={ry + 44} width={212} height={20} latex={row.subLatex} color="#475569" fontSize={11.5} align="left" />
            <SvgMath cx={32} cy={ry + 65} width={216} height={18} latex={row.flowLatex} color={row.color} fontSize={10.5} align="left" />

            {/* Divider */}
            <line x1="252" y1={ry + 12} x2="252" y2={ry + 68} stroke="#E2E8F0" strokeWidth="1.2" />

            {/* Parameter Bar & Live Scalar Count */}
            <text x="266" y={ry + 23} fontSize="13.5" fontWeight="700" fill="#0F172A" fontFamily="IBM Plex Mono">
              {row.params.toLocaleString()} params
            </text>
            <rect x="518" y={ry + 9} width="44" height="19" rx="5" fill={row.color} opacity="0.16" />
            <text x="540" y={ry + 22.5} textAnchor="middle" fontSize="11.5" fontWeight="700" fill={row.color}>
              {row.mult}×
            </text>

            <rect x="266" y={ry + 33} width="296" height="15" rx="5" fill="#F1F5F9" />
            <rect x="266" y={ry + 33} width={barW} height="15" rx="5" fill={row.color} opacity="0.9" />

            <SvgMath
              cx={266}
              cy={ry + 64}
              width={296}
              height={18}
              latex={`${row.mult} \\times (${dh}\\!\\cdot\\!${dx} + ${dh}^2 + ${2 * dh})`}
              color="#64748B"
              fontSize={11}
              align="left"
            />
          </g>
        );
      })}

      {/* Right Column: Live Selection Inspector / Trade-off Matrix */}
      <rect
        x="592"
        y="60"
        width="352"
        height="260"
        rx="12"
        fill="#FFFFFF"
        stroke={focusedRow ? focusedRow.border : '#CBD5E1'}
        strokeWidth={focusedRow ? '2' : '1.6'}
      />

      {focusedRow ? (
        <g>
          <rect x="592" y="60" width="352" height="38" rx="12" fill={focusedRow.bg} />
          <rect x="592" y="86" width="352" height="12" fill={focusedRow.bg} />
          <text x="610" y="84" fontSize="13.5" fontWeight="700" fill="#0F172A">
            {focusedRow.name} Tensor Breakdown ({focusedRow.mult}×)
          </text>
          <text x="926" y="84" textAnchor="end" fontSize="11.5" fontWeight="700" fill={focusedRow.color} fontFamily="IBM Plex Mono">
            {((focusedRow.params * 4) / 1024).toFixed(1)} KB FP32
          </text>

          {/* Parameter Tensor Decomposition */}
          {[
            { latex: `\\text{Input } W_{ih}\\;(${focusedRow.mult}\\,d_h d_x)`, val: focusedRow.wih, pct: (focusedRow.wih / focusedRow.params) * 100 },
            { latex: `\\text{Recurrent } W_{hh}\\;(${focusedRow.mult}\\,d_h^2)`, val: focusedRow.whh, pct: (focusedRow.whh / focusedRow.params) * 100 },
            { latex: `\\text{Biases } b\\;(${2 * focusedRow.mult}\\,d_h)`, val: focusedRow.biases, pct: (focusedRow.biases / focusedRow.params) * 100 },
          ].map((item, idx) => {
            const iy = 110 + idx * 42;
            return (
              <g key={item.latex}>
                <SvgMath cx={610} cy={iy + 8} width={196} height={18} latex={item.latex} color="#334155" fontSize={11} align="left" />
                <text x="926" y={iy + 12} textAnchor="end" fontSize="11.5" fontWeight="700" fill="#0F172A" fontFamily="IBM Plex Mono">
                  {item.val.toLocaleString()} ({item.pct.toFixed(0)}%)
                </text>
                <rect x="610" y={iy + 18} width="316" height="9" rx="4.5" fill="#F1F5F9" />
                <rect x="610" y={iy + 18} width={Math.max(8, (item.pct / 100) * 316)} height="9" rx="4.5" fill={focusedRow.color} />
              </g>
            );
          })}

          {/* Update Equation + Best Practice Box */}
          <rect x="608" y="240" width="320" height="32" rx="6" fill={focusedRow.bg} stroke={focusedRow.border} strokeWidth="1" />
          <SvgMath cx={768} cy={256} width={310} height={22} latex={focusedRow.eqLatex} color="#0F172A" fontSize={12} />

          <foreignObject x="608" y="276" width="320" height="40">
            <div className="text-[11px] leading-[1.35] text-slate-600">
              <strong className="text-slate-800">Selection criterion:</strong> {focusedRow.useCase}
            </div>
          </foreignObject>
        </g>
      ) : (
        <g>
          <rect x="592" y="60" width="352" height="36" rx="12" fill="#F8FAFC" />
          <rect x="592" y="84" width="352" height="12" fill="#F8FAFC" />
          <text x="610" y="83" fontSize="13" fontWeight="700" fill="#0F172A">
            Trade-Off &amp; Selection Matrix
          </text>
          <text x="926" y="83" textAnchor="end" fontSize="11" fontWeight="600" fill="#64748B">
            Click a row to inspect
          </text>

          {/* Horizon & Compute Tradeoff Bars */}
          <text x="610" y="114" fontSize="11" fontWeight="700" fill="#334155">
            Effective Gradient / Memory Horizon
          </text>
          {rows.map((r, i) => {
            const y = 122 + i * 20;
            return (
              <g key={`hor-${r.id}`}>
                <text x="610" y={y + 11} fontSize="10.5" fontWeight="600" fill={r.color}>
                  {r.id.toUpperCase()}
                </text>
                <rect x="652" y={y + 3} width="194" height="9" rx="4" fill="#F1F5F9" />
                <rect x="652" y={y + 3} width={(r.horizonPct / 100) * 194} height="9" rx="4" fill={r.color} />
                <text x="854" y={y + 11} fontSize="10" fontWeight="600" fill="#475569">
                  {r.horizonLabel}
                </text>
              </g>
            );
          })}

          <text x="610" y="196" fontSize="11" fontWeight="700" fill="#334155">
            Compute Speed &amp; Parameter Efficiency
          </text>
          {rows.map((r, i) => {
            const y = 204 + i * 20;
            return (
              <g key={`spd-${r.id}`}>
                <text x="610" y={y + 11} fontSize="10.5" fontWeight="600" fill={r.color}>
                  {r.id.toUpperCase()}
                </text>
                <rect x="652" y={y + 3} width="174" height="9" rx="4" fill="#F1F5F9" />
                <rect x="652" y={y + 3} width={(r.speedPct / 100) * 174} height="9" rx="4" fill={r.color} />
                <text x="832" y={y + 11} fontSize="10" fontWeight="600" fill="#475569">
                  {r.speedLabel}
                </text>
              </g>
            );
          })}

          {/* Bottom Rule Summary */}
          <rect x="608" y="272" width="320" height="38" rx="6" fill="#F8FAFC" stroke="#CBD5E1" />
          <SvgMath
            cx={768}
            cy={291}
            width={310}
            height={26}
            latex={`\\text{GRU saves } 25\\% \\text{ vs LSTM } (${(rows[2].params - rows[1].params).toLocaleString()} \\text{ fewer weights})`}
            color="#0E7490"
            fontSize={11.5}
          />
        </g>
      )}
    </svg>
  );
};

const ENCODER_DECODER_PHASES = [
  'Ready — press Start Flow Animation to trace encoding (S = 3), bottleneck compression (c = s₃), and decoding (T = 4)',
  '1. Encode x₁ → s₁: read the first source token and initialize the encoder state',
  '2. Encode x₂ → s₂: advance recurrently across the source sequence via s₂ = f_enc(s₁, x₂)',
  '3. Encode x₃ → s₃: absorb the final source token into terminal encoder state s₃',
  '4. Context Bottleneck (c = s₃): compress all source information into one fixed-width bridge vector c',
  '5. Decode Step 1 (⟨BOS⟩, c → h₁ → y₁): initialize decoder from c and emit the first target token',
  '6. Decode Step 2 (ŷ₁, h₁ → h₂ → y₂): feed previous prediction autoregressively to emit y₂',
  '7. Decode Step 3 (ŷ₂, h₂ → h₃ → y₃): continue decoding independently past source length S = 3',
  '8. Decode Step 4 (ŷ₃, h₃ → h₄ → y₄): generate final target token y₄ (decoupled length T = 4)',
];

const EncoderDecoderFlowDiagram: React.FC = () => {
  const [tick, setTick] = useState(0);
  const isPlaying = tick > 0;

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setTick((prev) => (prev >= 8 ? 1 : prev + 1));
    }, 1050);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  const togglePlay = () => {
    setTick((prev) => (prev > 0 ? 0 : 1));
  };

  const encoderZoneActive = isPlaying && tick >= 1 && tick <= 3;
  const bottleneckActive = isPlaying && (tick === 4 || tick === 5);
  const decoderZoneActive = isPlaying && tick >= 5;

  return (
    <svg
      viewBox="0 0 960 338"
      className="w-full h-auto"
      role="img"
      aria-label="Animated Sequence-to-Sequence Encoder-Decoder Architecture"
    >
      <SharedDefs />

      {/* ZONE BACKGROUNDS (painted first so cross-zone bridge arrows sit cleanly on top) */}
      <rect
        x="16"
        y="10"
        width="332"
        height="238"
        rx="12"
        fill={encoderZoneActive ? '#ECFEFF' : '#F0FDFA'}
        stroke={encoderZoneActive ? '#0891B2' : '#99F6E4'}
        strokeWidth={encoderZoneActive ? 2 : 1.4}
      />
      <text x="182" y="33" textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#0F766E">
        Encoder (Source Length S = 3)
      </text>

      <rect
        x="496"
        y="10"
        width="448"
        height="238"
        rx="12"
        fill={decoderZoneActive ? '#EFF6FF' : '#F8FAFC'}
        stroke={decoderZoneActive ? '#2563EB' : '#BFDBFE'}
        strokeWidth={decoderZoneActive ? 2 : 1.4}
      />
      <text x="720" y="33" textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#1E40AF">
        Decoder (Target Length T = 4)
      </text>

      {/* Encoder Unrolled Steps */}
      {[0, 1, 2].map((i) => {
        const cx = 76 + i * 106;
        const stepNum = i + 1;
        const stepFlowing = tick === stepNum;
        const stepDone = isPlaying && tick >= stepNum;
        const recurFlowing = i < 2 && tick === stepNum + 1;

        return (
          <g key={`enc-${i}`}>
            {/* Recurrent arrow s_i -> s_{i+1} */}
            {i < 2 && (
              <>
                <line
                  x1={cx + 32}
                  y1="132"
                  x2={cx + 71}
                  y2="132"
                  stroke="#0891B2"
                  strokeWidth={recurFlowing ? 3 : 2}
                  markerEnd="url(#arrow-teal)"
                />
                {recurFlowing && (
                  <motion.circle
                    key={`enc-rec-${i}-${tick}`}
                    r="4.5"
                    fill="#0891B2"
                    initial={{ cx: cx + 33, cy: 132 }}
                    animate={{ cx: cx + 70, cy: 132 }}
                    transition={{ duration: 0.58, ease: 'easeInOut' }}
                  />
                )}
              </>
            )}

            {/* Input x_i -> s_i */}
            <line
              x1={cx}
              y1="196"
              x2={cx}
              y2="156"
              stroke="#2563EB"
              strokeWidth={stepFlowing ? 2.8 : 1.7}
              markerEnd="url(#arrow-blue)"
            />
            {stepFlowing && (
              <motion.circle
                key={`enc-in-${i}-${tick}`}
                r="4.5"
                fill="#2563EB"
                initial={{ cx, cy: 194 }}
                animate={{ cx, cy: 158 }}
                transition={{ duration: 0.55, ease: 'easeInOut' }}
              />
            )}

            {/* Encoder hidden state s_i */}
            <rect
              x={cx - 32}
              y="112"
              width="64"
              height="40"
              rx="8"
              fill={stepFlowing ? '#CFFAFE' : stepDone ? '#ECFEFF' : '#FFFFFF'}
              stroke={stepFlowing ? '#0E7490' : '#0891B2'}
              strokeWidth={stepFlowing ? 2.4 : 1.8}
            />
            <SvgMath cx={cx} cy={132} width={54} height={28} latex={`s_{${stepNum}}`} color="#0E7490" fontSize={15} />

            {/* Source token x_i */}
            <rect
              x={cx - 28}
              y="196"
              width="56"
              height="32"
              rx="6"
              fill={stepFlowing ? '#BFDBFE' : stepDone ? '#DBEAFE' : '#EFF6FF'}
              stroke={stepFlowing ? '#1D4ED8' : '#2563EB'}
              strokeWidth={stepFlowing ? 2.2 : 1.5}
            />
            <SvgMath cx={cx} cy={212} width={48} height={24} latex={`x_{${stepNum}}`} color="#1E40AF" fontSize={14} />
          </g>
        );
      })}

      {/* CENTER BRIDGE: Fixed-Width Context Bottleneck c = s_3 (painted above both zone containers) */}
      <text x="422" y="92" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#9A3412">
        Bottleneck
      </text>

      {/* s_3 -> c */}
      <line
        x1="320"
        y1="132"
        x2="375"
        y2="132"
        stroke="#EA580C"
        strokeWidth={tick === 4 ? 3.2 : 2.3}
        markerEnd="url(#arrow-orange)"
      />
      {tick === 4 && (
        <motion.circle
          key={`enc-bridge-${tick}`}
          r="5"
          fill="#EA580C"
          initial={{ cx: 322, cy: 132 }}
          animate={{ cx: 374, cy: 132 }}
          transition={{ duration: 0.62, ease: 'easeInOut' }}
        />
      )}

      {/* c = s_3 node */}
      <rect
        x="378"
        y="104"
        width="88"
        height="56"
        rx="10"
        fill={tick === 4 ? '#FED7AA' : bottleneckActive || (isPlaying && tick > 4) ? '#FFEDD5' : '#FFF7ED'}
        stroke="#EA580C"
        strokeWidth={bottleneckActive ? 2.6 : 2}
      />
      <SvgMath cx={422} cy={123} width={80} height={26} latex="c = s_3" color="#9A3412" fontSize={14.5} />
      <SvgMath cx={422} cy={146} width={82} height={18} latex="\mathbb{R}^{d_h}" color="#C2410C" fontSize={11.5} />

      {/* c -> h_1 */}
      <line
        x1="466"
        y1="132"
        x2="521"
        y2="132"
        stroke="#EA580C"
        strokeWidth={tick === 5 ? 3.2 : 2.3}
        markerEnd="url(#arrow-orange)"
      />
      {tick === 5 && (
        <motion.circle
          key={`dec-bridge-${tick}`}
          r="5"
          fill="#EA580C"
          initial={{ cx: 468, cy: 132 }}
          animate={{ cx: 520, cy: 132 }}
          transition={{ duration: 0.6, ease: 'easeInOut' }}
        />
      )}

      {/* Decoder Unrolled Steps */}
      {[0, 1, 2, 3].map((j) => {
        const cx = 556 + j * 109;
        const stepNum = j + 1;
        const decTick = 4 + stepNum; // 5, 6, 7, 8
        const stepFlowing = tick === decTick;
        const stepDone = isPlaying && tick >= decTick;
        const recurFlowing = j < 3 && tick === decTick + 1;

        return (
          <g key={`dec-${j}`}>
            {/* Recurrent arrow h_j -> h_{j+1} */}
            {j < 3 && (
              <>
                <line
                  x1={cx + 32}
                  y1="132"
                  x2={cx + 74}
                  y2="132"
                  stroke="#0891B2"
                  strokeWidth={recurFlowing ? 3 : 2}
                  markerEnd="url(#arrow-teal)"
                />
                {recurFlowing && (
                  <motion.circle
                    key={`dec-rec-${j}-${tick}`}
                    r="4.5"
                    fill="#0891B2"
                    initial={{ cx: cx + 33, cy: 132 }}
                    animate={{ cx: cx + 73, cy: 132 }}
                    transition={{ duration: 0.58, ease: 'easeInOut' }}
                  />
                )}
              </>
            )}

            {/* Autoregressive token input -> h_j */}
            <line
              x1={cx}
              y1="196"
              x2={cx}
              y2="156"
              stroke="#2563EB"
              strokeWidth={stepFlowing ? 2.6 : 1.6}
              markerEnd="url(#arrow-blue)"
            />
            {stepFlowing && (
              <motion.circle
                key={`dec-in-${j}-${tick}`}
                r="4"
                fill="#2563EB"
                initial={{ cx, cy: 194 }}
                animate={{ cx, cy: 158 }}
                transition={{ duration: 0.52, ease: 'easeInOut' }}
              />
            )}

            {/* h_j -> output y_j */}
            <line
              x1={cx}
              y1="112"
              x2={cx}
              y2="82"
              stroke="#2563EB"
              strokeWidth={stepFlowing ? 2.8 : 1.6}
              markerEnd="url(#arrow-blue)"
            />
            {stepFlowing && (
              <motion.circle
                key={`dec-out-${j}-${tick}`}
                r="4.5"
                fill="#2563EB"
                initial={{ cx, cy: 110 }}
                animate={{ cx, cy: 84 }}
                transition={{ duration: 0.56, ease: 'easeInOut' }}
              />
            )}

            {/* Output y_j */}
            <rect
              x={cx - 28}
              y="48"
              width="56"
              height="30"
              rx="6"
              fill={stepFlowing ? '#BFDBFE' : stepDone ? '#DBEAFE' : '#FFFFFF'}
              stroke={stepFlowing ? '#1D4ED8' : '#2563EB'}
              strokeWidth={stepFlowing ? 2.2 : 1.5}
            />
            <SvgMath cx={cx} cy={63} width={48} height={24} latex={`y_{${stepNum}}`} color="#1E40AF" fontSize={14} />

            {/* Decoder hidden state h_j */}
            <rect
              x={cx - 32}
              y="112"
              width="64"
              height="40"
              rx="8"
              fill={stepFlowing ? '#FED7AA' : stepDone ? '#FFEDD5' : '#FFFFFF'}
              stroke={stepFlowing ? '#C2410C' : '#EA580C'}
              strokeWidth={stepFlowing ? 2.4 : 1.8}
            />
            <SvgMath cx={cx} cy={132} width={54} height={28} latex={`h_{${stepNum}}`} color="#9A3412" fontSize={15} />

            {/* Decoder step input token (<BOS> or \hat{y}_{j}) */}
            <rect
              x={cx - 30}
              y="196"
              width="60"
              height="32"
              rx="6"
              fill={stepFlowing ? '#BFDBFE' : stepDone ? '#DBEAFE' : '#EFF6FF'}
              stroke={stepFlowing ? '#1D4ED8' : '#2563EB'}
              strokeWidth={stepFlowing ? 2.1 : 1.4}
            />
            <SvgMath
              cx={cx}
              cy={212}
              width={56}
              height={24}
              color="#1E40AF"
              fontSize={j === 0 ? 11 : 13}
              latex={j === 0 ? '\\langle\\text{BOS}\\rangle' : `\\hat{y}_{${j}}`}
            />
          </g>
        );
      })}

      {/* Live Phase Narrative Strip */}
      <rect x="16" y="256" width="928" height="28" rx="6" fill="#EFF6FF" stroke="#BFDBFE" strokeWidth="1.2" />
      <text x="480" y="274" textAnchor="middle" fontSize="12" fontWeight="600" fill="#1E3A8A">
        {ENCODER_DECODER_PHASES[tick]}
      </text>

      {/* Centered Play / Stop Animation Button */}
      <foreignObject x="330" y="292" width="300" height="42">
        <div className="flex h-full w-full items-center justify-center">
          <button
            type="button"
            onClick={togglePlay}
            className={`inline-flex items-center gap-2 rounded-md px-5 py-2 text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap shadow-xs ${
              isPlaying
                ? 'bg-orange-600 text-white hover:bg-orange-700'
                : 'bg-blue-600 text-white hover:bg-blue-700'
            }`}
          >
            {isPlaying ? (
              <>
                <Square className="h-3.5 w-3.5 shrink-0 fill-current" />
                <span>Stop Animation</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 shrink-0 fill-current" />
                <span>Start Flow Animation</span>
              </>
            )}
          </button>
        </div>
      </foreignObject>
    </svg>
  );
};

const TEACHER_FORCING_PHASES = [
  'Ready — press Start Flow Animation to compare Training (Teacher Forcing) vs. Inference (Autoregressive Decoding)',
  'Step t = 1: Context c + ⟨BOS⟩ initialize h₁ and emit initial prediction ŷ₁ in both regimes',
  'Step t = 2: Training injects ground truth y*₁ (isolating errors); Inference loops back its own ŷ₁',
  'Step t = 3: Training stays aligned via y*₂; Inference compounds drift from ŷ₁ → ŷ₂ (exposure bias)',
  'Comparison Complete: Teacher Forcing stabilizes training; Beam Search mitigates test-time drift',
];

const Seq2SeqTeacherForcingDiagram: React.FC = () => {
  const [tick, setTick] = useState(0);
  const isPlaying = tick > 0;

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setTick((prev) => (prev >= 4 ? 1 : prev + 1));
    }, 1150);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  const togglePlay = () => {
    setTick((prev) => (prev > 0 ? 0 : 1));
  };

  return (
    <svg
      viewBox="0 0 960 338"
      className="w-full h-auto"
      role="img"
      aria-label="Animated Comparison of Seq2Seq Teacher Forcing vs Autoregressive Decoding"
    >
      <SharedDefs />

      {/* LEFT PANEL: Training (Teacher Forcing) */}
      <rect
        x="16"
        y="10"
        width="456"
        height="238"
        rx="12"
        fill="#F0FDFA"
        stroke={isPlaying ? '#0D9488' : '#99F6E4'}
        strokeWidth={isPlaying ? 1.8 : 1.4}
      />
      <text x="244" y="32" textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#0F766E">
        1. Training: Teacher Forcing (Ground Truth y*ₜ₋₁)
      </text>

      {/* Context vector c -> h_1 */}
      <rect
        x="24"
        y="114"
        width="42"
        height="36"
        rx="7"
        fill={tick === 1 ? '#FED7AA' : '#FFF7ED'}
        stroke="#EA580C"
        strokeWidth={tick === 1 ? 2.2 : 1.6}
      />
      <SvgMath cx={45} cy={132} width={36} height={24} latex="c" color="#9A3412" fontSize={14} />
      <line
        x1="66"
        y1="132"
        x2="86"
        y2="132"
        stroke="#EA580C"
        strokeWidth={tick === 1 ? 2.8 : 1.9}
        markerEnd="url(#arrow-orange)"
      />
      {tick === 1 && (
        <motion.circle
          key={`tf-c-${tick}`}
          r="4"
          fill="#EA580C"
          initial={{ cx: 67, cy: 132 }}
          animate={{ cx: 85, cy: 132 }}
          transition={{ duration: 0.55, ease: 'easeInOut' }}
        />
      )}

      {[0, 1, 2].map((i) => {
        const cx = 122 + i * 126;
        const stepNum = i + 1;
        const active = tick === stepNum;
        const done = isPlaying && tick >= stepNum;
        const recurActive = i < 2 && tick === stepNum + 1;

        return (
          <g key={`tf-${i}`}>
            {/* Recurrent arrow h_i -> h_{i+1} */}
            {i < 2 && (
              <>
                <line
                  x1={cx + 32}
                  y1="132"
                  x2={cx + 90}
                  y2="132"
                  stroke="#0891B2"
                  strokeWidth={recurActive ? 2.8 : 1.9}
                  markerEnd="url(#arrow-teal)"
                />
                {recurActive && (
                  <motion.circle
                    key={`tf-rec-${i}-${tick}`}
                    r="4"
                    fill="#0891B2"
                    initial={{ cx: cx + 33, cy: 132 }}
                    animate={{ cx: cx + 89, cy: 132 }}
                    transition={{ duration: 0.6, ease: 'easeInOut' }}
                  />
                )}
              </>
            )}

            {/* Ground truth input -> h_i */}
            <line
              x1={cx}
              y1="196"
              x2={cx}
              y2="156"
              stroke={i === 0 ? '#2563EB' : '#0D9488'}
              strokeWidth={active ? 2.7 : 1.7}
              markerEnd={i === 0 ? 'url(#arrow-blue)' : 'url(#arrow-teal)'}
            />
            {active && (
              <motion.circle
                key={`tf-in-${i}-${tick}`}
                r="4"
                fill={i === 0 ? '#2563EB' : '#0D9488'}
                initial={{ cx, cy: 194 }}
                animate={{ cx, cy: 158 }}
                transition={{ duration: 0.55, ease: 'easeInOut' }}
              />
            )}

            {/* h_i -> predicted y_hat */}
            <line
              x1={cx}
              y1="112"
              x2={cx}
              y2="80"
              stroke="#2563EB"
              strokeWidth={active ? 2.7 : 1.7}
              markerEnd="url(#arrow-blue)"
            />
            {active && (
              <motion.circle
                key={`tf-out-${i}-${tick}`}
                r="4"
                fill="#2563EB"
                initial={{ cx, cy: 110 }}
                animate={{ cx, cy: 82 }}
                transition={{ duration: 0.55, ease: 'easeInOut' }}
              />
            )}

            {/* Prediction block */}
            <rect
              x={cx - 30}
              y="46"
              width="60"
              height="30"
              rx="6"
              fill={active ? '#BFDBFE' : done ? '#DBEAFE' : '#FFFFFF'}
              stroke={active ? '#1D4ED8' : '#2563EB'}
              strokeWidth={active ? 2.1 : 1.5}
            />
            <SvgMath cx={cx} cy={61} width={52} height={24} latex={`\\hat{y}_{${stepNum}}`} color="#1E40AF" fontSize={13.5} />

            {/* Hidden state h_i */}
            <rect
              x={cx - 32}
              y="112"
              width="64"
              height="40"
              rx="8"
              fill={active ? '#FED7AA' : done ? '#FFEDD5' : '#FFFFFF'}
              stroke={active ? '#C2410C' : '#EA580C'}
              strokeWidth={active ? 2.3 : 1.8}
            />
            <SvgMath cx={cx} cy={132} width={54} height={26} latex={`h_{${stepNum}}`} color="#9A3412" fontSize={14.5} />

            {/* Oracle input token */}
            <rect
              x={cx - 32}
              y="196"
              width="64"
              height="32"
              rx="6"
              fill={
                i === 0
                  ? active
                    ? '#BFDBFE'
                    : '#EFF6FF'
                  : active
                  ? '#99F6E4'
                  : done
                  ? '#CCFBF1'
                  : '#FFFFFF'
              }
              stroke={i === 0 ? '#2563EB' : '#0D9488'}
              strokeWidth={active ? 2.2 : 1.6}
            />
            <SvgMath
              cx={cx}
              cy={212}
              width={58}
              height={24}
              color={i === 0 ? '#1E40AF' : '#0F766E'}
              fontSize={i === 0 ? 11 : 13.5}
              latex={i === 0 ? '\\langle\\text{BOS}\\rangle' : `y^*_{${i}}`}
            />
          </g>
        );
      })}

      {/* RIGHT PANEL: Inference (Autoregressive Decoding) */}
      <rect
        x="488"
        y="10"
        width="456"
        height="238"
        rx="12"
        fill="#EFF6FF"
        stroke={isPlaying ? '#2563EB' : '#BFDBFE'}
        strokeWidth={isPlaying ? 1.8 : 1.4}
      />
      <text x="716" y="32" textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#1E40AF">
        2. Inference: Autoregressive (Prediction ŷₜ₋₁)
      </text>

      {/* Context vector c -> h_1 */}
      <rect
        x="496"
        y="114"
        width="42"
        height="36"
        rx="7"
        fill={tick === 1 ? '#FED7AA' : '#FFF7ED'}
        stroke="#EA580C"
        strokeWidth={tick === 1 ? 2.2 : 1.6}
      />
      <SvgMath cx={517} cy={132} width={36} height={24} latex="c" color="#9A3412" fontSize={14} />
      <line
        x1="538"
        y1="132"
        x2="558"
        y2="132"
        stroke="#EA580C"
        strokeWidth={tick === 1 ? 2.8 : 1.9}
        markerEnd="url(#arrow-orange)"
      />
      {tick === 1 && (
        <motion.circle
          key={`ar-c-${tick}`}
          r="4"
          fill="#EA580C"
          initial={{ cx: 539, cy: 132 }}
          animate={{ cx: 557, cy: 132 }}
          transition={{ duration: 0.55, ease: 'easeInOut' }}
        />
      )}

      {[0, 1, 2].map((i) => {
        const cx = 594 + i * 126;
        const stepNum = i + 1;
        const active = tick === stepNum;
        const done = isPlaying && tick >= stepNum;
        const recurActive = i < 2 && tick === stepNum + 1;
        const nextCx = cx + 126;

        return (
          <g key={`ar-${i}`}>
            {/* Autoregressive feedback path y_hat_i -> next step input (drawn first so h_i -> h_{i+1} bridges cleanly over it) */}
            {i < 2 && (
              <>
                <path
                  d={`M ${cx + 30} 61 L ${cx + 52} 61 L ${cx + 52} 212 L ${nextCx - 36} 212`}
                  fill="none"
                  stroke="#E11D48"
                  strokeWidth={recurActive ? 2.5 : 1.7}
                  strokeDasharray={recurActive ? undefined : '4 3'}
                  strokeLinejoin="round"
                  markerEnd="url(#arrow-rose)"
                />
                {recurActive && (
                  <motion.circle
                    key={`ar-fb-${i}-${tick}`}
                    r="4.2"
                    fill="#E11D48"
                    initial={{ cx: cx + 52, cy: 64 }}
                    animate={{ cx: cx + 52, cy: 208 }}
                    transition={{ duration: 0.62, ease: 'easeInOut' }}
                  />
                )}
              </>
            )}

            {/* Recurrent arrow h_i -> h_{i+1} with panel background halo over the feedback crossing */}
            {i < 2 && (
              <>
                <line x1={cx + 32} y1="132" x2={cx + 90} y2="132" stroke="#EFF6FF" strokeWidth="6" />
                <line
                  x1={cx + 32}
                  y1="132"
                  x2={cx + 90}
                  y2="132"
                  stroke="#0891B2"
                  strokeWidth={recurActive ? 2.8 : 1.9}
                  markerEnd="url(#arrow-teal)"
                />
                {recurActive && (
                  <motion.circle
                    key={`ar-rec-${i}-${tick}`}
                    r="4"
                    fill="#0891B2"
                    initial={{ cx: cx + 33, cy: 132 }}
                    animate={{ cx: cx + 89, cy: 132 }}
                    transition={{ duration: 0.6, ease: 'easeInOut' }}
                  />
                )}
              </>
            )}

            {/* Fed-back token -> h_i */}
            <line
              x1={cx}
              y1="196"
              x2={cx}
              y2="156"
              stroke={i === 0 ? '#2563EB' : '#E11D48'}
              strokeWidth={active ? 2.7 : 1.7}
              markerEnd={i === 0 ? 'url(#arrow-blue)' : 'url(#arrow-rose)'}
            />
            {active && (
              <motion.circle
                key={`ar-in-${i}-${tick}`}
                r="4"
                fill={i === 0 ? '#2563EB' : '#E11D48'}
                initial={{ cx, cy: 194 }}
                animate={{ cx, cy: 158 }}
                transition={{ duration: 0.55, ease: 'easeInOut' }}
              />
            )}

            {/* h_i -> predicted y_hat */}
            <line
              x1={cx}
              y1="112"
              x2={cx}
              y2="80"
              stroke="#2563EB"
              strokeWidth={active ? 2.7 : 1.7}
              markerEnd="url(#arrow-blue)"
            />
            {active && (
              <motion.circle
                key={`ar-out-${i}-${tick}`}
                r="4"
                fill="#2563EB"
                initial={{ cx, cy: 110 }}
                animate={{ cx, cy: 82 }}
                transition={{ duration: 0.55, ease: 'easeInOut' }}
              />
            )}

            {/* Prediction block */}
            <rect
              x={cx - 30}
              y="46"
              width="60"
              height="30"
              rx="6"
              fill={active ? '#FFE4E6' : done ? '#FFF1F2' : '#FFFFFF'}
              stroke={active ? '#BE123C' : '#E11D48'}
              strokeWidth={active ? 2.1 : 1.5}
            />
            <SvgMath cx={cx} cy={61} width={52} height={24} latex={`\\hat{y}_{${stepNum}}`} color="#9F1239" fontSize={13.5} />

            {/* Hidden state h_i */}
            <rect
              x={cx - 32}
              y="112"
              width="64"
              height="40"
              rx="8"
              fill={active ? '#FED7AA' : done ? '#FFEDD5' : '#FFFFFF'}
              stroke={active ? '#C2410C' : '#EA580C'}
              strokeWidth={active ? 2.3 : 1.8}
            />
            <SvgMath cx={cx} cy={132} width={54} height={26} latex={`h_{${stepNum}}`} color="#9A3412" fontSize={14.5} />

            {/* Autoregressive input token */}
            <rect
              x={cx - 32}
              y="196"
              width="64"
              height="32"
              rx="6"
              fill={
                i === 0
                  ? active
                    ? '#BFDBFE'
                    : '#FFFFFF'
                  : active
                  ? '#FFE4E6'
                  : done
                  ? '#FFF1F2'
                  : '#FFFFFF'
              }
              stroke={i === 0 ? '#2563EB' : '#E11D48'}
              strokeWidth={active ? 2.2 : 1.6}
            />
            <SvgMath
              cx={cx}
              cy={212}
              width={58}
              height={24}
              color={i === 0 ? '#1E40AF' : '#9F1239'}
              fontSize={i === 0 ? 11 : 13.5}
              latex={i === 0 ? '\\langle\\text{BOS}\\rangle' : `\\hat{y}_{${i}}`}
            />
          </g>
        );
      })}

      {/* Live Phase Narrative Strip */}
      <rect x="16" y="256" width="928" height="28" rx="6" fill="#EFF6FF" stroke="#BFDBFE" strokeWidth="1.2" />
      <text x="480" y="274" textAnchor="middle" fontSize="12" fontWeight="600" fill="#1E3A8A">
        {TEACHER_FORCING_PHASES[tick]}
      </text>

      {/* Centered Play / Stop Animation Button */}
      <foreignObject x="330" y="292" width="300" height="42">
        <div className="flex h-full w-full items-center justify-center">
          <button
            type="button"
            onClick={togglePlay}
            className={`inline-flex items-center gap-2 rounded-md px-5 py-2 text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap shadow-xs ${
              isPlaying
                ? 'bg-orange-600 text-white hover:bg-orange-700'
                : 'bg-blue-600 text-white hover:bg-blue-700'
            }`}
          >
            {isPlaying ? (
              <>
                <Square className="h-3.5 w-3.5 shrink-0 fill-current" />
                <span>Stop Animation</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 shrink-0 fill-current" />
                <span>Start Flow Animation</span>
              </>
            )}
          </button>
        </div>
      </foreignObject>
    </svg>
  );
};

const ATTENTION_STEPS = [
  {
    target: 'The',
    weights: [0.81, 0.11, 0.05, 0.03],
    note: 'Step t = 1 ("The"): Decoder aligns strongly with s₁ ("Le", α = 0.81) while retaining full source access',
  },
  {
    target: 'black',
    weights: [0.06, 0.12, 0.76, 0.06],
    note: 'Step t = 2 ("black"): Non-monotonic jump directly retrieves s₃ ("noir", α = 0.76) ahead of noun "cat"',
  },
  {
    target: 'cat',
    weights: [0.08, 0.79, 0.09, 0.04],
    note: 'Step t = 3 ("cat"): Decoder shifts focus back to noun s₂ ("chat", α = 0.79) without bottleneck loss',
  },
  {
    target: 'sleeps',
    weights: [0.03, 0.07, 0.08, 0.82],
    note: 'Step t = 4 ("sleeps"): Decoder attends dynamically to verb s₄ ("dort", α = 0.82) to form context c₄',
  },
];

const SOURCE_WORDS = ['"Le"', '"chat"', '"noir"', '"dort"'];

const AttentionConceptDiagram: React.FC = () => {
  const [activeStep, setActiveStep] = useState(1);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setActiveStep((prev) => (prev + 1) % ATTENTION_STEPS.length);
    }, 1350);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  const current = ATTENTION_STEPS[activeStep];

  return (
    <svg
      viewBox="0 0 960 338"
      className="w-full h-auto"
      role="img"
      aria-label="Interactive Dynamic Attention Retrieval and Alignment Heatmap"
    >
      <SharedDefs />

      {/* LEFT PANEL: Dynamic Retrieval Flow */}
      <rect x="16" y="8" width="606" height="252" rx="12" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
      <text x="319" y="28" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0F172A">
        Dynamic Source Retrieval (Decoder Step t = {activeStep + 1} · Target "{current.target}")
      </text>

      {/* Top Decoder Row: c_t -> h_t -> y_t */}
      <rect x="148" y="40" width="192" height="38" rx="8" fill="#FFF7ED" stroke="#EA580C" strokeWidth="2.1" />
      <SvgMath
        cx={244}
        cy={59}
        width={184}
        height={28}
        latex={`c_{${activeStep + 1}} = \\sum_i \\alpha_{${activeStep + 1},i}\\,s_i`}
        color="#9A3412"
        fontSize={13}
      />

      {/* c_t -> h_t arrow (contacts h_t left edge cleanly at 386) */}
      <line x1="340" y1="59" x2="383" y2="59" stroke="#EA580C" strokeWidth="2.3" markerEnd="url(#arrow-orange)" />
      {isPlaying && (
        <motion.circle
          key={`att-ch-${activeStep}`}
          r="4"
          fill="#EA580C"
          initial={{ cx: 342, cy: 59 }}
          animate={{ cx: 381, cy: 59 }}
          transition={{ duration: 0.55, ease: 'easeInOut' }}
        />
      )}

      <rect x="386" y="40" width="84" height="38" rx="8" fill="#EFF6FF" stroke="#2563EB" strokeWidth="1.9" />
      <SvgMath cx={428} cy={59} width={76} height={26} latex={`h_{${activeStep + 1}}`} color="#1E40AF" fontSize={14} />

      {/* h_t -> y_t arrow (contacts y_t left edge cleanly at 516) */}
      <line x1="470" y1="59" x2="513" y2="59" stroke="#2563EB" strokeWidth="2.3" markerEnd="url(#arrow-blue)" />
      {isPlaying && (
        <motion.circle
          key={`att-hy-${activeStep}`}
          r="4"
          fill="#2563EB"
          initial={{ cx: 472, cy: 59 }}
          animate={{ cx: 511, cy: 59 }}
          transition={{ duration: 0.55, ease: 'easeInOut' }}
        />
      )}

      <rect x="516" y="40" width="92" height="38" rx="8" fill="#DBEAFE" stroke="#1D4ED8" strokeWidth="1.9" />
      <SvgMath
        cx={562}
        cy={59}
        width={86}
        height={26}
        latex={`y_{${activeStep + 1}}\\text{: "${current.target}"}`}
        color="#1E3A8A"
        fontSize={11.5}
      />

      {/* Orthogonal Collector Bus bar at y = 95 -> cleanly enters c_t bottom at (244, 78) */}
      <line x1="88" y1="95" x2="526" y2="95" stroke="#FB923C" strokeWidth="2.2" />
      <line x1="244" y1="95" x2="244" y2="81" stroke="#EA580C" strokeWidth="2.5" markerEnd="url(#arrow-orange)" />
      {isPlaying && (
        <motion.circle
          key={`att-bus-${activeStep}`}
          r="4.2"
          fill="#EA580C"
          initial={{ cx: 244, cy: 95 }}
          animate={{ cx: 244, cy: 82 }}
          transition={{ duration: 0.5, ease: 'easeInOut' }}
        />
      )}

      {/* 4 Source Columns: x_i -> s_i -> alpha_{t,i} -> Bus */}
      {[0, 1, 2, 3].map((i) => {
        const cx = 88 + i * 146;
        const w = current.weights[i];
        const isPeak = w >= 0.5;
        const wireW = 1.4 + w * 3.4;

        return (
          <g key={`src-col-${i}`}>
            {/* Weight node alpha_{t,i} -> Bus (touches bus at y=95 cleanly) */}
            <line
              x1={cx}
              y1="111"
              x2={cx}
              y2="95"
              stroke={isPeak ? '#EA580C' : '#94A3B8'}
              strokeWidth={wireW}
            />

            {/* Encoder state s_i -> Weight node alpha_{t,i} (touches alpha box bottom at y=145) */}
            <line
              x1={cx}
              y1="172"
              x2={cx}
              y2="148"
              stroke={isPeak ? '#0891B2' : '#94A3B8'}
              strokeWidth={wireW}
              markerEnd={isPeak ? 'url(#arrow-teal)' : 'url(#arrow-navy)'}
            />
            {isPlaying && isPeak && (
              <motion.circle
                key={`att-sa-${i}-${activeStep}`}
                r="4"
                fill="#0891B2"
                initial={{ cx, cy: 170 }}
                animate={{ cx, cy: 149 }}
                transition={{ duration: 0.52, ease: 'easeInOut' }}
              />
            )}

            {/* Horizontal Encoder Temporal Link s_i -> s_{i+1} (contacts next s box cleanly at cx + 114) */}
            {i < 3 && (
              <line
                x1={cx + 32}
                y1="191"
                x2={cx + 111}
                y2="191"
                stroke="#0891B2"
                strokeWidth="2"
                markerEnd="url(#arrow-teal)"
              />
            )}

            {/* Input x_i -> Encoder state s_i (touches s_i bottom cleanly at y=210) */}
            <line
              x1={cx}
              y1="226"
              x2={cx}
              y2="213"
              stroke="#2563EB"
              strokeWidth="1.8"
              markerEnd="url(#arrow-blue)"
            />

            {/* Weight badge alpha_{t,i} */}
            <rect
              x={cx - 44}
              y="111"
              width="88"
              height="34"
              rx="6"
              fill={isPeak ? '#FFF7ED' : '#FFFFFF'}
              stroke={isPeak ? '#EA580C' : '#CBD5E1'}
              strokeWidth={isPeak ? 2 : 1.3}
            />
            <SvgMath
              cx={cx}
              cy={123}
              width={82}
              height={18}
              latex={`\\alpha_{${activeStep + 1},${i + 1}} = ${w.toFixed(2)}`}
              color={isPeak ? '#9A3412' : '#475569'}
              fontSize={11}
            />
            <rect x={cx - 34} y="135" width="68" height="5" rx="2.5" fill="#E2E8F0" />
            <rect
              x={cx - 34}
              y="135"
              width={Math.max(4, 68 * w)}
              height="5"
              rx="2.5"
              fill={isPeak ? '#EA580C' : '#0891B2'}
            />

            {/* Encoder State s_i */}
            <rect
              x={cx - 32}
              y="172"
              width="64"
              height="38"
              rx="7"
              fill={isPeak ? '#CFFAFE' : '#ECFEFF'}
              stroke={isPeak ? '#0E7490' : '#0891B2'}
              strokeWidth={isPeak ? 2.2 : 1.6}
            />
            <SvgMath cx={cx} cy={191} width={56} height={26} latex={`s_{${i + 1}}`} color="#0E7490" fontSize={14.5} />

            {/* Source Input Token x_i */}
            <rect x={cx - 38} y="226" width="76" height="24" rx="5" fill="#EFF6FF" stroke="#2563EB" strokeWidth="1.4" />
            <SvgMath
              cx={cx}
              cy={238}
              width={72}
              height={20}
              latex={`x_{${i + 1}}\\text{: }${SOURCE_WORDS[i]}`}
              color="#1E40AF"
              fontSize={10.5}
            />
          </g>
        );
      })}

      {/* RIGHT PANEL: Interactive 2D Alignment Matrix */}
      <rect x="634" y="8" width="310" height="252" rx="12" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
      <text x="789" y="28" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0F172A">
        Interactive Alignment Matrix αₜ,ᵢ
      </text>

      {/* Column Headers */}
      {SOURCE_WORDS.map((word, c) => (
        <text key={word} x={734 + c * 52} y="50" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0E7490">
          {word}
        </text>
      ))}

      {/* Clickable Target Rows */}
      {ATTENTION_STEPS.map((row, r) => {
        const ry = 60 + r * 43;
        const isRowActive = r === activeStep;
        return (
          <g
            key={row.target}
            onClick={() => {
              setIsPlaying(false);
              setActiveStep(r);
            }}
            style={{ cursor: 'pointer' }}
          >
            <rect
              x="644"
              y={ry}
              width="290"
              height="36"
              rx="6"
              fill={isRowActive ? '#FFF7ED' : '#FFFFFF'}
              stroke={isRowActive ? '#EA580C' : '#E2E8F0'}
              strokeWidth={isRowActive ? 1.8 : 1.1}
            />
            <text
              x="653"
              y={ry + 22}
              fontSize="11.5"
              fontWeight={isRowActive ? '700' : '600'}
              fill={isRowActive ? '#9A3412' : '#334155'}
            >
              "{row.target}"
            </text>

            {row.weights.map((val, c) => {
              const cx = 710 + c * 52;
              return (
                <g key={`${r}-${c}`}>
                  <rect
                    x={cx}
                    y={ry + 4}
                    width="48"
                    height="28"
                    rx="4"
                    fill="#0891B2"
                    fillOpacity={0.1 + val * 0.85}
                  />
                  <text
                    x={cx + 24}
                    y={ry + 22}
                    textAnchor="middle"
                    fontSize="10.5"
                    fontWeight="700"
                    fill={val > 0.45 ? '#FFFFFF' : '#0F172A'}
                  >
                    {val.toFixed(2)}
                  </text>
                </g>
              );
            })}
          </g>
        );
      })}

      <text x="789" y="248" textAnchor="middle" fontSize="10.5" fontWeight="500" fill="#475569">
        Click any target row above to inspect retrieval weights
      </text>

      {/* Live Narrative Strip */}
      <rect x="16" y="266" width="928" height="25" rx="6" fill="#EFF6FF" stroke="#BFDBFE" strokeWidth="1.2" />
      <text x="480" y="282.5" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#1E3A8A">
        {current.note}
      </text>

      {/* Centered Animation Button */}
      <foreignObject x="330" y="295" width="300" height="40">
        <div className="flex h-full w-full items-center justify-center">
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className={`inline-flex items-center gap-2 rounded-md px-5 py-1.5 text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap shadow-xs ${
              isPlaying
                ? 'bg-orange-600 text-white hover:bg-orange-700'
                : 'bg-blue-600 text-white hover:bg-blue-700'
            }`}
          >
            {isPlaying ? (
              <>
                <Square className="h-3.5 w-3.5 shrink-0 fill-current" />
                <span>Stop Animation</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 shrink-0 fill-current" />
                <span>Start Flow Animation</span>
              </>
            )}
          </button>
        </div>
      </foreignObject>
    </svg>
  );
};

interface AlignmentPreset {
  sourceWords: string[];
  steps: { target: string; weights: number[]; note: string }[];
}

const ALIGNMENT_MATRIX_PRESETS: Record<'swap' | 'diag', AlignmentPreset> = {
  swap: {
    sourceWords: ['"La"', '"voiture"', '"rouge"', '"roule"', '"vite"'],
    steps: [
      {
        target: 'The',
        weights: [0.85, 0.06, 0.04, 0.03, 0.02],
        note: 'Step t = 1 ("The"): Monotonic start aligns determiner s₁ ("La", α = 0.85) to form context c₁',
      },
      {
        target: 'red',
        weights: [0.05, 0.09, 0.80, 0.04, 0.02],
        note: 'Step t = 2 ("red"): Non-monotonic jump skips noun s₂ and aligns post-nominal adjective s₃ ("rouge", α = 0.80)',
      },
      {
        target: 'car',
        weights: [0.04, 0.82, 0.08, 0.04, 0.02],
        note: 'Step t = 3 ("car"): Cross-diagonal shift loops back to noun s₂ ("voiture", α = 0.82) to complete the swap',
      },
      {
        target: 'moves',
        weights: [0.02, 0.06, 0.05, 0.81, 0.06],
        note: 'Step t = 4 ("moves"): Focus returns to the diagonal at verb s₄ ("roule", α = 0.81)',
      },
      {
        target: 'fast',
        weights: [0.02, 0.03, 0.04, 0.07, 0.84],
        note: 'Step t = 5 ("fast"): Final decoder step aligns directly with adverb s₅ ("vite", α = 0.84)',
      },
    ],
  },
  diag: {
    sourceWords: ['"We"', '"train"', '"deep"', '"models"', '"well"'],
    steps: [
      {
        target: 'We',
        weights: [0.87, 0.06, 0.03, 0.02, 0.02],
        note: 'Step t = 1 ("We"): Monotonic diagonal alignment peaks cleanly on s₁ ("We", α = 0.87)',
      },
      {
        target: 'train',
        weights: [0.05, 0.83, 0.07, 0.03, 0.02],
        note: 'Step t = 2 ("train"): Diagonal advances one source slot to s₂ ("train", α = 0.83)',
      },
      {
        target: 'deep',
        weights: [0.03, 0.06, 0.82, 0.06, 0.03],
        note: 'Step t = 3 ("deep"): Center step peaks cleanly at s₃ ("deep", α = 0.82)',
      },
      {
        target: 'models',
        weights: [0.02, 0.03, 0.07, 0.83, 0.05],
        note: 'Step t = 4 ("models"): Diagonal shifts to s₄ ("models", α = 0.83)',
      },
      {
        target: 'well',
        weights: [0.02, 0.02, 0.03, 0.06, 0.87],
        note: 'Step t = 5 ("well"): Final token aligns along the main diagonal at s₅ ("well", α = 0.87)',
      },
    ],
  },
};

const AttentionAlignmentMatrixDiagram: React.FC = () => {
  const [presetKey, setPresetKey] = useState<'swap' | 'diag'>('swap');
  const [activeStep, setActiveStep] = useState(1);
  const [isPlaying, setIsPlaying] = useState(false);

  const preset = ALIGNMENT_MATRIX_PRESETS[presetKey];
  const current = preset.steps[activeStep];

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setActiveStep((prev) => (prev + 1) % preset.steps.length);
    }, 1300);
    return () => window.clearInterval(timer);
  }, [isPlaying, preset.steps.length]);

  return (
    <svg
      viewBox="0 0 960 338"
      className="w-full h-auto"
      role="img"
      aria-label="Interactive Soft Alignment Matrix and Context Blending Visualization"
    >
      <SharedDefs />

      {/* LEFT PANEL: 2D Soft Alignment Heatmap */}
      <rect x="16" y="8" width="430" height="250" rx="12" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
      <text x="28" y="29" fontSize="12.5" fontWeight="700" fill="#0F172A">
        2D Soft Alignment Matrix αₜ,ᵢ
      </text>

      {/* Preset Toggle: Word-Order Swap vs Monotonic Diagonal */}
      <g
        onClick={() => {
          setPresetKey('swap');
          setActiveStep(1);
        }}
        style={{ cursor: 'pointer' }}
      >
        <rect
          x="298"
          y="13"
          width="74"
          height="21"
          rx="5"
          fill={presetKey === 'swap' ? '#EA580C' : '#FFFFFF'}
          stroke={presetKey === 'swap' ? '#C2410C' : '#CBD5E1'}
          strokeWidth="1.2"
        />
        <text
          x="335"
          y="27"
          textAnchor="middle"
          fontSize="10.5"
          fontWeight="700"
          fill={presetKey === 'swap' ? '#FFFFFF' : '#475569'}
        >
          Word Swap
        </text>
      </g>
      <g
        onClick={() => {
          setPresetKey('diag');
          setActiveStep(0);
        }}
        style={{ cursor: 'pointer' }}
      >
        <rect
          x="376"
          y="13"
          width="60"
          height="21"
          rx="5"
          fill={presetKey === 'diag' ? '#0891B2' : '#FFFFFF'}
          stroke={presetKey === 'diag' ? '#0E7490' : '#CBD5E1'}
          strokeWidth="1.2"
        />
        <text
          x="406"
          y="27"
          textAnchor="middle"
          fontSize="10.5"
          fontWeight="700"
          fill={presetKey === 'diag' ? '#FFFFFF' : '#475569'}
        >
          Diagonal
        </text>
      </g>

      {/* Source Column Headers */}
      {preset.sourceWords.map((word, c) => (
        <text key={word} x={134.5 + c * 65} y="53" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0E7490">
          {word}
        </text>
      ))}

      {/* Clickable Target Rows */}
      {preset.steps.map((row, r) => {
        const ry = 63 + r * 35;
        const isRowActive = r === activeStep;
        return (
          <g
            key={`${presetKey}-${row.target}`}
            onClick={() => {
              setIsPlaying(false);
              setActiveStep(r);
            }}
            style={{ cursor: 'pointer' }}
          >
            <rect
              x="24"
              y={ry}
              width="414"
              height="31"
              rx="6"
              fill={isRowActive ? '#FFF7ED' : '#FFFFFF'}
              stroke={isRowActive ? '#EA580C' : '#E2E8F0'}
              strokeWidth={isRowActive ? 1.8 : 1.1}
            />
            <text
              x="31"
              y={ry + 19}
              fontSize="10"
              fontWeight={isRowActive ? '700' : '600'}
              fill={isRowActive ? '#9A3412' : '#334155'}
            >
              t={r + 1} "{row.target}"
            </text>

            {row.weights.map((val, c) => {
              const cx = 104 + c * 65;
              const isPeakCell = isRowActive && val >= 0.5;
              return (
                <g key={`${r}-${c}`}>
                  <rect
                    x={cx}
                    y={ry + 3}
                    width="61"
                    height="25"
                    rx="4"
                    fill="#0891B2"
                    fillOpacity={0.08 + val * 0.87}
                    stroke={isPeakCell ? '#EA580C' : 'none'}
                    strokeWidth={isPeakCell ? 1.6 : 0}
                  />
                  <text
                    x={cx + 30.5}
                    y={ry + 19}
                    textAnchor="middle"
                    fontSize="10.5"
                    fontWeight="700"
                    fill={val > 0.42 ? '#FFFFFF' : '#0F172A'}
                  >
                    {val.toFixed(2)}
                  </text>
                </g>
              );
            })}
          </g>
        );
      })}

      <text x="231" y="250" textAnchor="middle" fontSize="10" fontWeight="500" fill="#475569">
        Click any target row to inspect its alignment distribution across source tokens
      </text>

      {/* RIGHT PANEL: Stepwise Soft Blending Block Diagram */}
      <rect x="460" y="8" width="484" height="250" rx="12" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
      <text x="702" y="29" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#0F172A">
        Soft Context Blending (Row t = {activeStep + 1} · "{current.target}")
      </text>

      {/* Top Row: c_t -> h_t -> y_t */}
      <rect x="484" y="42" width="166" height="36" rx="8" fill="#FFF7ED" stroke="#EA580C" strokeWidth="2.1" />
      <SvgMath
        cx={567}
        cy={60}
        width={158}
        height={26}
        latex={`c_{${activeStep + 1}} = \\sum_{i=1}^{5} \\alpha_{${activeStep + 1},i}\\,s_i`}
        color="#9A3412"
        fontSize={12.5}
      />

      <line x1="650" y1="60" x2="682" y2="60" stroke="#EA580C" strokeWidth="2.3" markerEnd="url(#arrow-orange)" />
      {isPlaying && (
        <motion.circle
          key={`mat-ch-${presetKey}-${activeStep}`}
          r="3.8"
          fill="#EA580C"
          initial={{ cx: 652, cy: 60 }}
          animate={{ cx: 680, cy: 60 }}
          transition={{ duration: 0.52, ease: 'easeInOut' }}
        />
      )}

      <rect x="685" y="42" width="76" height="36" rx="8" fill="#EFF6FF" stroke="#2563EB" strokeWidth="1.9" />
      <SvgMath cx={723} cy={60} width={68} height={24} latex={`h_{${activeStep + 1}}`} color="#1E40AF" fontSize={13.5} />

      <line x1="761" y1="60" x2="795" y2="60" stroke="#2563EB" strokeWidth="2.3" markerEnd="url(#arrow-blue)" />
      {isPlaying && (
        <motion.circle
          key={`mat-hy-${presetKey}-${activeStep}`}
          r="3.8"
          fill="#2563EB"
          initial={{ cx: 763, cy: 60 }}
          animate={{ cx: 793, cy: 60 }}
          transition={{ duration: 0.52, ease: 'easeInOut' }}
        />
      )}

      <rect x="798" y="42" width="124" height="36" rx="8" fill="#DBEAFE" stroke="#1D4ED8" strokeWidth="1.9" />
      <SvgMath
        cx={860}
        cy={60}
        width={118}
        height={24}
        latex={`y_{${activeStep + 1}}\\text{: "${current.target}"}`}
        color="#1E3A8A"
        fontSize={11.5}
      />

      {/* Orthogonal Collector Bus -> c_t bottom cleanly at y = 78 */}
      <line x1="522" y1="95" x2="882" y2="95" stroke="#FB923C" strokeWidth="2.2" />
      <line x1="567" y1="95" x2="567" y2="81" stroke="#EA580C" strokeWidth="2.5" markerEnd="url(#arrow-orange)" />
      {isPlaying && (
        <motion.circle
          key={`mat-bus-${presetKey}-${activeStep}`}
          r="4"
          fill="#EA580C"
          initial={{ cx: 567, cy: 95 }}
          animate={{ cx: 567, cy: 82 }}
          transition={{ duration: 0.48, ease: 'easeInOut' }}
        />
      )}

      {/* 5 Source Columns: x_i -> s_i -> alpha_{t,i} -> Bus */}
      {[0, 1, 2, 3, 4].map((i) => {
        const cx = 522 + i * 90;
        const w = current.weights[i];
        const isPeak = w >= 0.5;
        const wireW = 1.3 + w * 3.3;

        return (
          <g key={`mat-col-${i}`}>
            {/* alpha -> Bus */}
            <line x1={cx} y1="111" x2={cx} y2="95" stroke={isPeak ? '#EA580C' : '#94A3B8'} strokeWidth={wireW} />

            {/* s_i -> alpha */}
            <line
              x1={cx}
              y1="171"
              x2={cx}
              y2="146"
              stroke={isPeak ? '#0891B2' : '#94A3B8'}
              strokeWidth={wireW}
              markerEnd={isPeak ? 'url(#arrow-teal)' : 'url(#arrow-navy)'}
            />
            {isPlaying && isPeak && (
              <motion.circle
                key={`mat-sa-${presetKey}-${i}-${activeStep}`}
                r="3.8"
                fill="#0891B2"
                initial={{ cx, cy: 169 }}
                animate={{ cx, cy: 147 }}
                transition={{ duration: 0.5, ease: 'easeInOut' }}
              />
            )}

            {/* s_i -> s_{i+1} */}
            {i < 4 && (
              <line
                x1={cx + 28}
                y1="189"
                x2={cx + 59}
                y2="189"
                stroke="#0891B2"
                strokeWidth="1.9"
                markerEnd="url(#arrow-teal)"
              />
            )}

            {/* x_i -> s_i */}
            <line
              x1={cx}
              y1="224"
              x2={cx}
              y2="210"
              stroke="#2563EB"
              strokeWidth="1.7"
              markerEnd="url(#arrow-blue)"
            />

            {/* Weight badge alpha_{t,i} */}
            <rect
              x={cx - 38}
              y="111"
              width="76"
              height="32"
              rx="6"
              fill={isPeak ? '#FFF7ED' : '#FFFFFF'}
              stroke={isPeak ? '#EA580C' : '#CBD5E1'}
              strokeWidth={isPeak ? 2 : 1.2}
            />
            <SvgMath
              cx={cx}
              cy={122}
              width={72}
              height={17}
              latex={`\\alpha_{${activeStep + 1},${i + 1}}=${w.toFixed(2)}`}
              color={isPeak ? '#9A3412' : '#475569'}
              fontSize={10}
            />
            <rect x={cx - 30} y="134" width="60" height="5" rx="2.5" fill="#E2E8F0" />
            <rect
              x={cx - 30}
              y="134"
              width={Math.max(3, 60 * w)}
              height="5"
              rx="2.5"
              fill={isPeak ? '#EA580C' : '#0891B2'}
            />

            {/* Encoder State s_i */}
            <rect
              x={cx - 28}
              y="171"
              width="56"
              height="36"
              rx="7"
              fill={isPeak ? '#CFFAFE' : '#ECFEFF'}
              stroke={isPeak ? '#0E7490' : '#0891B2'}
              strokeWidth={isPeak ? 2.1 : 1.5}
            />
            <SvgMath cx={cx} cy={189} width={48} height={24} latex={`s_{${i + 1}}`} color="#0E7490" fontSize={13.5} />

            {/* Source Input Token x_i */}
            <rect x={cx - 38} y="224" width="76" height="24" rx="5" fill="#EFF6FF" stroke="#2563EB" strokeWidth="1.4" />
            <SvgMath
              cx={cx}
              cy={236}
              width={72}
              height={19}
              latex={`x_{${i + 1}}\\text{: }${preset.sourceWords[i]}`}
              color="#1E40AF"
              fontSize={9.5}
            />
          </g>
        );
      })}

      {/* Live Narrative Strip */}
      <rect x="16" y="266" width="928" height="25" rx="6" fill="#EFF6FF" stroke="#BFDBFE" strokeWidth="1.2" />
      <text x="480" y="282.5" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#1E3A8A">
        {current.note}
      </text>

      {/* Centered Play / Stop Animation Button */}
      <foreignObject x="330" y="295" width="300" height="40">
        <div className="flex h-full w-full items-center justify-center">
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className={`inline-flex items-center gap-2 rounded-md px-5 py-1.5 text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap shadow-xs ${
              isPlaying
                ? 'bg-orange-600 text-white hover:bg-orange-700'
                : 'bg-blue-600 text-white hover:bg-blue-700'
            }`}
          >
            {isPlaying ? (
              <>
                <Square className="h-3.5 w-3.5 shrink-0 fill-current" />
                <span>Stop Animation</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 shrink-0 fill-current" />
                <span>Start Flow Animation</span>
              </>
            )}
          </button>
        </div>
      </foreignObject>
    </svg>
  );
};

interface NlpPreset {
  label: string;
  sentiment: 'Positive' | 'Negative';
  posProb: number;
  negProb: number;
  logits: string;
  tokens: Array<{ text: string; id: number; mask: 0 | 1; embPreview: string }>;
}

const NLP_PRESETS: Record<'pos' | 'neg', NlpPreset> = {
  pos: {
    label: '"The film was great"',
    sentiment: 'Positive',
    posProb: 92,
    negProb: 8,
    logits: '[-0.12, +2.32]',
    tokens: [
      { text: 'The', id: 14, mask: 1, embPreview: '[0.2, -0.1, ...]' },
      { text: 'film', id: 89, mask: 1, embPreview: '[0.6, 0.4, ...]' },
      { text: 'was', id: 22, mask: 1, embPreview: '[0.1, 0.2, ...]' },
      { text: 'great', id: 512, mask: 1, embPreview: '[0.9, 0.8, ...]' },
      { text: '<PAD>', id: 0, mask: 0, embPreview: '[0.0, 0.0, 0.0]' },
    ],
  },
  neg: {
    label: '"Plot felt slow"',
    sentiment: 'Negative',
    posProb: 14,
    negProb: 86,
    logits: '[+1.98, +0.16]',
    tokens: [
      { text: 'Plot', id: 401, mask: 1, embPreview: '[0.5, 0.1, ...]' },
      { text: 'felt', id: 118, mask: 1, embPreview: '[0.3, -0.4, ...]' },
      { text: 'slow', id: 763, mask: 1, embPreview: '[-0.8, -0.7, ...]' },
      { text: '<PAD>', id: 0, mask: 0, embPreview: '[0.0, 0.0, 0.0]' },
      { text: '<PAD>', id: 0, mask: 0, embPreview: '[0.0, 0.0, 0.0]' },
    ],
  },
};

const NlpClassificationPipelineDiagram: React.FC = () => {
  const [presetKey, setPresetKey] = useState<'pos' | 'neg'>('pos');
  const [phase, setPhase] = useState(0); // 0=idle, 1=mask, 2=emb, 3=bilstm, 4=pool, 5=fc
  const [isPlaying, setIsPlaying] = useState(false);

  const preset = NLP_PRESETS[presetKey];
  const activeCount = preset.tokens.filter((t) => t.mask === 1).length;
  const padCount = preset.tokens.length - activeCount;

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setPhase((prev) => (prev >= 5 ? 1 : prev + 1));
    }, 1150);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  const togglePlay = () => {
    if (isPlaying) {
      setIsPlaying(false);
    } else {
      setPhase(1);
      setIsPlaying(true);
    }
  };

  const traceText = [
    `Ready: Switch sample sentence or click Start Flow Animation to trace TextBiLSTM.forward(ids)`,
    `Step 1 — mask = (ids != 0).float()  →  ${activeCount} non-pad tokens active, ${padCount} <PAD> zeroed`,
    `Step 2 — self.emb(ids)  →  shape (1, 5, 64), padding_idx=0 pins <PAD> rows to 0 vector`,
    `Step 3 — out, _ = self.lstm(emb)  →  BiLSTM (1, 5, 128) runs fwd + bwd over active steps`,
    `Step 4 — pooled = (out * mask).sum(1) / ${activeCount}.0  →  averages only ${activeCount} true token states`,
    `Step 5 — logits = self.fc(pooled) = ${preset.logits}  →  ${preset.sentiment} (${preset.sentiment === 'Positive' ? preset.posProb : preset.negProb}%)`,
  ][phase];

  const activeIndices = preset.tokens
    .map((t, idx) => (t.mask === 1 ? idx : -1))
    .filter((i) => i >= 0);
  const firstActiveY = 61 + activeIndices[0] * 36 + 14.5;
  const lastActiveY = 61 + activeIndices[activeIndices.length - 1] * 36 + 14.5;

  return (
    <svg
      viewBox="0 0 640 355"
      className="w-full h-auto"
      role="img"
      aria-label="TextBiLSTM Forward Code Simulation and Masked Mean Pooling Diagram"
    >
      <SharedDefs />

      {/* Header + Sentence Sample Toggle */}
      <text x="16" y="24" fontSize="12" fontWeight="700" fill="#0F172A">
        TextBiLSTM.forward(ids) Trace
      </text>

      <g
        onClick={() => {
          setPresetKey('pos');
          if (!isPlaying) setPhase(0);
        }}
        style={{ cursor: 'pointer' }}
      >
        <rect
          x="356"
          y="9"
          width="142"
          height="22"
          rx="5"
          fill={presetKey === 'pos' ? '#2563EB' : '#FFFFFF'}
          stroke={presetKey === 'pos' ? '#1D4ED8' : '#CBD5E1'}
          strokeWidth="1.2"
        />
        <text
          x="427"
          y="23.5"
          textAnchor="middle"
          fontSize="10"
          fontWeight="700"
          fill={presetKey === 'pos' ? '#FFFFFF' : '#475569'}
        >
          "The film was great"
        </text>
      </g>

      <g
        onClick={() => {
          setPresetKey('neg');
          if (!isPlaying) setPhase(0);
        }}
        style={{ cursor: 'pointer' }}
      >
        <rect
          x="504"
          y="9"
          width="122"
          height="22"
          rx="5"
          fill={presetKey === 'neg' ? '#EA580C' : '#FFFFFF'}
          stroke={presetKey === 'neg' ? '#C2410C' : '#CBD5E1'}
          strokeWidth="1.2"
        />
        <text
          x="565"
          y="23.5"
          textAnchor="middle"
          fontSize="10"
          fontWeight="700"
          fill={presetKey === 'neg' ? '#FFFFFF' : '#475569'}
        >
          "Plot felt slow"
        </text>
      </g>

      {/* Main Pipeline Container */}
      <rect x="12" y="38" width="616" height="226" rx="10" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.4" />

      {/* Stage Column Titles */}
      <text x="86" y="53" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1E40AF">
        1. ids &amp; mask
      </text>
      <text x="234" y="53" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0E7490">
        2. self.emb(ids)
      </text>
      <text x="378" y="53" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#9A3412">
        3. self.lstm (Bi)
      </text>
      <text x="547" y="53" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0F172A">
        4. Pool &amp; self.fc
      </text>

      {/* Vertical Collector Bus at x=458 merging active BiLSTM states into Masked Pool */}
      <line
        x1="458"
        y1={firstActiveY}
        x2="458"
        y2={lastActiveY}
        stroke={phase === 4 ? '#EA580C' : '#FB923C'}
        strokeWidth={phase === 4 ? 2.6 : 1.9}
      />
      <line
        x1="458"
        y1="104"
        x2="475.2"
        y2="104"
        stroke="#EA580C"
        strokeWidth={phase === 4 ? 2.6 : 2}
        markerEnd="url(#arrow-orange)"
      />

      {/* 5 Token Rows */}
      {preset.tokens.map((tok, r) => {
        const ry = 61 + r * 36;
        const cy = ry + 14.5;
        const active = tok.mask === 1;
        const hlMask = active && phase === 1;
        const hlEmb = active && phase === 2;
        const hlLstm = active && phase === 3;
        const hlPool = active && phase === 4;

        return (
          <g key={`${presetKey}-${r}`}>
            {/* Stage 1: Token ID & Mask */}
            <rect
              x="20"
              y={ry}
              width="132"
              height="29"
              rx="5"
              fill={!active ? '#F1F5F9' : hlMask ? '#DBEAFE' : '#FFFFFF'}
              stroke={!active ? '#94A3B8' : hlMask ? '#1D4ED8' : '#2563EB'}
              strokeDasharray={active ? undefined : '3 2.5'}
              strokeWidth={hlMask ? 2 : 1.4}
            />
            <text
              x="28"
              y={cy + 3.5}
              fontSize="10.5"
              fontWeight={active ? '700' : '600'}
              fill={active ? '#1E3A8A' : '#64748B'}
            >
              {tok.text} ({tok.id})
            </text>
            <rect
              x="119"
              y={ry + 5}
              width="28"
              height="19"
              rx="4"
              fill={active ? '#DCFCE7' : '#E2E8F0'}
            />
            <text
              x="133"
              y={cy + 3.5}
              textAnchor="middle"
              fontSize="9.5"
              fontWeight="700"
              fill={active ? '#166534' : '#64748B'}
            >
              m={tok.mask}
            </text>

            {/* Arrow Col 1 -> Col 2 */}
            <line
              x1="152"
              y1={cy}
              x2="180.4"
              y2={cy}
              stroke={active ? '#2563EB' : '#CBD5E1'}
              strokeWidth={hlEmb ? 2.2 : 1.5}
              markerEnd={active ? 'url(#arrow-blue)' : undefined}
            />

            {/* Stage 2: Embedding lookup */}
            <rect
              x="181"
              y={ry}
              width="106"
              height="29"
              rx="5"
              fill={!active ? '#F1F5F9' : hlEmb ? '#CFFAFE' : '#ECFEFF'}
              stroke={!active ? '#94A3B8' : hlEmb ? '#0E7490' : '#0891B2'}
              strokeDasharray={active ? undefined : '3 2.5'}
              strokeWidth={hlEmb ? 2 : 1.3}
            />
            <text
              x="234"
              y={cy + 3.5}
              textAnchor="middle"
              fontSize="9.5"
              fontWeight={active ? '600' : '500'}
              fill={active ? '#0E7490' : '#64748B'}
            >
              {tok.embPreview}
            </text>

            {/* Arrow Col 2 -> Col 3 */}
            <line
              x1="287"
              y1={cy}
              x2="314.4"
              y2={cy}
              stroke={active ? '#0891B2' : '#CBD5E1'}
              strokeWidth={hlLstm ? 2.2 : 1.5}
              markerEnd={active ? 'url(#arrow-teal)' : undefined}
            />

            {/* Stage 3: BiLSTM hidden state */}
            <rect
              x="315"
              y={ry}
              width="126"
              height="29"
              rx="5"
              fill={!active ? '#F1F5F9' : hlLstm ? '#FED7AA' : '#FFF7ED'}
              stroke={!active ? '#94A3B8' : hlLstm ? '#C2410C' : '#EA580C'}
              strokeDasharray={active ? undefined : '3 2.5'}
              strokeWidth={hlLstm ? 2 : 1.4}
            />
            {active ? (
              <SvgMath
                cx={378}
                cy={cy}
                width={120}
                height={22}
                latex={`[\\overrightarrow{h}_{${r + 1}};\\overleftarrow{h}_{${r + 1}}]`}
                color="#9A3412"
                fontSize={10.5}
              />
            ) : (
              <text x="378" y={cy + 3.5} textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#64748B">
                masked out (×0)
              </text>
            )}

            {/* Vertical BiLSTM recurrence arrows between consecutive active tokens */}
            {active && r < preset.tokens.length - 1 && preset.tokens[r + 1].mask === 1 && (
              <>
                <line x1="336" y1={ry + 29} x2="336" y2={ry + 35.5} stroke="#0891B2" strokeWidth="1.5" />
                <line x1="420" y1={ry + 35.5} x2="420" y2={ry + 29} stroke="#EA580C" strokeWidth="1.5" />
              </>
            )}

            {/* Tap to Collector Bus */}
            {active ? (
              <line
                x1="441"
                y1={cy}
                x2="458"
                y2={cy}
                stroke={hlPool ? '#EA580C' : '#FB923C'}
                strokeWidth={hlPool ? 2.4 : 1.7}
              />
            ) : (
              <line
                x1="441"
                y1={cy}
                x2="453"
                y2={cy}
                stroke="#CBD5E1"
                strokeWidth="1.3"
                strokeDasharray="3 2"
              />
            )}
          </g>
        );
      })}

      {/* Tensor Shape Footers */}
      <SvgMath cx={86} cy={252} width={120} height={18} latex="(1,\; 5)\text{ int}" color="#1E40AF" fontSize={10} />
      <SvgMath cx={234} cy={252} width={110} height={18} latex="(1,\; 5,\; 64)" color="#0E7490" fontSize={10} />
      <SvgMath cx={378} cy={252} width={120} height={18} latex="(1,\; 5,\; 128)" color="#9A3412" fontSize={10} />

      {/* Stage 4A: Masked Mean Pooling */}
      <rect
        x="476"
        y="62"
        width="142"
        height="84"
        rx="8"
        fill={phase === 4 ? '#FFEDD5' : '#FFF7ED'}
        stroke={phase === 4 ? '#C2410C' : '#EA580C'}
        strokeWidth={phase === 4 ? 2.2 : 1.7}
      />
      <text x="547" y="80" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#9A3412">
        Masked Mean Pool
      </text>
      <SvgMath
        cx={547}
        cy={106}
        width={136}
        height={32}
        latex={`\\frac{\\sum_{t=1}^{5} out_t \\cdot m_t}{${activeCount}.0}`}
        color="#9A3412"
        fontSize={11.5}
      />
      <SvgMath
        cx={547}
        cy={133}
        width={134}
        height={18}
        latex="\text{pooled: }(1,\;128)"
        color="#C2410C"
        fontSize={10}
      />

      {/* Down arrow Pool -> FC */}
      <line
        x1="547"
        y1="146"
        x2="547"
        y2="166.2"
        stroke="#EA580C"
        strokeWidth={phase === 5 ? 2.5 : 1.9}
        markerEnd="url(#arrow-orange)"
      />

      {/* Stage 4B: Linear Classifier Head */}
      <rect
        x="476"
        y="167"
        width="142"
        height="86"
        rx="8"
        fill={phase === 5 ? '#DBEAFE' : '#FFFFFF'}
        stroke={phase === 5 ? '#1D4ED8' : '#2563EB'}
        strokeWidth={phase === 5 ? 2.2 : 1.7}
      />
      <text x="547" y="184" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1E40AF">
        self.fc → Sentiment
      </text>

      {/* Pos/Neg bars */}
      <text x="485" y="203" fontSize="9.5" fontWeight="600" fill="#166534">Pos</text>
      <rect x="509" y="195" width="76" height="8" rx="4" fill="#E2E8F0" />
      <rect x="509" y="195" width={(76 * preset.posProb) / 100} height="8" rx="4" fill="#16A34A" />
      <text x="590" y="203" fontSize="9.5" fontWeight="700" fill="#166534">{preset.posProb}%</text>

      <text x="485" y="220" fontSize="9.5" fontWeight="600" fill="#9A3412">Neg</text>
      <rect x="509" y="212" width="76" height="8" rx="4" fill="#E2E8F0" />
      <rect x="509" y="212" width={(76 * preset.negProb) / 100} height="8" rx="4" fill="#EA580C" />
      <text x="590" y="220" fontSize="9.5" fontWeight="700" fill="#9A3412">{preset.negProb}%</text>

      <rect
        x="488"
        y="228"
        width="118"
        height="19"
        rx="4"
        fill={preset.sentiment === 'Positive' ? '#DCFCE7' : '#FFEDD5'}
      />
      <text
        x="547"
        y="241"
        textAnchor="middle"
        fontSize="10"
        fontWeight="700"
        fill={preset.sentiment === 'Positive' ? '#166534' : '#9A3412'}
      >
        Pred: {preset.sentiment} (1, 2)
      </text>

      {/* Live Code Execution Strip */}
      <rect x="12" y="271" width="616" height="26" rx="6" fill="#EFF6FF" stroke="#BFDBFE" strokeWidth="1.2" />
      <text x="320" y="288" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#1E3A8A">
        {traceText}
      </text>

      {/* Centered Start / Stop Flow Animation Button */}
      <foreignObject x="170" y="305" width="300" height="40">
        <div className="flex h-full w-full items-center justify-center">
          <button
            type="button"
            onClick={togglePlay}
            className={`inline-flex items-center gap-2 rounded-md px-5 py-1.5 text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap shadow-xs ${
              isPlaying
                ? 'bg-orange-600 text-white hover:bg-orange-700'
                : 'bg-blue-600 text-white hover:bg-blue-700'
            }`}
          >
            {isPlaying ? (
              <>
                <Square className="h-3.5 w-3.5 shrink-0 fill-current" />
                <span>Stop Animation</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 shrink-0 fill-current" />
                <span>Start Flow Animation</span>
              </>
            )}
          </button>
        </div>
      </foreignObject>
    </svg>
  );
};

// 6 Mel frequency rows (top=high freq, bottom=low freq) x 8 acoustic frames (10 ms hop, 25 ms window) for "speech"
const MEL_SPECTROGRAM_GRID: number[][] = [
  [0.88, 0.82, 0.14, 0.12, 0.18, 0.15, 0.72, 0.68], // 6.5-8.0 kHz (fricative /s/, /ch/)
  [0.76, 0.71, 0.22, 0.28, 0.44, 0.35, 0.81, 0.74], // 4.0-6.5 kHz
  [0.42, 0.36, 0.18, 0.62, 0.86, 0.78, 0.56, 0.48], // 2.2-4.0 kHz (F2/F3 formants)
  [0.18, 0.20, 0.15, 0.74, 0.92, 0.85, 0.39, 0.31], // 1.1-2.2 kHz
  [0.12, 0.14, 0.22, 0.84, 0.95, 0.89, 0.28, 0.22], // 0.5-1.1 kHz (F1 vowel energy)
  [0.10, 0.12, 0.32, 0.79, 0.88, 0.82, 0.24, 0.18], // 0.1-0.5 kHz (fundamental F0)
];

const MEL_BAND_LABELS = ['8 kHz', '5 kHz', '3 kHz', '1.6k', '0.8k', '0.3k'];
const CTC_FRAME_EMISSIONS = ['s', 's', 'ϵ', 'p', 'ee', 'ϵ', 'ch', 'ch'];

const SPEECH_FRAME_NOTES = [
  'Frame t = 1 (0–25 ms): High-frequency fricative energy (5–8 kHz) encodes /s/ in Log-Mel vector x₁ ∈ ℝ⁸⁰',
  'Frame t = 2 (10–35 ms): Overlapping 25 ms window reinforces /s/; CTC merges repeated "s s" without blanks',
  'Frame t = 3 (20–45 ms): Stop-closure silence dip emits CTC blank symbol "ϵ" to separate phonemes cleanly',
  'Frame t = 4 (30–55 ms): Bilabial burst across mid Mel bands triggers phoneme emission "p"',
  'Frame t = 5 (40–65 ms): Strong low-to-mid formant resonance (0.3–2.2 kHz) encodes steady vowel "ee"',
  'Frame t = 6 (50–75 ms): Transition frame emits CTC blank "ϵ" separating vowel from final affricate',
  'Frame t = 7 (60–85 ms): Broadband upper-band burst initiates final affricate "ch"',
  'Frame t = 8 (70–95 ms): Collapsed output reads "speech" directly from 800-bit/frame acoustic sequence',
];

const WAVEFORM_POINTS = (() => {
  const pts: string[] = [];
  const totalSamples = 72;
  for (let i = 0; i <= totalSamples; i++) {
    const u = i / totalSamples; // 0..1 across x=65..425
    const x = 65 + u * 360;
    // Envelope matching fricative -> silence dip -> vowel burst -> affricate
    const env =
      0.32 * Math.exp(-((u - 0.12) ** 2) / 0.012) +
      0.1 * Math.exp(-((u - 0.31) ** 2) / 0.004) +
      0.95 * Math.exp(-((u - 0.56) ** 2) / 0.016) +
      0.58 * Math.exp(-((u - 0.86) ** 2) / 0.013);
    const amp = env * 22 * Math.sin(u * Math.PI * 34);
    pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${(69 - amp).toFixed(1)}`);
  }
  return pts.join(' ');
})();

const SpeechSpectrogramRnnDiagram: React.FC = () => {
  const [archMode, setArchMode] = useState<'bilstm' | 'rnnt'>('bilstm');
  const [activeFrame, setActiveFrame] = useState(4);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setActiveFrame((prev) => (prev + 1) % 8);
    }, 1050);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  const activeSpecCx = 84 + activeFrame * 46;
  const winX = Math.max(64, Math.min(362, activeSpecCx - 31));

  return (
    <svg
      viewBox="0 0 960 338"
      className="w-full h-auto"
      role="img"
      aria-label="16 kHz Audio Sliding Window Spectrogram and Acoustic RNN CTC Alignment Diagram"
    >
      <SharedDefs />

      {/* Panel Backgrounds rendered first so bridge arrow crosses cleanly */}
      <rect x="16" y="8" width="426" height="250" rx="12" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
      <rect x="456" y="8" width="488" height="250" rx="12" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />

      {/* LEFT PANEL: Waveform + Overlapping 25 ms Window + 2D Log-Mel Spectrogram */}
      <text x="28" y="28" fontSize="12" fontWeight="700" fill="#0F172A">
        1. Audio Framing (25 ms Window / 10 ms Hop) → Log-Mel
      </text>

      {/* Waveform Sub-Plot */}
      <rect x="63" y="40" width="364" height="58" rx="6" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.2" />
      <text x="57" y="72" textAnchor="end" fontSize="9.5" fontWeight="600" fill="#475569">
        16 kHz
      </text>
      <line x1="65" y1="69" x2="425" y2="69" stroke="#E2E8F0" strokeWidth="1" />

      {/* Active Overlapping 25 ms Sliding Window Highlight */}
      <rect
        x={winX}
        y="42"
        width="62"
        height="54"
        rx="4"
        fill="#2563EB"
        fillOpacity="0.14"
        stroke="#2563EB"
        strokeWidth="1.6"
      />
      <text x={winX + 31} y="52" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#1D4ED8">
        25 ms
      </text>

      <path d={WAVEFORM_POINTS} fill="none" stroke="#0F172A" strokeWidth="1.5" strokeLinejoin="round" />

      {/* Active Window Extraction Arrow -> Spectrogram Column */}
      <line
        x1={activeSpecCx}
        y1="98"
        x2={activeSpecCx}
        y2="114.2"
        stroke="#2563EB"
        strokeWidth="2"
        markerEnd="url(#arrow-blue)"
      />
      <text x="425" y="109" textAnchor="end" fontSize="9" fontWeight="600" fill="#2563EB">
        FFT + 80 Mel bins
      </text>

      {/* 2D Log-Mel Spectrogram Heatmap (6 freq bands x 8 time frames) */}
      {MEL_SPECTROGRAM_GRID.map((row, r) => {
        const ry = 116 + r * 18;
        return (
          <g key={`mel-band-${r}`}>
            <text x="57" y={ry + 11.5} textAnchor="end" fontSize="9" fontWeight="600" fill="#475569">
              {MEL_BAND_LABELS[r]}
            </text>
            {row.map((energy, c) => {
              const cx = 63 + c * 46;
              const isColActive = c === activeFrame;
              const fill =
                energy > 0.78
                  ? '#EA580C'
                  : energy > 0.55
                  ? '#F59E0B'
                  : energy > 0.3
                  ? '#0891B2'
                  : '#7DD3FC';
              return (
                <rect
                  key={`cell-${r}-${c}`}
                  x={cx}
                  y={ry}
                  width="42"
                  height="16"
                  rx="2.5"
                  fill={fill}
                  fillOpacity={0.22 + energy * 0.78}
                  stroke={isColActive ? '#1E40AF' : 'none'}
                  strokeWidth={isColActive ? 1.1 : 0}
                  onClick={() => {
                    setIsPlaying(false);
                    setActiveFrame(c);
                  }}
                  style={{ cursor: 'pointer' }}
                />
              );
            })}
          </g>
        );
      })}

      {/* Clickable Time Frame Column Selector Overlay Border + Frame Axis */}
      <rect
        x={61 + activeFrame * 46}
        y="114"
        width="46"
        height="110"
        rx="4"
        fill="none"
        stroke="#1D4ED8"
        strokeWidth="1.9"
        pointerEvents="none"
      />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((c) => (
        <text
          key={`tf-lbl-${c}`}
          x={84 + c * 46}
          y="238"
          textAnchor="middle"
          fontSize="9.5"
          fontWeight={c === activeFrame ? '700' : '600'}
          fill={c === activeFrame ? '#1D4ED8' : '#475569'}
          onClick={() => {
            setIsPlaying(false);
            setActiveFrame(c);
          }}
          style={{ cursor: 'pointer' }}
        >
          t={c + 1}
        </text>
      ))}
      <text x="245" y="251" textAnchor="middle" fontSize="9.5" fontWeight="500" fill="#64748B">
        Click any acoustic frame column t=1..8 to inspect spectral slice X ∈ ℝᵀˣ⁸⁰
      </text>

      {/* Bridge Arrow: Log-Mel Frames -> Acoustic RNN Inputs */}
      <line
        x1="432"
        y1="198"
        x2="473"
        y2="198"
        stroke="#0891B2"
        strokeWidth="2.3"
        markerEnd="url(#arrow-teal)"
      />

      {/* RIGHT PANEL: Stacked Acoustic RNN & CTC / Streaming RNN-T Alignment */}
      <text x="468" y="28" fontSize="12" fontWeight="700" fill="#0F172A">
        2. Acoustic Encoder &amp; Frame Alignment
      </text>

      {/* Mode Toggle: BiLSTM + CTC vs Streaming RNN-T */}
      <g
        onClick={() => setArchMode('bilstm')}
        style={{ cursor: 'pointer' }}
      >
        <rect
          x="742"
          y="13"
          width="92"
          height="21"
          rx="5"
          fill={archMode === 'bilstm' ? '#EA580C' : '#FFFFFF'}
          stroke={archMode === 'bilstm' ? '#C2410C' : '#CBD5E1'}
          strokeWidth="1.2"
        />
        <text
          x="788"
          y="27"
          textAnchor="middle"
          fontSize="10"
          fontWeight="700"
          fill={archMode === 'bilstm' ? '#FFFFFF' : '#475569'}
        >
          BiLSTM + CTC
        </text>
      </g>
      <g
        onClick={() => setArchMode('rnnt')}
        style={{ cursor: 'pointer' }}
      >
        <rect
          x="838"
          y="13"
          width="94"
          height="21"
          rx="5"
          fill={archMode === 'rnnt' ? '#0891B2' : '#FFFFFF'}
          stroke={archMode === 'rnnt' ? '#0E7490' : '#CBD5E1'}
          strokeWidth="1.2"
        />
        <text
          x="885"
          y="27"
          textAnchor="middle"
          fontSize="10"
          fontWeight="700"
          fill={archMode === 'rnnt' ? '#FFFFFF' : '#475569'}
        >
          Stream RNN-T
        </text>
      </g>

      {/* Top Decoded Transcript Bar */}
      <rect x="475" y="40" width="441" height="24" rx="6" fill="#DBEAFE" stroke="#2563EB" strokeWidth="1.4" />
      <text x="695.5" y="56" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1E3A8A">
        {archMode === 'bilstm'
          ? 'CTC Collapse (remove blanks ϵ & repeats):  [ s  s  ϵ  p  ee  ϵ  ch  ch ]  →  "speech"'
          : 'Streaming RNN-T Emit (O(1) causal latency):  s  →  p  →  ee  →  ch  ("speech")'}
      </text>

      {/* Orthogonal Collector Bar from Frame Emissions -> Transcript */}
      <line x1="496" y1="71" x2="895" y2="71" stroke="#FB923C" strokeWidth="1.8" />
      <line x1="695.5" y1="71" x2="695.5" y2="65.2" stroke="#EA580C" strokeWidth="2.2" markerEnd="url(#arrow-orange)" />

      {/* 8 Frame Columns inside Right Panel */}
      {CTC_FRAME_EMISSIONS.map((sym, c) => {
        const cx = 496 + c * 57;
        const isActive = c === activeFrame;
        const isBlank = sym === 'ϵ';

        return (
          <g
            key={`rnn-col-${c}`}
            onClick={() => {
              setIsPlaying(false);
              setActiveFrame(c);
            }}
            style={{ cursor: 'pointer' }}
          >
            {/* Emission -> Collector wire */}
            <line
              x1={cx}
              y1="78"
              x2={cx}
              y2="71"
              stroke={isBlank ? '#CBD5E1' : isActive ? '#EA580C' : '#0891B2'}
              strokeWidth={isActive ? 2.2 : 1.4}
            />

            {/* Frame Emission Badge */}
            <rect
              x={cx - 21}
              y="78"
              width="42"
              height="27"
              rx="5"
              fill={isActive ? '#FFEDD5' : isBlank ? '#F1F5F9' : '#FFFFFF'}
              stroke={isActive ? '#EA580C' : isBlank ? '#CBD5E1' : '#0891B2'}
              strokeWidth={isActive ? 2 : 1.3}
            />
            <text
              x={cx}
              y="95.5"
              textAnchor="middle"
              fontSize="11.5"
              fontWeight="700"
              fill={isBlank ? '#64748B' : isActive ? '#9A3412' : '#0E7490'}
            >
              {sym}
            </text>

            {/* Stacked RNN -> Emission Arrow */}
            <line
              x1={cx}
              y1="126"
              x2={cx}
              y2="106.5"
              stroke={isActive ? '#EA580C' : '#0891B2'}
              strokeWidth={isActive ? 2.1 : 1.4}
              markerEnd={isActive ? 'url(#arrow-orange)' : 'url(#arrow-teal)'}
            />

            {/* Stacked Acoustic RNN Box h_t */}
            <rect
              x={cx - 21}
              y="126"
              width="42"
              height="38"
              rx="6"
              fill={
                isActive
                  ? archMode === 'bilstm'
                    ? '#FED7AA'
                    : '#CFFAFE'
                  : archMode === 'bilstm'
                  ? '#FFF7ED'
                  : '#ECFEFF'
              }
              stroke={archMode === 'bilstm' ? '#EA580C' : '#0891B2'}
              strokeWidth={isActive ? 2.1 : 1.5}
            />
            <SvgMath
              cx={cx}
              cy={145}
              width={38}
              height={24}
              latex={`h_{${c + 1}}`}
              color={archMode === 'bilstm' ? '#9A3412' : '#0E7490'}
              fontSize={12.5}
            />

            {/* Horizontal Recurrent Connections between frames */}
            {c < 7 && (
              <>
                <line
                  x1={cx + 21}
                  y1={archMode === 'bilstm' ? 138 : 145}
                  x2={cx + 34.5}
                  y2={archMode === 'bilstm' ? 138 : 145}
                  stroke="#0891B2"
                  strokeWidth="1.7"
                  markerEnd="url(#arrow-teal)"
                />
                {archMode === 'bilstm' && (
                  <line
                    x1={cx + 36}
                    y1="152"
                    x2={cx + 22.5}
                    y2="152"
                    stroke="#EA580C"
                    strokeWidth="1.7"
                    markerEnd="url(#arrow-orange)"
                  />
                )}
              </>
            )}

            {/* Input x_t -> Stacked RNN Arrow */}
            <line
              x1={cx}
              y1="184"
              x2={cx}
              y2="165.5"
              stroke="#2563EB"
              strokeWidth={isActive ? 2.1 : 1.5}
              markerEnd="url(#arrow-blue)"
            />

            {/* Log-Mel Feature Input Box x_t */}
            <rect
              x={cx - 21}
              y="184"
              width="42"
              height="28"
              rx="5"
              fill={isActive ? '#DBEAFE' : '#EFF6FF'}
              stroke="#2563EB"
              strokeWidth={isActive ? 2 : 1.3}
            />
            <SvgMath cx={cx} cy={198} width={38} height={20} latex={`x_{${c + 1}}`} color="#1E40AF" fontSize={12} />
          </g>
        );
      })}

      {/* Right Panel Tensor Summary Bar */}
      <rect x="475" y="222" width="441" height="26" rx="6" fill="#FFFFFF" stroke="#CBD5E1" />
      <SvgMath
        cx={695.5}
        cy={235}
        width={430}
        height={22}
        latex={
          archMode === 'bilstm'
            ? '\\text{BiLSTM: } X \\in \\mathbb{R}^{B \\times T \\times 80} \\to h \\in \\mathbb{R}^{B \\times T \\times 2d_h} \\xrightarrow{\\text{CTC}} \\text{Text}'
            : '\\text{Streaming LSTM: } O(1) \\text{ state/hop} \\to \\text{Low-latency RNN-T}'
        }
        color="#334155"
        fontSize={11}
      />

      {/* Live Narrative Strip */}
      <rect x="16" y="266" width="928" height="25" rx="6" fill="#EFF6FF" stroke="#BFDBFE" strokeWidth="1.2" />
      <text x="480" y="282.5" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#1E3A8A">
        {SPEECH_FRAME_NOTES[activeFrame]}
      </text>

      {/* Centered Play / Stop Animation Button */}
      <foreignObject x="330" y="295" width="300" height="40">
        <div className="flex h-full w-full items-center justify-center">
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className={`inline-flex items-center gap-2 rounded-md px-5 py-1.5 text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap shadow-xs ${
              isPlaying
                ? 'bg-orange-600 text-white hover:bg-orange-700'
                : 'bg-blue-600 text-white hover:bg-blue-700'
            }`}
          >
            {isPlaying ? (
              <>
                <Square className="h-3.5 w-3.5 shrink-0 fill-current" />
                <span>Stop Animation</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 shrink-0 fill-current" />
                <span>Start Flow Animation</span>
              </>
            )}
          </button>
        </div>
      </foreignObject>
    </svg>
  );
};

interface TelemetryPoint {
  t: number;
  observed: number;
  predRecon: number;
  aeRecon: number;
  predScore: number;
  aeScore: number;
  statusNote: string;
}

const ANOMALY_THRESHOLD = 6.5;

const TELEMETRY_SERIES: TelemetryPoint[] = [
  { t: 1, observed: 1.45, predRecon: 1.40, aeRecon: 1.43, predScore: 0.9, aeScore: 0.7, statusNote: 'Nominal baseline: sensor tracking learned dynamics cleanly' },
  { t: 2, observed: 2.05, predRecon: 1.98, aeRecon: 2.01, predScore: 1.1, aeScore: 0.9, statusNote: 'Nominal rise: low residual |e₂| within calibrated covariance' },
  { t: 3, observed: 2.35, predRecon: 2.29, aeRecon: 2.32, predScore: 1.0, aeScore: 0.8, statusNote: 'Peak nominal load: prediction closely matches sensor telemetry' },
  { t: 4, observed: 1.90, predRecon: 1.84, aeRecon: 1.88, predScore: 1.2, aeScore: 0.9, statusNote: 'Nominal descent: Mahalanobis score s₄ stays well below τ' },
  { t: 5, observed: 1.15, predRecon: 1.20, aeRecon: 1.17, predScore: 0.8, aeScore: 0.7, statusNote: 'Nominal trough: healthy cycle confirmed across sliding window' },
  { t: 6, observed: 0.85, predRecon: 0.92, aeRecon: 0.89, predScore: 1.3, aeScore: 1.0, statusNote: 'Nominal minimum: zero structural deviation detected' },
  { t: 7, observed: 1.30, predRecon: 1.24, aeRecon: 1.28, predScore: 1.4, aeScore: 1.1, statusNote: 'Pre-fault window: latent state remains tightly calibrated' },
  { t: 8, observed: 2.85, predRecon: 1.75, aeRecon: 1.88, predScore: 9.2, aeScore: 7.9, statusNote: 'Fault onset: abrupt sensor spike diverges from nominal curve (s₈ > τ)' },
  { t: 9, observed: 3.65, predRecon: 1.82, aeRecon: 1.96, predScore: 14.4, aeScore: 12.8, statusNote: 'Fault peak: severe residual spike triggers high-confidence anomaly alert!' },
  { t: 10, observed: 2.95, predRecon: 1.62, aeRecon: 1.78, predScore: 10.6, aeScore: 9.1, statusNote: 'Sustained drift: elevated Mahalanobis distance keeps alarm active' },
  { t: 11, observed: 1.35, predRecon: 1.18, aeRecon: 1.24, predScore: 2.4, aeScore: 1.8, statusNote: 'Post-fault recovery: residual error settles back below alarm threshold' },
  { t: 12, observed: 1.05, predRecon: 1.02, aeRecon: 1.04, predScore: 1.0, aeScore: 0.8, statusNote: 'Nominal restored: telemetry returns to learned operating manifold' },
];

const AnomalyReconstructionDiagram: React.FC = () => {
  const [archMode, setArchMode] = useState<'pred' | 'ae'>('pred');
  const [activeStep, setActiveStep] = useState(8); // Default focused cleanly on fault peak (t=9)
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setActiveStep((prev) => (prev + 1) % TELEMETRY_SERIES.length);
    }, 900);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  const current = TELEMETRY_SERIES[activeStep];
  const reconVal = archMode === 'pred' ? current.predRecon : current.aeRecon;
  const errVal = Math.abs(current.observed - reconVal);
  const scoreVal = archMode === 'pred' ? current.predScore : current.aeScore;
  const isAlert = scoreVal > ANOMALY_THRESHOLD;

  const toSignalY = (v: number) => 171 - ((v - 0.5) / 3.4) * 66;
  const toScoreY = (s: number) => 258 - Math.min(s, 16) * (44 / 16);
  const thresholdY = toScoreY(ANOMALY_THRESHOLD);

  const obsPath = TELEMETRY_SERIES.map((pt, idx) => {
    const cx = 74 + idx * 46.5;
    const y = toSignalY(pt.observed);
    return `${idx === 0 ? 'M' : 'L'} ${cx.toFixed(1)} ${y.toFixed(1)}`;
  }).join(' ');

  const reconPath = TELEMETRY_SERIES.map((pt, idx) => {
    const cx = 74 + idx * 46.5;
    const val = archMode === 'pred' ? pt.predRecon : pt.aeRecon;
    const y = toSignalY(val);
    return `${idx === 0 ? 'M' : 'L'} ${cx.toFixed(1)} ${y.toFixed(1)}`;
  }).join(' ');

  return (
    <svg
      viewBox="0 0 640 355"
      className="w-full h-auto"
      role="img"
      aria-label="Interactive Temporal Anomaly Detection Signal Reconstruction and Mahalanobis Score Diagram"
    >
      <SharedDefs />

      {/* Top Title + Mode Toggle */}
      <text x="16" y="24" fontSize="12" fontWeight="700" fill="#0F172A">
        Temporal Anomaly Detection Flow
      </text>

      <g onClick={() => setArchMode('pred')} style={{ cursor: 'pointer' }}>
        <rect
          x="374"
          y="9"
          width="118"
          height="21"
          rx="5"
          fill={archMode === 'pred' ? '#2563EB' : '#FFFFFF'}
          stroke={archMode === 'pred' ? '#1D4ED8' : '#CBD5E1'}
          strokeWidth="1.2"
        />
        <text
          x="433"
          y="23"
          textAnchor="middle"
          fontSize="10"
          fontWeight="700"
          fill={archMode === 'pred' ? '#FFFFFF' : '#475569'}
        >
          LSTM Predictor
        </text>
      </g>

      <g onClick={() => setArchMode('ae')} style={{ cursor: 'pointer' }}>
        <rect
          x="498"
          y="9"
          width="128"
          height="21"
          rx="5"
          fill={archMode === 'ae' ? '#0891B2' : '#FFFFFF'}
          stroke={archMode === 'ae' ? '#0E7490' : '#CBD5E1'}
          strokeWidth="1.2"
        />
        <text
          x="562"
          y="23"
          textAnchor="middle"
          fontSize="10"
          fontWeight="700"
          fill={archMode === 'ae' ? '#FFFFFF' : '#475569'}
        >
          Seq Autoencoder
        </text>
      </g>

      {/* Top Live 4-Stage Pipeline Strip */}
      <rect x="14" y="36" width="128" height="36" rx="7" fill="#EFF6FF" stroke="#2563EB" strokeWidth="1.6" />
      <SvgMath cx={78} cy={54} width={120} height={24} latex={`x_{${current.t}} = ${current.observed.toFixed(2)}`} color="#1E40AF" fontSize={11.5} />

      <line x1="142" y1="54" x2="160.5" y2="54" stroke="#2563EB" strokeWidth="1.9" markerEnd="url(#arrow-blue)" />

      <rect x="162" y="36" width="144" height="36" rx="7" fill="#ECFEFF" stroke="#0891B2" strokeWidth="1.6" />
      <SvgMath
        cx={234}
        cy={54}
        width={136}
        height={24}
        latex={`${archMode === 'pred' ? '\\text{Pred }' : '\\text{AE }'}\\hat{x}_{${current.t}}=${reconVal.toFixed(2)}`}
        color="#0E7490"
        fontSize={11}
      />

      <line x1="306" y1="54" x2="324.5" y2="54" stroke="#0891B2" strokeWidth="1.9" markerEnd="url(#arrow-teal)" />

      <rect
        x="326"
        y="36"
        width="136"
        height="36"
        rx="7"
        fill={isAlert ? '#FFF1F2' : '#FFF7ED'}
        stroke={isAlert ? '#E11D48' : '#EA580C'}
        strokeWidth="1.6"
      />
      <SvgMath
        cx={394}
        cy={54}
        width={128}
        height={24}
        latex={`|e_{${current.t}}| = ${errVal.toFixed(2)}`}
        color={isAlert ? '#9F1239' : '#9A3412'}
        fontSize={11.5}
      />

      <line x1="462" y1="54" x2="480.5" y2="54" stroke={isAlert ? '#E11D48' : '#EA580C'} strokeWidth="1.9" markerEnd={isAlert ? 'url(#arrow-rose)' : 'url(#arrow-orange)'} />

      <rect
        x="482"
        y="36"
        width="144"
        height="36"
        rx="7"
        fill={isAlert ? '#E11D48' : '#DCFCE7'}
        stroke={isAlert ? '#BE123C' : '#16A34A'}
        strokeWidth="1.8"
      />
      <text
        x="554"
        y="51"
        textAnchor="middle"
        fontSize="10"
        fontWeight="700"
        fill={isAlert ? '#FFFFFF' : '#166534'}
      >
        {isAlert ? 'FAULT ALERT (s > τ)' : 'NOMINAL (s ≤ τ)'}
      </text>
      <text
        x="554"
        y="64.5"
        textAnchor="middle"
        fontSize="10"
        fontWeight="700"
        fill={isAlert ? '#FFE4E6' : '#15803D'}
      >
        Score s={scoreVal.toFixed(1)} · τ={ANOMALY_THRESHOLD}
      </text>

      {/* MIDDLE PLOT: Observed Telemetry vs Nominal Prediction/Reconstruction */}
      <rect x="14" y="80" width="612" height="104" rx="10" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.4" />
      <text x="24" y="95" fontSize="10.5" fontWeight="700" fill="#0F172A">
        Sensor Telemetry vs. Learned Nominal Curve
      </text>
      <line x1="406" y1="91" x2="424" y2="91" stroke="#2563EB" strokeWidth="2.2" />
      <text x="429" y="94.5" fontSize="9.5" fontWeight="600" fill="#1E40AF">Observed xₜ</text>
      <line x1="502" y1="91" x2="520" y2="91" stroke="#0891B2" strokeWidth="2.1" strokeDasharray="4 2.5" />
      <text x="525" y="94.5" fontSize="9.5" fontWeight="600" fill="#0E7490">Expected x̂ₜ</text>

      {/* Subtle gridlines */}
      {[114, 142, 170].map((gy) => (
        <line key={`sig-g-${gy}`} x1="52" y1={gy} x2="612" y2={gy} stroke="#E2E8F0" strokeWidth="1" />
      ))}

      {/* Active step vertical beam across Middle Plot */}
      <rect
        x={74 + activeStep * 46.5 - 16}
        y="101"
        width="32"
        height="76"
        rx="4"
        fill={isAlert ? '#FFE4E6' : '#DBEAFE'}
        fillOpacity="0.65"
      />

      {/* Residual Error Gap Connectors at Anomaly Steps */}
      {TELEMETRY_SERIES.map((pt, idx) => {
        const cx = 74 + idx * 46.5;
        const rVal = archMode === 'pred' ? pt.predRecon : pt.aeRecon;
        const sVal = archMode === 'pred' ? pt.predScore : pt.aeScore;
        if (sVal <= ANOMALY_THRESHOLD) return null;
        return (
          <line
            key={`gap-${idx}`}
            x1={cx}
            y1={toSignalY(pt.observed)}
            x2={cx}
            y2={toSignalY(rVal)}
            stroke="#E11D48"
            strokeWidth="3.2"
            strokeOpacity="0.45"
          />
        );
      })}

      <path d={reconPath} fill="none" stroke="#0891B2" strokeWidth="2.1" strokeDasharray="5 3" strokeLinejoin="round" />
      <path d={obsPath} fill="none" stroke="#2563EB" strokeWidth="2.4" strokeLinejoin="round" />

      {/* Data Nodes + Click Targets */}
      {TELEMETRY_SERIES.map((pt, idx) => {
        const cx = 74 + idx * 46.5;
        const yObs = toSignalY(pt.observed);
        const yRec = toSignalY(archMode === 'pred' ? pt.predRecon : pt.aeRecon);
        const sVal = archMode === 'pred' ? pt.predScore : pt.aeScore;
        const isStepAlert = sVal > ANOMALY_THRESHOLD;
        const isSelected = idx === activeStep;
        return (
          <g
            key={`pt-${idx}`}
            onClick={() => {
              setIsPlaying(false);
              setActiveStep(idx);
            }}
            style={{ cursor: 'pointer' }}
          >
            <rect x={cx - 22} y="100" width="44" height="80" fill="transparent" />
            <circle cx={cx} cy={yRec} r={isSelected ? 4 : 2.8} fill="#FFFFFF" stroke="#0891B2" strokeWidth="1.6" />
            <circle
              cx={cx}
              cy={yObs}
              r={isSelected ? 5 : 3.4}
              fill={isStepAlert ? '#E11D48' : '#2563EB'}
              stroke="#FFFFFF"
              strokeWidth="1.3"
            />
          </g>
        );
      })}

      {/* BOTTOM PLOT: Mahalanobis Score s_t vs Threshold \tau */}
      <rect x="14" y="190" width="612" height="86" rx="10" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.4" />
      <text x="24" y="205" fontSize="10.5" fontWeight="700" fill="#0F172A">
        Mahalanobis Score sₜ
      </text>
      <text x="616" y="205" textAnchor="end" fontSize="10" fontWeight="700" fill="#BE123C">
        Threshold τ = {ANOMALY_THRESHOLD}
      </text>

      {/* Shaded Fault Zone above threshold */}
      <rect x="50" y="211" width="564" height={thresholdY - 211} fill="#FFE4E6" fillOpacity="0.45" />
      <line x1="50" y1="258" x2="614" y2="258" stroke="#CBD5E1" strokeWidth="1.2" />

      {/* Score Bars */}
      {TELEMETRY_SERIES.map((pt, idx) => {
        const cx = 74 + idx * 46.5;
        const sVal = archMode === 'pred' ? pt.predScore : pt.aeScore;
        const barTop = toScoreY(sVal);
        const barH = Math.max(3, 258 - barTop);
        const stepAlert = sVal > ANOMALY_THRESHOLD;
        const isSelected = idx === activeStep;
        return (
          <g
            key={`bar-${idx}`}
            onClick={() => {
              setIsPlaying(false);
              setActiveStep(idx);
            }}
            style={{ cursor: 'pointer' }}
          >
            <rect
              x={cx - 12}
              y={barTop}
              width="24"
              height={barH}
              rx="3"
              fill={stepAlert ? '#E11D48' : '#0891B2'}
              fillOpacity={isSelected ? 1 : 0.72}
              stroke={isSelected ? '#0F172A' : 'none'}
              strokeWidth={isSelected ? 1.5 : 0}
            />
            <text
              x={cx}
              y="270"
              textAnchor="middle"
              fontSize="9.5"
              fontWeight={isSelected ? '700' : '600'}
              fill={isSelected ? (stepAlert ? '#BE123C' : '#1D4ED8') : '#64748B'}
            >
              t={pt.t}
            </text>
          </g>
        );
      })}

      {/* Dashed Threshold Line rendered across bars */}
      <line x1="50" y1={thresholdY} x2="614" y2={thresholdY} stroke="#E11D48" strokeWidth="1.7" strokeDasharray="5 3" />

      {/* Live Telemetry Narrative Strip */}
      <rect
        x="14"
        y="281"
        width="612"
        height="25"
        rx="6"
        fill={isAlert ? '#FFF1F2' : '#EFF6FF'}
        stroke={isAlert ? '#FDA4AF' : '#BFDBFE'}
        strokeWidth="1.2"
      />
      <text
        x="320"
        y="297.5"
        textAnchor="middle"
        fontSize="10.5"
        fontWeight="600"
        fill={isAlert ? '#9F1239' : '#1E3A8A'}
      >
        Step t={current.t}: {current.statusNote}
      </text>

      {/* Centered Start / Stop Animation Button */}
      <foreignObject x="170" y="311" width="300" height="40">
        <div className="flex h-full w-full items-center justify-center">
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className={`inline-flex items-center gap-2 rounded-md px-5 py-1.5 text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap shadow-xs ${
              isPlaying
                ? 'bg-orange-600 text-white hover:bg-orange-700'
                : 'bg-blue-600 text-white hover:bg-blue-700'
            }`}
          >
            {isPlaying ? (
              <>
                <Square className="h-3.5 w-3.5 shrink-0 fill-current" />
                <span>Stop Animation</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 shrink-0 fill-current" />
                <span>Start Flow Animation</span>
              </>
            )}
          </button>
        </div>
      </foreignObject>
    </svg>
  );
};

interface ControlTick {
  t: number;
  ref: number;
  noisySensor: number;
  fusedEst: number;
  rawOut: number;
  fusedEffort: number;
  rawEffort: number;
  note: string;
}

const CONTROL_TRAJECTORY: ControlTick[] = [
  { t: 1, ref: 1.0, noisySensor: 1.38, fusedEst: 1.02, rawOut: 1.24, fusedEffort: 2.1, rawEffort: 3.4, note: 'Tick t=1: Initial equilibrium; RNN observer smooths +0.38 IMU noise spike cleanly' },
  { t: 2, ref: 1.0, noisySensor: 0.62, fusedEst: 1.00, rawOut: 0.78, fusedEffort: 2.0, rawEffort: 1.1, note: 'Tick t=2: Negative sensor jitter rejected via recurrent hidden state memory h₁' },
  { t: 3, ref: 3.2, noisySensor: 1.55, fusedEst: 1.48, rawOut: 1.50, fusedEffort: 7.4, rawEffort: 8.6, note: 'Tick t=3: Step target jumps to 3.2; controller commands strong feed-forward thrust u₃' },
  { t: 4, ref: 3.2, noisySensor: 2.68, fusedEst: 2.25, rawOut: 2.52, fusedEffort: 5.8, rawEffort: 4.1, note: 'Tick t=4: Plant accelerates upward; u₄ and noisy x₄ fuse inside GRU/LSTM cell' },
  { t: 5, ref: 3.2, noisySensor: 2.42, fusedEst: 2.86, rawOut: 2.58, fusedEffort: 3.6, rawEffort: 6.9, note: 'Tick t=5: Sensor dips sharply; raw loop over-reacts while RNN tracks true momentum' },
  { t: 6, ref: 3.2, noisySensor: 3.64, fusedEst: 3.12, rawOut: 3.55, fusedEffort: 2.4, rawEffort: 1.2, note: 'Tick t=6: Approach to setpoint; smooth RNN damping prevents actuator chatter' },
  { t: 7, ref: 3.2, noisySensor: 2.81, fusedEst: 3.19, rawOut: 2.88, fusedEffort: 2.1, rawEffort: 4.9, note: 'Tick t=7: Settling at r₇=3.2; observer estimate maintains sub-2% tracking error' },
  { t: 8, ref: 3.2, noisySensor: 3.58, fusedEst: 3.21, rawOut: 3.49, fusedEffort: 2.0, rawEffort: 1.0, note: 'Tick t=8: High-frequency sensor spike filtered cleanly without disturbing plant' },
  { t: 9, ref: 2.0, noisySensor: 2.75, fusedEst: 2.82, rawOut: 2.70, fusedEffort: 1.1, rawEffort: 0.4, note: 'Tick t=9: Downward setpoint step to 2.0 triggers controlled deceleration u₉' },
  { t: 10, ref: 2.0, noisySensor: 1.72, fusedEst: 2.24, rawOut: 1.80, fusedEffort: 1.5, rawEffort: 3.8, note: 'Tick t=10: Smooth state decay; recurrent loop estimates plant velocity accurately' },
  { t: 11, ref: 2.0, noisySensor: 2.41, fusedEst: 2.04, rawOut: 2.34, fusedEffort: 1.8, rawEffort: 0.8, note: 'Tick t=11: Converged to new target 2.0 in fixed 140 µs O(d_h²) update time' },
  { t: 12, ref: 2.0, noisySensor: 1.66, fusedEst: 2.01, rawOut: 1.76, fusedEffort: 1.9, rawEffort: 3.5, note: 'Tick t=12: Steady closed-loop regulation achieved independent of mission duration' },
];

const ControlSystemIdentificationDiagram: React.FC = () => {
  const [mode, setMode] = useState<'fusion' | 'raw'>('fusion');
  const [activeTick, setActiveTick] = useState(5);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setActiveTick((prev) => (prev + 1) % CONTROL_TRAJECTORY.length);
    }, 950);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  const current = CONTROL_TRAJECTORY[activeTick];
  const outputEst = mode === 'fusion' ? current.fusedEst : current.rawOut;
  const effort = mode === 'fusion' ? current.fusedEffort : current.rawEffort;
  const trackErr = Math.abs(current.ref - outputEst);

  const toTrackY = (v: number) => 136 - ((v - 0.3) / 3.7) * 76;
  const toEffortY = (u: number) => 228 - (Math.min(u, 9.2) / 9.2) * 52;

  const refPath = CONTROL_TRAJECTORY.map((pt, i) => {
    const cx = 516 + i * 36.5;
    const y = toTrackY(pt.ref);
    return `${i === 0 ? 'M' : 'L'} ${cx.toFixed(1)} ${y.toFixed(1)}`;
  }).join(' ');

  const sensorPath = CONTROL_TRAJECTORY.map((pt, i) => {
    const cx = 516 + i * 36.5;
    const y = toTrackY(pt.noisySensor);
    return `${i === 0 ? 'M' : 'L'} ${cx.toFixed(1)} ${y.toFixed(1)}`;
  }).join(' ');

  const outputPath = CONTROL_TRAJECTORY.map((pt, i) => {
    const cx = 516 + i * 36.5;
    const y = toTrackY(mode === 'fusion' ? pt.fusedEst : pt.rawOut);
    return `${i === 0 ? 'M' : 'L'} ${cx.toFixed(1)} ${y.toFixed(1)}`;
  }).join(' ');

  return (
    <svg
      viewBox="0 0 960 338"
      className="w-full h-auto"
      role="img"
      aria-label="Closed-Loop RNN State-Space Observer and Tracking Telemetry Plots"
    >
      <SharedDefs />

      {/* LEFT PANEL: Closed-Loop Control & Recurrent Observer Diagram */}
      <rect x="16" y="8" width="446" height="250" rx="12" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
      <text x="28" y="28" fontSize="12" fontWeight="700" fill="#0F172A">
        1. Closed-Loop RNN State Observer
      </text>

      {/* Fusion vs Raw Mode Toggle */}
      <g onClick={() => setMode('fusion')} style={{ cursor: 'pointer' }}>
        <rect
          x="276"
          y="13"
          width="86"
          height="21"
          rx="5"
          fill={mode === 'fusion' ? '#0891B2' : '#FFFFFF'}
          stroke={mode === 'fusion' ? '#0E7490' : '#CBD5E1'}
          strokeWidth="1.2"
        />
        <text
          x="319"
          y="27"
          textAnchor="middle"
          fontSize="10"
          fontWeight="700"
          fill={mode === 'fusion' ? '#FFFFFF' : '#475569'}
        >
          RNN Fusion
        </text>
      </g>
      <g onClick={() => setMode('raw')} style={{ cursor: 'pointer' }}>
        <rect
          x="366"
          y="13"
          width="84"
          height="21"
          rx="5"
          fill={mode === 'raw' ? '#EA580C' : '#FFFFFF'}
          stroke={mode === 'raw' ? '#C2410C' : '#CBD5E1'}
          strokeWidth="1.2"
        />
        <text
          x="408"
          y="27"
          textAnchor="middle"
          fontSize="10"
          fontWeight="700"
          fill={mode === 'raw' ? '#FFFFFF' : '#475569'}
        >
          Raw Sensor
        </text>
      </g>

      {/* Setpoint r_t */}
      <rect x="26" y="57" width="60" height="36" rx="7" fill="#EFF6FF" stroke="#2563EB" strokeWidth="1.6" />
      <SvgMath cx={56} cy={75} width={54} height={22} latex={`r_{${current.t}}=${current.ref.toFixed(1)}`} color="#1E40AF" fontSize={11} />
      <line x1="86" y1="75" x2="112.5" y2="75" stroke="#2563EB" strokeWidth="1.9" markerEnd="url(#arrow-blue)" />

      {/* Controller Block */}
      <rect x="114" y="51" width="104" height="48" rx="8" fill="#FFFFFF" stroke="#2563EB" strokeWidth="1.8" />
      <text x="166" y="69" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1E40AF">
        Controller
      </text>
      <SvgMath cx={166} cy={86} width={96} height={18} latex={`u_{${current.t}} = ${effort.toFixed(1)}`} color="#1E3A8A" fontSize={11} />

      {/* Controller -> Physical Plant (with tap circle for observer u_t copy) */}
      <line x1="218" y1="75" x2="266.5" y2="75" stroke="#0891B2" strokeWidth="2.1" markerEnd="url(#arrow-teal)" />
      <circle cx="242" cy="75" r="3.6" fill="#0891B2" />
      <SvgMath cx={242} cy={61} width={34} height={16} latex={`u_{${current.t}}`} color="#0E7490" fontSize={10.5} />

      {/* Tap down: u_t -> RNN Observer top-right */}
      <line x1="242" y1="75" x2="242" y2="154.5" stroke="#0891B2" strokeWidth="1.8" markerEnd="url(#arrow-teal)" />
      <text x="252" y="130" fontSize="9.5" fontWeight="700" fill="#0E7490">action</text>

      {/* Physical Plant Block */}
      <rect x="268" y="51" width="150" height="48" rx="8" fill="#FFF7ED" stroke="#EA580C" strokeWidth="1.8" />
      <text x="343" y="69" textAnchor="middle" fontSize="11" fontWeight="700" fill="#9A3412">
        Physical Plant
      </text>
      <SvgMath cx={343} cy={86} width={140} height={18} latex="s_t = f(s_{t-1}, u_t)" color="#9A3412" fontSize={10.5} />

      {/* Plant -> Noisy Sensor */}
      <line x1="362" y1="99" x2="362" y2="158.5" stroke="#2563EB" strokeWidth="1.9" markerEnd="url(#arrow-blue)" />
      <text x="370" y="130" fontSize="9.5" fontWeight="600" fill="#1E40AF">state</text>

      {/* Noisy Sensor Block */}
      <rect x="306" y="160" width="112" height="42" rx="7" fill="#EFF6FF" stroke="#2563EB" strokeWidth="1.6" />
      <text x="362" y="176" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1E40AF">
        Noisy Sensor
      </text>
      <SvgMath cx={362} cy={191} width={104} height={17} latex={`x_{${current.t}} = ${current.noisySensor.toFixed(2)}`} color="#1E3A8A" fontSize={10.5} />

      {/* Sensor -> RNN Observer / Feedback */}
      <line x1="306" y1="181" x2="267.5" y2="181" stroke="#2563EB" strokeWidth="1.9" markerEnd="url(#arrow-blue)" />

      {/* RNN Observer Block (faded if raw mode) */}
      <rect
        x="114"
        y="156"
        width="152"
        height="50"
        rx="8"
        fill={mode === 'fusion' ? '#ECFEFF' : '#F1F5F9'}
        stroke={mode === 'fusion' ? '#0891B2' : '#94A3B8'}
        strokeWidth={mode === 'fusion' ? 2.1 : 1.4}
        strokeDasharray={mode === 'fusion' ? undefined : '4 3'}
      />
      <text
        x="190"
        y="174"
        textAnchor="middle"
        fontSize="10.5"
        fontWeight="700"
        fill={mode === 'fusion' ? '#0E7490' : '#64748B'}
      >
        {mode === 'fusion' ? 'RNN / GRU Observer' : 'Observer Bypassed'}
      </text>
      <SvgMath
        cx={190}
        cy={192}
        width={144}
        height={18}
        latex={mode === 'fusion' ? `\\hat{y}_{${current.t}} = ${outputEst.toFixed(2)}` : `\\text{raw } x_{${current.t}}=${current.rawOut.toFixed(2)}`}
        color={mode === 'fusion' ? '#0E7490' : '#64748B'}
        fontSize={11}
      />

      {/* Recurrent Self-Loop h_{t-1} -> h_t on left of Observer */}
      {mode === 'fusion' && (
        <>
          <path
            d="M 114 192 L 86 192 L 86 170 L 112.5 170"
            fill="none"
            stroke="#0891B2"
            strokeWidth="1.7"
            strokeLinejoin="round"
            markerEnd="url(#arrow-teal)"
          />
          <SvgMath cx={62} cy={181} width={40} height={18} latex="h_{t-1}" color="#0E7490" fontSize={10.5} />
        </>
      )}

      {/* Observer -> Controller feedback y_hat */}
      <line x1="148" y1="156" x2="148" y2="100.5" stroke="#EA580C" strokeWidth="2.1" markerEnd="url(#arrow-orange)" />
      <SvgMath
        cx={176}
        cy={128}
        width={46}
        height={18}
        latex={mode === 'fusion' ? `\\hat{y}_{${current.t}}` : `x_{${current.t}}`}
        color="#9A3412"
        fontSize={11}
      />

      {/* Bottom Runtime Complexity Pill inside Left Panel */}
      <rect x="26" y="218" width="424" height="28" rx="6" fill="#FFFFFF" stroke="#CBD5E1" />
      <SvgMath
        cx={238}
        cy={232}
        width={412}
        height={22}
        latex={`\\text{Tracking Err: } |r - \\hat{y}|=${trackErr.toFixed(2)} \\;\\cdot\\; \\text{Latency: } 140\\,\\mu\\text{s/tick } (O(d_h^2))`}
        color="#334155"
        fontSize={11}
      />

      {/* RIGHT PANEL: Twin Control Telemetry Plots (Tracking & Actuator Effort) */}
      <rect x="474" y="8" width="470" height="250" rx="12" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
      <text x="486" y="28" fontSize="12" fontWeight="700" fill="#0F172A">
        2. Tracking Performance &amp; Actuator Effort (t = 1..12)
      </text>

      {/* Top Plot Card: Tracking & Sensor Fusion */}
      <rect x="484" y="38" width="450" height="106" rx="8" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.2" />
      <text x="494" y="52" fontSize="10" fontWeight="700" fill="#0F172A">Closed-Loop State Tracking</text>
      <line x1="654" y1="48.5" x2="670" y2="48.5" stroke="#334155" strokeWidth="1.6" strokeDasharray="3 2" />
      <text x="674" y="52" fontSize="9" fontWeight="600" fill="#334155">Ref rₜ</text>
      <circle cx="722" cy="48.5" r="2.8" fill="#60A5FA" />
      <text x="728" y="52" fontSize="9" fontWeight="600" fill="#1E40AF">Noisy xₜ</text>
      <line x1="786" y1="48.5" x2="804" y2="48.5" stroke={mode === 'fusion' ? '#0891B2' : '#EA580C'} strokeWidth="2.3" />
      <text x="808" y="52" fontSize="9" fontWeight="700" fill={mode === 'fusion' ? '#0E7490' : '#9A3412'}>
        {mode === 'fusion' ? 'RNN ŷₜ' : 'Raw Feedback'}
      </text>

      {[76, 104, 132].map((gy) => (
        <line key={`ctl-g-${gy}`} x1="504" y1={gy} x2="926" y2={gy} stroke="#F1F5F9" strokeWidth="1" />
      ))}

      {/* Vertical active tick highlight across top plot */}
      <rect
        x={516 + activeTick * 36.5 - 12}
        y="57"
        width="24"
        height="82"
        rx="4"
        fill="#DBEAFE"
        fillOpacity="0.65"
      />

      <path d={refPath} fill="none" stroke="#334155" strokeWidth="1.6" strokeDasharray="4 3" />
      <path d={sensorPath} fill="none" stroke="#93C5FD" strokeWidth="1.4" />
      <path d={outputPath} fill="none" stroke={mode === 'fusion' ? '#0891B2' : '#EA580C'} strokeWidth="2.4" strokeLinejoin="round" />

      {CONTROL_TRAJECTORY.map((pt, i) => {
        const cx = 516 + i * 36.5;
        const ySens = toTrackY(pt.noisySensor);
        const yOut = toTrackY(mode === 'fusion' ? pt.fusedEst : pt.rawOut);
        const isSel = i === activeTick;
        return (
          <g
            key={`tr-pt-${i}`}
            onClick={() => {
              setIsPlaying(false);
              setActiveTick(i);
            }}
            style={{ cursor: 'pointer' }}
          >
            <rect x={cx - 17} y="56" width="34" height="86" fill="transparent" />
            <circle cx={cx} cy={ySens} r={isSel ? 3.2 : 2.3} fill="#60A5FA" />
            <circle
              cx={cx}
              cy={yOut}
              r={isSel ? 4.6 : 3}
              fill={mode === 'fusion' ? '#0891B2' : '#EA580C'}
              stroke="#FFFFFF"
              strokeWidth="1.2"
            />
          </g>
        );
      })}

      {/* Bottom Plot Card: Actuator Effort u_t & Fixed Tick Time */}
      <rect x="484" y="152" width="450" height="96" rx="8" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.2" />
      <text x="494" y="166" fontSize="10" fontWeight="700" fill="#0F172A">
        Actuator Command uₜ ({mode === 'fusion' ? 'Smooth Damping' : 'Noisy Chattering'})
      </text>
      <text x="924" y="166" textAnchor="end" fontSize="9.5" fontWeight="700" fill="#0E7490">
        Fixed 140 µs / tick
      </text>

      <line x1="502" y1="228" x2="926" y2="228" stroke="#CBD5E1" strokeWidth="1.2" />

      {CONTROL_TRAJECTORY.map((pt, i) => {
        const cx = 516 + i * 36.5;
        const uVal = mode === 'fusion' ? pt.fusedEffort : pt.rawEffort;
        const barTop = toEffortY(uVal);
        const barH = Math.max(3, 228 - barTop);
        const isSel = i === activeTick;
        return (
          <g
            key={`eff-bar-${i}`}
            onClick={() => {
              setIsPlaying(false);
              setActiveTick(i);
            }}
            style={{ cursor: 'pointer' }}
          >
            <rect
              x={cx - 10}
              y={barTop}
              width="20"
              height={barH}
              rx="3"
              fill={mode === 'fusion' ? '#2563EB' : '#EA580C'}
              fillOpacity={isSel ? 1 : 0.68}
              stroke={isSel ? '#0F172A' : 'none'}
              strokeWidth={isSel ? 1.4 : 0}
            />
            <text
              x={cx}
              y="241"
              textAnchor="middle"
              fontSize="9"
              fontWeight={isSel ? '700' : '600'}
              fill={isSel ? '#1D4ED8' : '#64748B'}
            >
              t={pt.t}
            </text>
          </g>
        );
      })}

      {/* Live Narrative Strip */}
      <rect x="16" y="266" width="928" height="25" rx="6" fill="#EFF6FF" stroke="#BFDBFE" strokeWidth="1.2" />
      <text x="480" y="282.5" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#1E3A8A">
        {current.note}
      </text>

      {/* Centered Play / Stop Animation Button */}
      <foreignObject x="330" y="295" width="300" height="40">
        <div className="flex h-full w-full items-center justify-center">
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className={`inline-flex items-center gap-2 rounded-md px-5 py-1.5 text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap shadow-xs ${
              isPlaying
                ? 'bg-orange-600 text-white hover:bg-orange-700'
                : 'bg-blue-600 text-white hover:bg-blue-700'
            }`}
          >
            {isPlaying ? (
              <>
                <Square className="h-3.5 w-3.5 shrink-0 fill-current" />
                <span>Stop Animation</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 shrink-0 fill-current" />
                <span>Start Flow Animation</span>
              </>
            )}
          </button>
        </div>
      </foreignObject>
    </svg>
  );
};

interface SeqFamilySpec {
  id: 'rnn' | 'cnn' | 'transformer' | 'ssm';
  name: string;
  trainDepth: string;
  inferMem: string;
  pathLen: string;
  color: string;
  bg: string;
  parallelScore: number;
  horizonScore: number;
  edgeScore: number;
  curveY: [number, number, number, number]; // scaled normalized cost at T=[128, 512, 2048, 8192]
  noteByT: [string, string, string, string];
}

const SEQ_T_OPTIONS = [128, 512, 2048, 8192];

const SEQ_FAMILY_SPECS: SeqFamilySpec[] = [
  {
    id: 'rnn',
    name: 'Gated RNN (GRU / LSTM)',
    trainDepth: 'O(T) serial',
    inferMem: 'O(1) state',
    pathLen: 'O(T)',
    color: '#EA580C',
    bg: '#FFF7ED',
    parallelScore: 22,
    horizonScore: 68,
    edgeScore: 96,
    curveY: [118, 108, 95, 80],
    noteByT: [
      'Gated RNN @ T=128: Serial O(T) steps are fast on short windows; O(1) memory wins on microcontrollers',
      'Gated RNN @ T=512: Training latency grows linearly because hₜ cannot start until hₜ₋₁ finishes',
      'Gated RNN @ T=2,048: 2,048 sequential GPU barriers stall training despite O(1) streaming inference',
      'Gated RNN @ T=8,192: Fixed state capacity compresses long history; serial depth limits large-scale training',
    ],
  },
  {
    id: 'cnn',
    name: 'Temporal CNN (Dilated)',
    trainDepth: 'O(1) parallel',
    inferMem: 'O(k·L) buffer',
    pathLen: 'O(log T)',
    color: '#2563EB',
    bg: '#EFF6FF',
    parallelScore: 92,
    horizonScore: 62,
    edgeScore: 76,
    curveY: [119, 111, 98, 84],
    noteByT: [
      'Temporal CNN @ T=128: Parallel convolutions cover local windows with bounded receptive field k·L',
      'Temporal CNN @ T=512: Dilations double span exponentially with parallel GPU throughput',
      'Temporal CNN @ T=2,048: Scales linearly in T, but fixed kernel depth caps arbitrary global retrieval',
      'Temporal CNN @ T=8,192: Remains O(T) compute; requires deep dilation stacks to bridge 8k-step lags',
    ],
  },
  {
    id: 'transformer',
    name: 'Transformer (Self-Attn)',
    trainDepth: 'O(1) parallel',
    inferMem: 'O(T) KV cache',
    pathLen: 'O(1)',
    color: '#E11D48',
    bg: '#FFF1F2',
    parallelScore: 98,
    horizonScore: 97,
    edgeScore: 34,
    curveY: [114, 96, 72, 54],
    noteByT: [
      'Transformer @ T=128: O(1) path links every pair directly; tiny 16K attention matrix per head',
      'Transformer @ T=512: Ideal sweet spot — full GPU parallelism with 262K scores per head',
      'Transformer @ T=2,048: O(T²) attention reaches 4.19M entries/head; KV cache grows steadily at inference',
      'Transformer @ T=8,192: Quadratic 67.1M-entry attention matrix dominates VRAM & streaming latency',
    ],
  },
  {
    id: 'ssm',
    name: 'State-Space (S4 / Mamba)',
    trainDepth: 'O(log T) scan',
    inferMem: 'O(1) state',
    pathLen: 'O(1) scan',
    color: '#0891B2',
    bg: '#ECFEFF',
    parallelScore: 88,
    horizonScore: 91,
    edgeScore: 94,
    curveY: [120, 113, 102, 89],
    noteByT: [
      'SSM (S4/Mamba) @ T=128: Associative scan matches CNN training speed with pure O(1) state inference',
      'SSM (S4/Mamba) @ T=512: Parallel scan trains all 512 steps smoothly without sequential RNN stalls',
      'SSM (S4/Mamba) @ T=2,048: Near-linear compute avoids O(T²) explosion while maintaining fixed O(1) RAM',
      'SSM (S4/Mamba) @ T=8,192: Bridges parallel GPU training and constant-memory streaming across 8k+ tokens',
    ],
  },
];

const SequenceFamilyTradeoffsDiagram: React.FC = () => {
  const [activeIdx, setActiveIdx] = useState(0);
  const [tIdx, setTIdx] = useState(2); // Default T = 2048 so quadratic vs linear divergence stands out clearly
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % SEQ_FAMILY_SPECS.length);
    }, 1500);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  const active = SEQ_FAMILY_SPECS[activeIdx];
  const txCoords = [576, 684, 792, 900];

  return (
    <svg
      viewBox="0 0 960 338"
      className="w-full h-auto"
      role="img"
      aria-label="Sequence Model Inductive Biases and Compute Memory Scaling Comparison"
    >
      <SharedDefs />

      {/* LEFT PANEL: 4 Clickable Sequence Architecture Cards + Mini Topologies */}
      <rect x="16" y="8" width="472" height="250" rx="12" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
      <text x="28" y="28" fontSize="12" fontWeight="700" fill="#0F172A">
        1. Sequence Model Inductive Bias &amp; Complexity (Click to Inspect)
      </text>

      {SEQ_FAMILY_SPECS.map((fam, r) => {
        const ry = 38 + r * 53;
        const isSel = r === activeIdx;
        return (
          <g
            key={fam.id}
            onClick={() => {
              setIsPlaying(false);
              setActiveIdx(r);
            }}
            style={{ cursor: 'pointer' }}
          >
            <rect
              x="26"
              y={ry}
              width="452"
              height="47"
              rx="8"
              fill={isSel ? fam.bg : '#FFFFFF'}
              stroke={isSel ? fam.color : '#CBD5E1'}
              strokeWidth={isSel ? 2.1 : 1.2}
            />

            {/* Left accent strip */}
            <rect x="26" y={ry} width="6" height="47" rx="3" fill={fam.color} />

            {/* Architecture Name & Metrics */}
            <text x="41" y={ry + 19} fontSize="11.5" fontWeight="700" fill="#0F172A">
              {fam.name}
            </text>
            <text x="41" y={ry + 36} fontSize="10" fontWeight="600" fill="#475569">
              Train: {fam.trainDepth}  ·  Infer: {fam.inferMem}  ·  Path: {fam.pathLen}
            </text>

            {/* Right Mini Inductive Bias Motif (x=358..466) */}
            <rect x="358" y={ry + 6} width="110" height="35" rx="5" fill="#FFFFFF" stroke="#E2E8F0" />
            {fam.id === 'rnn' && (
              <g>
                {[0, 1, 2].map((i) => (
                  <g key={`m-rnn-${i}`}>
                    <circle cx={376 + i * 36} cy={ry + 23.5} r="7" fill={fam.bg} stroke={fam.color} strokeWidth="1.4" />
                    {i < 2 && (
                      <line
                        x1={383 + i * 36}
                        y1={ry + 23.5}
                        x2={404 + i * 36}
                        y2={ry + 23.5}
                        stroke={fam.color}
                        strokeWidth="1.6"
                        markerEnd="url(#arrow-orange)"
                      />
                    )}
                  </g>
                ))}
              </g>
            )}
            {fam.id === 'cnn' && (
              <g>
                {[0, 1, 2, 3].map((i) => (
                  <circle key={`m-cnn-b-${i}`} cx={373 + i * 26} cy={ry + 31} r="4" fill="#DBEAFE" stroke={fam.color} strokeWidth="1.2" />
                ))}
                <circle cx="412" cy={ry + 15} r="5.5" fill={fam.bg} stroke={fam.color} strokeWidth="1.5" />
                {[0, 1, 2, 3].map((i) => (
                  <line key={`m-cnn-l-${i}`} x1={373 + i * 26} y1={ry + 27} x2="412" y2={ry + 20} stroke={fam.color} strokeWidth="1.1" />
                ))}
              </g>
            )}
            {fam.id === 'transformer' && (
              <g>
                {[0, 1, 2].map((i) =>
                  [0, 1, 2].map((j) => (
                    <line
                      key={`m-tr-${i}-${j}`}
                      x1={377 + i * 35}
                      y1={ry + 31}
                      x2={377 + j * 35}
                      y2={ry + 16}
                      stroke={fam.color}
                      strokeWidth="1"
                      opacity="0.55"
                    />
                  ))
                )}
                {[0, 1, 2].map((i) => (
                  <g key={`m-tr-n-${i}`}>
                    <circle cx={377 + i * 35} cy={ry + 32} r="3.8" fill="#FFFFFF" stroke={fam.color} strokeWidth="1.3" />
                    <circle cx={377 + i * 35} cy={ry + 15} r="3.8" fill={fam.bg} stroke={fam.color} strokeWidth="1.3" />
                  </g>
                ))}
              </g>
            )}
            {fam.id === 'ssm' && (
              <g>
                {[0, 1, 2].map((i) => (
                  <g key={`m-ssm-${i}`}>
                    <rect x={368 + i * 33} y={ry + 17} width="16" height="13" rx="3" fill={fam.bg} stroke={fam.color} strokeWidth="1.3" />
                    {i < 2 && (
                      <line
                        x1={384 + i * 33}
                        y1={ry + 23.5}
                        x2={399.5 + i * 33}
                        y2={ry + 23.5}
                        stroke={fam.color}
                        strokeWidth="1.5"
                        markerEnd="url(#arrow-teal)"
                      />
                    )}
                  </g>
                ))}
              </g>
            )}
          </g>
        );
      })}

      {/* RIGHT PANEL: Scaling Curves & Capability Comparison Bars */}
      <rect x="500" y="8" width="444" height="250" rx="12" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
      <text x="512" y="28" fontSize="12" fontWeight="700" fill="#0F172A">
        2. Scaling Plots
      </text>

      {/* Sequence Length Selector Tabs T = 128..8192 */}
      {SEQ_T_OPTIONS.map((tVal, i) => {
        const bx = 684 + i * 62;
        const sel = i === tIdx;
        return (
          <g
            key={`t-opt-${tVal}`}
            onClick={() => setTIdx(i)}
            style={{ cursor: 'pointer' }}
          >
            <rect
              x={bx}
              y="13"
              width="58"
              height="21"
              rx="5"
              fill={sel ? '#0F172A' : '#FFFFFF'}
              stroke={sel ? '#0F172A' : '#CBD5E1'}
              strokeWidth="1.2"
            />
            <text
              x={bx + 29}
              y="27"
              textAnchor="middle"
              fontSize="10"
              fontWeight="700"
              fill={sel ? '#FFFFFF' : '#475569'}
            >
              T={tVal}
            </text>
          </g>
        );
      })}

      {/* Top Plot: Training / Memory Cost vs Sequence Length T */}
      <rect x="510" y="38" width="424" height="104" rx="8" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.2" />
      <text x="520" y="52" fontSize="10" fontWeight="700" fill="#0F172A">
        Compute &amp; Memory Footprint vs. Sequence Length T
      </text>

      {/* Subtle horizontal grid */}
      {[74, 98, 122].map((gy) => (
        <line key={`sc-g-${gy}`} x1="556" y1={gy} x2="914" y2={gy} stroke="#F1F5F9" strokeWidth="1" />
      ))}

      {/* Vertical active T beam */}
      <rect x={txCoords[tIdx] - 12} y="56" width="24" height="72" rx="4" fill="#EFF6FF" />

      {/* 4 Family Curves */}
      {SEQ_FAMILY_SPECS.map((fam, r) => {
        const isSel = r === activeIdx;
        const d = fam.curveY
          .map((yv, i) => `${i === 0 ? 'M' : 'L'} ${txCoords[i]} ${yv}`)
          .join(' ');
        return (
          <g key={`curve-${fam.id}`}>
            <path
              d={d}
              fill="none"
              stroke={fam.color}
              strokeWidth={isSel ? 2.8 : 1.5}
              strokeOpacity={isSel ? 1 : 0.4}
              strokeLinejoin="round"
            />
            <circle
              cx={txCoords[tIdx]}
              cy={fam.curveY[tIdx]}
              r={isSel ? 4.8 : 2.8}
              fill={fam.color}
              stroke="#FFFFFF"
              strokeWidth="1.2"
            />
          </g>
        );
      })}

      {/* Curve Labels at T=8192 right margin */}
      <text x="907" y="56" fontSize="8.5" fontWeight="700" fill="#E11D48">O(T²)</text>
      <text x="907" y="83" fontSize="8.5" fontWeight="700" fill="#EA580C">O(T)</text>

      {/* X axis T ticks */}
      {SEQ_T_OPTIONS.map((tVal, i) => (
        <text
          key={`tx-${tVal}`}
          x={txCoords[i]}
          y="137"
          textAnchor="middle"
          fontSize="9"
          fontWeight={i === tIdx ? '700' : '600'}
          fill={i === tIdx ? '#0F172A' : '#64748B'}
          onClick={() => setTIdx(i)}
          style={{ cursor: 'pointer' }}
        >
          T={tVal}
        </text>
      ))}

      {/* Bottom Plot: 3 Capability Profile Bars for Selected Architecture */}
      <rect x="510" y="149" width="424" height="99" rx="8" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.2" />
      <text x="520" y="164" fontSize="10.5" fontWeight="700" fill="#0F172A">
        Inductive Profile: {active.name}
      </text>

      {[
        { label: 'GPU Training Parallelism', pct: active.parallelScore, y: 184 },
        { label: 'Long-Context Reach', pct: active.horizonScore, y: 207 },
        { label: 'O(1) Edge / Streaming Efficiency', pct: active.edgeScore, y: 230 },
      ].map((metric) => (
        <g key={metric.label}>
          <text x="520" y={metric.y + 4} fontSize="10" fontWeight="600" fill="#334155">
            {metric.label}
          </text>
          <rect x="698" y={metric.y - 5} width="182" height="10" rx="5" fill="#E2E8F0" />
          <rect
            x="698"
            y={metric.y - 5}
            width={(182 * metric.pct) / 100}
            height="10"
            rx="5"
            fill={active.color}
          />
          <text x="888" y={metric.y + 4} fontSize="10" fontWeight="700" fill="#0F172A">
            {metric.pct}%
          </text>
        </g>
      ))}

      {/* Live Narrative Strip */}
      <rect x="16" y="266" width="928" height="25" rx="6" fill="#EFF6FF" stroke="#BFDBFE" strokeWidth="1.2" />
      <text x="480" y="282.5" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#1E3A8A">
        {active.noteByT[tIdx]}
      </text>

      {/* Centered Play / Stop Animation Button */}
      <foreignObject x="330" y="295" width="300" height="40">
        <div className="flex h-full w-full items-center justify-center">
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className={`inline-flex items-center gap-2 rounded-md px-5 py-1.5 text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap shadow-xs ${
              isPlaying
                ? 'bg-orange-600 text-white hover:bg-orange-700'
                : 'bg-blue-600 text-white hover:bg-blue-700'
            }`}
          >
            {isPlaying ? (
              <>
                <Square className="h-3.5 w-3.5 shrink-0 fill-current" />
                <span>Stop Animation</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 shrink-0 fill-current" />
                <span>Start Flow Animation</span>
              </>
            )}
          </button>
        </div>
      </foreignObject>
    </svg>
  );
};

export function renderAdvancedDiagram(id: DiagramId): React.ReactNode {
  switch (id) {
    case 'lstm-memory-overview':
    case 'lstm-gates-anatomy':
      return (
        <svg viewBox="0 0 780 304" className="w-full h-auto" role="img" aria-label="LSTM Cell State Highway and Four Gates">
          <SharedDefs />
          {/* Outer Cell Boundary */}
          <rect x="104" y="20" width="568" height="232" rx="14" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.8" />
          <text x="122" y="40" fontSize="11.5" fontWeight="700" fill="#475569">LSTM Cell (Time Step t)</text>
          <text x="654" y="40" textAnchor="end" fontSize="11" fontWeight="600" fill="#9A3412">Additive Cell-State Highway</text>

          {/* Cell State Conveyor Belt (c_{t-1} -> Forget x -> Add + -> c_t) */}
          <line x1="34" y1="72" x2="182" y2="72" stroke="#EA580C" strokeWidth="3" markerEnd="url(#arrow-orange)" />
          <line x1="215" y1="72" x2="362" y2="72" stroke="#EA580C" strokeWidth="3" markerEnd="url(#arrow-orange)" />
          <line x1="395" y1="72" x2="740" y2="72" stroke="#EA580C" strokeWidth="3" markerEnd="url(#arrow-orange)" />
          <SvgMath cx={68} cy={53} width={52} height={24} latex="c_{t-1}" color="#9A3412" fontSize={15} />
          <SvgMath cx={706} cy={53} width={44} height={24} latex="c_t" color="#9A3412" fontSize={15} />

          {/* Forget multiply (x) & Input add (+) on Cell Highway */}
          <circle cx="200" cy="72" r="15" fill="#FFF7ED" stroke="#EA580C" strokeWidth="2.2" />
          <SvgMath cx={200} cy={72} width={26} height={26} latex="\times" color="#9A3412" fontSize={15} />

          <circle cx="380" cy="72" r="15" fill="#FFF7ED" stroke="#EA580C" strokeWidth="2.2" />
          <SvgMath cx={380} cy={72} width={26} height={26} latex="+" color="#9A3412" fontSize={15} />

          {/* Input gate * candidate multiply (x) */}
          <circle cx="380" cy="120" r="13" fill="#EFF6FF" stroke="#2563EB" strokeWidth="1.8" />
          <SvgMath cx={380} cy={120} width={24} height={24} latex="\times" color="#1E40AF" fontSize={14} />
          <line x1="380" y1="107" x2="380" y2="90" stroke="#EA580C" strokeWidth="2" markerEnd="url(#arrow-orange)" />

          {/* Four Gate / Proposal Blocks */}
          {[
            { cx: 200, w: 80, latex: 'f_t\\;(\\sigma)', sub: 'Forget', color: '#EA580C' },
            { cx: 316, w: 80, latex: 'i_t\\;(\\sigma)', sub: 'Input', color: '#2563EB' },
            { cx: 444, w: 88, latex: '\\tilde{c}_t\\;(\\tanh)', sub: 'Candidate', color: '#0891B2' },
            { cx: 552, w: 78, latex: 'o_t\\;(\\sigma)', sub: 'Output', color: '#2563EB' },
          ].map((g) => (
            <g key={g.sub}>
              <rect
                x={g.cx - g.w / 2}
                y="148"
                width={g.w}
                height="46"
                rx="7"
                fill="#FFFFFF"
                stroke={g.color}
                strokeWidth="1.8"
              />
              <SvgMath cx={g.cx} cy={164} width={g.w - 4} height={22} latex={g.latex} color="#0F172A" fontSize={13} />
              <text x={g.cx} y="187" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#64748B">{g.sub}</text>
            </g>
          ))}

          {/* Orthogonal Gate Output Wiring with Aligned Arrowheads */}
          <line x1="200" y1="148" x2="200" y2="90" stroke="#EA580C" strokeWidth="2" markerEnd="url(#arrow-orange)" />
          <path
            d="M 316 148 L 316 120 L 364 120"
            fill="none"
            stroke="#2563EB"
            strokeWidth="2"
            strokeLinejoin="round"
            markerEnd="url(#arrow-blue)"
          />
          <path
            d="M 444 148 L 444 120 L 396 120"
            fill="none"
            stroke="#0891B2"
            strokeWidth="2"
            strokeLinejoin="round"
            markerEnd="url(#arrow-teal)"
          />

          {/* Output Readout Branch: c_t -> tanh -> x <- o_t -> h_t */}
          <circle cx="630" cy="72" r="4" fill="#EA580C" />
          <line x1="630" y1="72" x2="630" y2="94" stroke="#EA580C" strokeWidth="2" markerEnd="url(#arrow-orange)" />
          <rect x="602" y="96" width="56" height="26" rx="6" fill="#FFF7ED" stroke="#EA580C" strokeWidth="1.8" />
          <SvgMath cx={630} cy={109} width={52} height={22} latex="\tanh" color="#9A3412" fontSize={12.5} />
          <line x1="630" y1="122" x2="630" y2="154" stroke="#EA580C" strokeWidth="2" markerEnd="url(#arrow-orange)" />

          <circle cx="630" cy="171" r="14" fill="#ECFEFF" stroke="#0891B2" strokeWidth="2" />
          <SvgMath cx={630} cy={171} width={24} height={24} latex="\times" color="#0E7490" fontSize={14} />
          <line x1="591" y1="171" x2="613" y2="171" stroke="#2563EB" strokeWidth="2" markerEnd="url(#arrow-blue)" />

          {/* h_t Output */}
          <line x1="644" y1="171" x2="740" y2="171" stroke="#0891B2" strokeWidth="2.8" markerEnd="url(#arrow-teal)" />
          <SvgMath cx={706} cy={152} width={44} height={24} latex="h_t" color="#0E7490" fontSize={15} />

          {/* Dual Input Entry (h_{t-1} from left + x_t from below) -> Concatenation Bus */}
          <line x1="34" y1="218" x2="128" y2="218" stroke="#0891B2" strokeWidth="2.4" markerEnd="url(#arrow-teal)" />
          <SvgMath cx={68} cy={199} width={52} height={24} latex="h_{t-1}" color="#0E7490" fontSize={15} />

          <rect x="114" y="270" width="44" height="24" rx="6" fill="#EFF6FF" stroke="#2563EB" strokeWidth="1.6" />
          <SvgMath cx={136} cy={282} width={40} height={20} latex="x_t" color="#1E40AF" fontSize={13.5} />
          <line x1="136" y1="270" x2="136" y2="226" stroke="#2563EB" strokeWidth="2.2" markerEnd="url(#arrow-blue)" />

          <line x1="136" y1="218" x2="552" y2="218" stroke="#334155" strokeWidth="2.2" />
          <circle cx="136" cy="218" r="5.5" fill="#0F172A" />

          <rect x="216" y="224" width="84" height="20" rx="5" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.2" />
          <SvgMath cx={258} cy={234} width={80} height={18} latex="[h_{t-1},\; x_t]" color="#334155" fontSize={11} />

          {[200, 316, 444, 552].map((gx) => (
            <line key={gx} x1={gx} y1="218" x2={gx} y2="196" stroke="#334155" strokeWidth="1.8" markerEnd="url(#arrow-navy)" />
          ))}
        </svg>
      );

    case 'lstm-constant-error-carousel':
      return (
        <svg viewBox="0 0 640 355" className="w-full h-auto" role="img" aria-label="LSTM Constant Error Carousel Backward Gradient Highway vs Vanilla RNN Decay">
          <SharedDefs />
          {/* TOP PANEL: LSTM Constant Error Carousel */}
          <rect x="14" y="14" width="612" height="202" rx="12" fill="#FFF7ED" fillOpacity="0.45" stroke="#FDBA74" strokeWidth="1.6" />
          <text x="30" y="36" fontSize="12.5" fontWeight="700" fill="#9A3412">
            LSTM Constant Error Carousel (Direct Cell Highway)
          </text>
          <text x="610" y="36" textAnchor="end" fontSize="11.5" fontWeight="600" fill="#EA580C">
            f_j ≈ 0.98 → No W_hh / tanh′ Shrinkage
          </text>

          {/* Forward Highway Links + Forget Gate Nodes */}
          {[74, 232, 390].map((cx, i) => {
            const mx = cx + 79;
            const label = ['f_{t-2}', 'f_{t-1}', 'f_t'][i];
            const bLabel = ['\\operatorname{diag}(f_{t-2})', '\\operatorname{diag}(f_{t-1})', '\\operatorname{diag}(f_t)'][i];
            return (
              <g key={cx}>
                {/* Forward orange conveyor segments */}
                <line x1={cx + 38} y1="85" x2={mx - 14} y2="85" stroke="#EA580C" strokeWidth="2.8" markerEnd="url(#arrow-orange)" />
                <circle cx={mx} cy="85" r="12" fill="#FFFFFF" stroke="#EA580C" strokeWidth="1.8" />
                <SvgMath cx={mx} cy={85} width={22} height={22} latex="\times" color="#9A3412" fontSize={13.5} />
                <line x1={mx + 12} y1="85" x2={cx + 118} y2="85" stroke="#EA580C" strokeWidth="2.8" markerEnd="url(#arrow-orange)" />

                {/* Gate factor pill above */}
                <SvgMath cx={mx} cy={58} width={52} height={18} latex={label} color="#9A3412" fontSize={12.5} />

                {/* Backward Crimson Gradient Arrow along y=154 (Right to Left) */}
                <line x1={cx + 119} y1="154" x2={cx + 41} y2="154" stroke="#E11D48" strokeWidth="2.5" strokeDasharray="6 3" markerEnd="url(#arrow-rose)" />
                <rect x={mx - 42} y="118" width="84" height="20" rx="5" fill="#FFF1F2" stroke="#FDA4AF" strokeWidth="1.1" />
                <SvgMath cx={mx} cy={128} width={80} height={18} latex={bLabel} color="#BE123C" fontSize={11} />
              </g>
            );
          })}

          {/* Cell State Boxes & Gradient Tap Badges */}
          {[
            { cx: 74, cLatex: 'c_{t-3}', gLatex: '\\nabla_{c_{t-3}} L' },
            { cx: 232, cLatex: 'c_{t-2}', gLatex: '\\nabla_{c_{t-2}} L' },
            { cx: 390, cLatex: 'c_{t-1}', gLatex: '\\nabla_{c_{t-1}} L' },
            { cx: 548, cLatex: 'c_t', gLatex: '\\nabla_{c_t} L' },
          ].map((node, idx) => (
            <g key={node.cLatex}>
              <rect x={node.cx - 38} y="64" width="76" height="42" rx="8" fill="#FFFFFF" stroke="#EA580C" strokeWidth="2" />
              <SvgMath cx={node.cx} cy={85} width={68} height={28} latex={node.cLatex} color="#9A3412" fontSize={15} />

              {idx === 3 && (
                <line x1={node.cx} y1="106" x2={node.cx} y2="139" stroke="#E11D48" strokeWidth="2" markerEnd="url(#arrow-rose)" />
              )}

              <rect
                x={node.cx - 39}
                y="141"
                width="78"
                height="26"
                rx="6"
                fill="#FFFFFF"
                stroke="#E11D48"
                strokeWidth="1.6"
              />
              <SvgMath cx={node.cx} cy={154} width={74} height={22} latex={node.gLatex} color="#9F1239" fontSize={12.5} />
            </g>
          ))}

          {/* CEC Summary Strip */}
          <rect x="30" y="177" width="580" height="31" rx="6" fill="#FFFFFF" stroke="#FDBA74" />
          <SvgMath
            cx={320}
            cy={192.5}
            width={568}
            height={27}
            latex="\frac{\partial c_t}{\partial c_k} \approx \prod_{j=k+1}^{t} \operatorname{diag}(f_j) \approx 0.98^{40} = 0.446 \quad (\text{strong long-range gradient})"
            color="#9A3412"
            fontSize={12.5}
          />

          {/* BOTTOM PANEL: Contrast Vanilla tanh RNN Exponential Decay */}
          <rect x="14" y="226" width="612" height="116" rx="12" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.6" />
          <text x="30" y="247" fontSize="12" fontWeight="700" fill="#334155">
            Contrast: Vanilla tanh RNN Chain (Repeated W_hhᵀ · tanh′ Shrinkage)
          </text>
          <text x="610" y="247" textAnchor="end" fontSize="11.5" fontWeight="700" fill="#E11D48">
            0.75⁴⁰ = 1.01 × 10⁻⁵ (Vanished)
          </text>

          {[74, 232, 390].map((cx) => {
            const mx = cx + 79;
            return (
              <g key={`rnn-${cx}`}>
                <line x1={cx + 122} y1="277" x2={cx + 38} y2="277" stroke="#E11D48" strokeWidth="1.9" strokeDasharray="4 3" markerEnd="url(#arrow-rose)" />
                <SvgMath cx={mx} cy={297} width={96} height={18} latex="W_{hh}^\top \tanh'" color="#64748B" fontSize={10.5} />
              </g>
            );
          })}

          {[
            { cx: 74, latex: 'h_{t-3}', op: 0.42, barW: 32, pct: '0.75³ = 42%' },
            { cx: 232, latex: 'h_{t-2}', op: 0.56, barW: 44, pct: '0.75² = 56%' },
            { cx: 390, latex: 'h_{t-1}', op: 0.75, barW: 58, pct: '0.75¹ = 75%' },
            { cx: 548, latex: 'h_t', op: 1.0, barW: 76, pct: '100% @ t' },
          ].map((node) => (
            <g key={node.latex}>
              <rect
                x={node.cx - 36}
                y="261"
                width="72"
                height="32"
                rx="7"
                fill="#FFFFFF"
                stroke="#64748B"
                strokeWidth="1.6"
                strokeOpacity={node.op}
              />
              <SvgMath cx={node.cx} cy={277} width={64} height={24} latex={node.latex} color="#334155" fontSize={14} />

              {/* Decaying gradient strength meter */}
              <rect x={node.cx - 38} y="314" width="76" height="8" rx="4" fill="#FFE4E6" />
              <rect x={node.cx - 38} y="314" width={node.barW} height="8" rx="4" fill="#E11D48" opacity={node.op} />
              <text x={node.cx} y="335" textAnchor="middle" fontSize="10" fontWeight="600" fill="#9F1239">
                {node.pct}
              </text>
            </g>
          ))}
        </svg>
      );

    case 'gru-gates-anatomy':
      return (
        <svg viewBox="0 0 680 265" className="w-full h-auto" role="img" aria-label="GRU Reset and Update Gate Architecture">
          <SharedDefs />
          <rect x="95" y="26" width="485" height="196" rx="14" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.6" />
          <text x="115" y="46" fontSize="11" fontWeight="700" fill="#475569">Gated Recurrent Unit (GRU)</text>

          {/* h_{t-1} top path */}
          <line x1="25" y1="80" x2="644" y2="80" stroke="#0891B2" strokeWidth="2.8" markerEnd="url(#arrow-teal)" />
          <SvgMath cx={48} cy={64} width={44} height={22} latex="h_{t-1}" color="#0E7490" fontSize={12.5} />
          <SvgMath cx={644} cy={64} width={36} height={22} latex="h_t" color="#0E7490" fontSize={12.5} />

          {/* (1 - z_t) multiplier */}
          <circle cx="290" cy="80" r="14" fill="#FFF7ED" stroke="#EA580C" strokeWidth="1.8" />
          <SvgMath cx={290} cy={80} width={24} height={24} latex="\times" color="#9A3412" fontSize={13} />
          <rect x="256" y="104" width="68" height="24" rx="5" fill="#FFF7ED" stroke="#EA580C" />
          <SvgMath cx={290} cy={116} width={64} height={20} latex="1 - z_t" color="#9A3412" fontSize={11} />
          <line x1="290" y1="104" x2="290" y2="96" stroke="#EA580C" strokeWidth="1.5" />

          {/* Final convex blend + */}
          <circle cx="515" cy="80" r="15" fill="#FFF7ED" stroke="#EA580C" strokeWidth="2" />
          <SvgMath cx={515} cy={80} width={24} height={24} latex="+" color="#9A3412" fontSize={14} />

          {/* Reset gate r_t, Update gate z_t, Candidate h_tilde */}
          <rect x="135" y="156" width="84" height="40" rx="6" fill="#FFFFFF" stroke="#0891B2" strokeWidth="1.6" />
          <SvgMath cx={177} cy={169} width={80} height={22} latex="r_t\;(\sigma)" color="#0E7490" fontSize={11.5} />
          <text x="177" y="189" textAnchor="middle" fontSize="9.5" fill="#64748B">Reset Gate</text>

          <rect x="248" y="156" width="84" height="40" rx="6" fill="#FFFFFF" stroke="#EA580C" strokeWidth="1.6" />
          <SvgMath cx={290} cy={169} width={80} height={22} latex="z_t\;(\sigma)" color="#9A3412" fontSize={11.5} />
          <text x="290" y="189" textAnchor="middle" fontSize="9.5" fill="#64748B">Update Gate</text>

          <rect x="374" y="156" width="96" height="40" rx="6" fill="#FFFFFF" stroke="#2563EB" strokeWidth="1.6" />
          <SvgMath cx={422} cy={169} width={92} height={22} latex="\tilde{h}_t\;(\tanh)" color="#1E40AF" fontSize={11.5} />
          <text x="422" y="189" textAnchor="middle" fontSize="9.5" fill="#64748B">Candidate</text>

          {/* z_t * h_tilde */}
          <circle cx="515" cy="134" r="13" fill="#EFF6FF" stroke="#2563EB" strokeWidth="1.6" />
          <SvgMath cx={515} cy={134} width={22} height={22} latex="\times" color="#1E40AF" fontSize={13} />
          <line x1="290" y1="156" x2="290" y2="128" stroke="#EA580C" strokeWidth="1.5" />
          <line x1="332" y1="176" x2="500" y2="138" stroke="#EA580C" strokeWidth="1.4" />
          <line x1="470" y1="176" x2="504" y2="144" stroke="#2563EB" strokeWidth="1.5" />
          <line x1="515" y1="121" x2="515" y2="98" stroke="#EA580C" strokeWidth="1.8" markerEnd="url(#arrow-orange)" />

          {/* Input bus */}
          <line x1="25" y1="238" x2="430" y2="238" stroke="#2563EB" strokeWidth="2" />
          <SvgMath cx={48} cy={252} width={36} height={22} latex="x_t" color="#1E40AF" fontSize={12} />
          {[177, 290, 422].map((gx) => (
            <line key={gx} x1={gx} y1="238" x2={gx} y2="200" stroke="#2563EB" strokeWidth="1.4" markerEnd="url(#arrow-blue)" />
          ))}
        </svg>
      );

    case 'rnn-lstm-gru-comparison':
      return <RnnGruLstmComparisonDiagram />;

    case 'architecture-tradeoffs-radar':
      return <SequenceFamilyTradeoffsDiagram />;

    case 'parameter-scaling-chart':
      return (
        <svg viewBox="0 0 680 260" className="w-full h-auto" role="img" aria-label="RNN vs LSTM vs GRU Parameter and Gate Comparison">
          {[
            {
              name: 'Vanilla RNN',
              subLatex: '0\\text{ gates} \\cdot h_t\\text{ only}',
              paramsLatex: '1 \\times (d_h d_x + d_h^2)',
              w: 95,
              color: '#64748B',
            },
            {
              name: 'GRU',
              subLatex: '2\\text{ gates }(z, r) \\cdot h_t\\text{ only}',
              paramsLatex: '3 \\times (d_h d_x + d_h^2)',
              w: 270,
              color: '#0891B2',
            },
            {
              name: 'LSTM',
              subLatex: '3\\text{ gates} + c_t \\cdot c_t, h_t',
              paramsLatex: '4 \\times (d_h d_x + d_h^2)',
              w: 350,
              color: '#EA580C',
            },
          ].map((row, idx) => {
            const ry = 42 + idx * 72;
            return (
              <g key={row.name}>
                <rect x="24" y={ry} width="632" height="54" rx="8" fill="#F8FAFC" stroke="#CBD5E1" />
                <text x="42" y={ry + 22} fontSize="13" fontWeight="700" fill="#0F172A">{row.name}</text>
                <SvgMath cx={42} cy={ry + 39} width={190} height={22} latex={row.subLatex} color="#475569" fontSize={11} align="left" />
                <rect x="235" y={ry + 16} width={row.w} height="22" rx="4" fill={row.color} opacity="0.88" />
                <SvgMath cx={245 + row.w} cy={ry + 27} width={155} height={24} latex={row.paramsLatex} color="#0F172A" fontSize={11} align="left" />
              </g>
            );
          })}
        </svg>
      );

    case 'bidirectional-rnn':
      return (
        <svg viewBox="0 0 640 355" className="w-full h-auto" role="img" aria-label="Bidirectional RNN Forward and Backward Hidden Layers">
          <SharedDefs />
          {/* Background Forward / Backward Layer Bands */}
          <rect x="14" y="88" width="612" height="66" rx="10" fill="#FFF7ED" fillOpacity="0.45" stroke="#FED7AA" strokeWidth="1.3" />
          <text x="45" y="117" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#9A3412">
            Bwd
          </text>
          <text x="45" y="132" textAnchor="middle" fontSize="10" fontWeight="600" fill="#EA580C">
            T → 1
          </text>

          <rect x="14" y="168" width="612" height="66" rx="10" fill="#ECFEFF" fillOpacity="0.5" stroke="#A5F3FC" strokeWidth="1.3" />
          <text x="45" y="197" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0E7490">
            Fwd
          </text>
          <text x="45" y="212" textAnchor="middle" fontSize="10" fontWeight="600" fill="#0891B2">
            1 → T
          </text>

          {[0, 1, 2, 3].map((i) => {
            const cx = 128 + i * 138;
            return (
              <g key={i}>
                {/* Vertical Non-Overlapping Bypass Wires (drawn before boxes) */}
                {/* Input x_t -> Forward bottom */}
                <line x1={cx} y1="254" x2={cx} y2="224" stroke="#2563EB" strokeWidth="1.8" markerEnd="url(#arrow-blue)" />

                {/* Input x_t -> Left Bypass -> Backward bottom */}
                <path
                  d={`M ${cx - 18} 254 L ${cx - 44} 242 L ${cx - 44} 159 L ${cx - 18} 159 L ${cx - 18} 145`}
                  fill="none"
                  stroke="#2563EB"
                  strokeWidth="1.6"
                  strokeDasharray="4 2.5"
                  strokeLinejoin="round"
                  markerEnd="url(#arrow-blue)"
                />

                {/* Forward top -> Right Bypass -> Concatenated y_t */}
                <path
                  d={`M ${cx + 18} 180 L ${cx + 18} 162 L ${cx + 44} 162 L ${cx + 44} 68`}
                  fill="none"
                  stroke="#0891B2"
                  strokeWidth="1.9"
                  strokeLinejoin="round"
                  markerEnd="url(#arrow-teal)"
                />

                {/* Backward top -> Concatenated y_t */}
                <line x1={cx - 16} y1="101" x2={cx - 16} y2="68" stroke="#EA580C" strokeWidth="1.9" markerEnd="url(#arrow-orange)" />

                {/* Concatenated Output Block y_t [2d_h] */}
                <rect x={cx - 50} y="24" width="100" height="42" rx="8" fill="#EFF6FF" stroke="#2563EB" strokeWidth="1.8" />
                <SvgMath cx={cx} cy={45} width={94} height={26} latex={`y_{${i + 1}}\\,[2d_h]`} color="#1E40AF" fontSize={13.5} />

                {/* Backward Hidden Block */}
                <rect x={cx - 34} y="101" width="68" height="42" rx="8" fill="#FFFFFF" stroke="#EA580C" strokeWidth="1.9" />
                <SvgMath cx={cx} cy={122} width={60} height={28} latex={`\\overleftarrow{h}_{${i + 1}}`} color="#9A3412" fontSize={15} />

                {/* Forward Hidden Block */}
                <rect x={cx - 34} y="180" width="68" height="42" rx="8" fill="#FFFFFF" stroke="#0891B2" strokeWidth="1.9" />
                <SvgMath cx={cx} cy={201} width={60} height={28} latex={`\\overrightarrow{h}_{${i + 1}}`} color="#0E7490" fontSize={15} />

                {/* Input Block */}
                <rect x={cx - 30} y="254" width="60" height="36" rx="7" fill="#EFF6FF" stroke="#2563EB" strokeWidth="1.7" />
                <SvgMath cx={cx} cy={272} width={52} height={24} latex={`x_{${i + 1}}`} color="#1E40AF" fontSize={14} />

                {/* Horizontal Forward (left -> right) & Backward (right -> left) Temporal Arrows */}
                {i < 3 && (
                  <>
                    <line
                      x1={cx + 34}
                      y1="201"
                      x2={cx + 101}
                      y2="201"
                      stroke="#0891B2"
                      strokeWidth="2.4"
                      markerEnd="url(#arrow-teal)"
                    />
                    <line
                      x1={cx + 104}
                      y1="122"
                      x2={cx + 37}
                      y2="122"
                      stroke="#EA580C"
                      strokeWidth="2.4"
                      markerEnd="url(#arrow-orange)"
                    />
                  </>
                )}
              </g>
            );
          })}

          {/* Bottom Concatenation Summary Strip */}
          <rect x="14" y="306" width="612" height="36" rx="8" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.4" />
          <SvgMath
            cx={320}
            cy={324}
            width={598}
            height={26}
            latex="h_t = [\overrightarrow{h}_t;\; \overleftarrow{h}_t] \in \mathbb{R}^{2d_h} \qquad (\text{Non-causal fusion of past } x_{1:t} \text{ and future } x_{t:T})"
            color="#0F172A"
            fontSize={12.5}
          />
        </svg>
      );

    case 'encoder-decoder-bridge':
      return <EncoderDecoderFlowDiagram />;

    case 'seq2seq-teacher-forcing':
      return <Seq2SeqTeacherForcingDiagram />;

    case 'attention-intuition':
      return <AttentionConceptDiagram />;

    case 'attention-alignment-matrix':
      return <AttentionAlignmentMatrixDiagram />;

    case 'attention-math-flow':
      return (
        <svg viewBox="0 0 680 265" className="w-full h-auto" role="img" aria-label="Dynamic Attention Scoring and Context Vector Flow">
          <SharedDefs />
          {/* Horizontal collector bus entering c_t bottom cleanly */}
          <line x1="90" y1="138" x2="420" y2="138" stroke="#FB923C" strokeWidth="2" />
          <line x1="255" y1="138" x2="255" y2="127" stroke="#EA580C" strokeWidth="2.2" markerEnd="url(#arrow-orange)" />

          {/* Encoder states */}
          {[0, 1, 2, 3].map((i) => {
            const ex = 90 + i * 110;
            const weights = [0.08, 0.64, 0.21, 0.07];
            return (
              <g key={i}>
                <rect x={ex - 28} y="196" width="56" height="36" rx="6" fill="#ECFEFF" stroke="#0891B2" strokeWidth="1.6" />
                <SvgMath cx={ex} cy={214} width={52} height={28} latex={`s_{${i + 1}}`} color="#0E7490" fontSize={12} />
                {i < 3 && (
                  <line x1={ex + 28} y1="214" x2={ex + 79} y2="214" stroke="#0891B2" strokeWidth="1.8" markerEnd="url(#arrow-teal)" />
                )}
                <line x1={ex} y1="196" x2={ex} y2="173" stroke="#0891B2" strokeWidth={1.3 + weights[i] * 2.8} markerEnd="url(#arrow-teal)" />
                <rect x={ex - 28} y="148" width="56" height="22" rx="4" fill="#FFFFFF" stroke="#CBD5E1" />
                <SvgMath cx={ex} cy={159} width={54} height={20} latex={`\\alpha = ${weights[i].toFixed(2)}`} color="#0F172A" fontSize={10} />
                <line x1={ex} y1="148" x2={ex} y2="138" stroke="#EA580C" strokeWidth={1.2 + weights[i] * 2.8} />
              </g>
            );
          })}

          {/* Context sum */}
          <rect x="195" y="86" width="120" height="38" rx="8" fill="#FFF7ED" stroke="#EA580C" strokeWidth="2" />
          <SvgMath cx={255} cy={105} width={114} height={30} latex="c_t = \sum_i \alpha_i s_i" color="#9A3412" fontSize={11.5} />

          {/* Decoder step */}
          <rect x="372" y="86" width="96" height="38" rx="8" fill="#EFF6FF" stroke="#2563EB" strokeWidth="1.8" />
          <SvgMath cx={420} cy={105} width={90} height={28} latex="h_t \to y_t" color="#1E40AF" fontSize={12} />
          <line x1="315" y1="105" x2="369" y2="105" stroke="#EA580C" strokeWidth="2" markerEnd="url(#arrow-orange)" />

          {/* Mini Alignment Matrix on right */}
          <SvgMath cx={565} cy={36} width={140} height={24} latex="\text{Alignment } \alpha_{t,i}" color="#0F172A" fontSize={11.5} />
          {[0, 1, 2, 3].map((r) =>
            [0, 1, 2, 3].map((c) => {
              const val = r === c ? 0.78 : Math.abs(r - c) === 1 ? 0.16 : 0.04;
              return (
                <rect
                  key={`${r}-${c}`}
                  x={505 + c * 30}
                  y={54 + r * 30}
                  width="28"
                  height="28"
                  rx="3"
                  fill="#0891B2"
                  opacity={0.12 + val * 0.85}
                />
              );
            })
          )}
          <SvgMath cx={565} cy={192} width={110} height={22} latex="\text{Source } i \to" color="#64748B" fontSize={10.5} />
        </svg>
      );

    case 'rnn-to-transformer':
      return (
        <svg viewBox="0 0 640 355" className="w-full h-auto" role="img" aria-label="Sequential RNN vs Parallel Transformer Self-Attention">
          <SharedDefs />
          <defs>
            <marker id="arrow-teal-soft" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#0891B2" fillOpacity="0.65" />
            </marker>
          </defs>

          {/* TOP PANEL: Sequential RNN O(T) */}
          <rect x="14" y="12" width="612" height="154" rx="11" fill="#FFF7ED" fillOpacity="0.65" stroke="#FDBA74" strokeWidth="1.5" />
          <text x="28" y="33" fontSize="12" fontWeight="700" fill="#9A3412">
            1. Recurrent Neural Network — Sequential O(T) Path
          </text>
          <text x="612" y="33" textAnchor="end" fontSize="11" fontWeight="600" fill="#EA580C">
            Step t waits for hₜ₋₁
          </text>

          {[0, 1, 2, 3].map((i) => {
            const cx = 92 + i * 150;
            return (
              <g key={`seq-${i}`}>
                {/* Input x_i -> Hidden h_i (tip kisses y=84 border) */}
                <line x1={cx} y1="104" x2={cx} y2="85.5" stroke="#2563EB" strokeWidth="1.9" markerEnd="url(#arrow-blue)" />

                {/* Temporal link h_i -> h_{i+1} (tip kisses x=cx+116 border) */}
                {i < 3 && (
                  <line
                    x1={cx + 34}
                    y1="66"
                    x2={cx + 114.5}
                    y2="66"
                    stroke="#0891B2"
                    strokeWidth="2.3"
                    markerEnd="url(#arrow-teal)"
                  />
                )}

                <rect x={cx - 34} y="48" width="68" height="36" rx="7" fill="#FFFFFF" stroke="#EA580C" strokeWidth="1.8" />
                <SvgMath cx={cx} cy={66} width={60} height={26} latex={`h_{${i + 1}}`} color="#9A3412" fontSize={14} />

                <rect x={cx - 30} y="104" width="60" height="27" rx="6" fill="#EFF6FF" stroke="#2563EB" strokeWidth="1.5" />
                <SvgMath cx={cx} cy={117.5} width={52} height={20} latex={`x_{${i + 1}}`} color="#1E40AF" fontSize={12.5} />
              </g>
            );
          })}

          <rect x="28" y="138" width="584" height="21" rx="5" fill="#FFFFFF" stroke="#FED7AA" />
          <SvgMath
            cx={320}
            cy={148.5}
            width={570}
            height={19}
            latex="\text{Path } x_1 \to h_T \text{ takes } O(T) \text{ serial hops} \;\cdot\; \text{Inference memory: } O(1)"
            color="#9A3412"
            fontSize={11}
          />

          {/* BOTTOM PANEL: Parallel Transformer Self-Attention O(1) */}
          <rect x="14" y="176" width="612" height="167" rx="11" fill="#EFF6FF" fillOpacity="0.7" stroke="#BFDBFE" strokeWidth="1.5" />
          <text x="28" y="196" fontSize="12" fontWeight="700" fill="#1E40AF">
            2. Transformer Self-Attention — Parallel O(1) Path
          </text>
          <text x="612" y="196" textAnchor="end" fontSize="11" fontWeight="600" fill="#0891B2">
            All pairs attend simultaneously
          </text>

          {/* All-to-all pairwise directed arrows with fanned ports so every arrowhead contacts z_j cleanly */}
          {[0, 1, 2, 3].map((i) =>
            [0, 1, 2, 3].map((j) => {
              const x1 = 92 + i * 150 + (j - 1.5) * 14;
              const y1 = 282;
              const xTarget = 92 + j * 150 + (i - 1.5) * 14;
              const yTarget = 242.5;
              const isSelf = i === j;
              const sw = isSelf ? 1.9 : 1.25;
              const dx = xTarget - x1;
              const dy = yTarget - y1;
              const len = Math.hypot(dx, dy);
              const tipLead = 0.45 * sw;
              const x2 = xTarget - (dx / len) * tipLead;
              const y2 = yTarget - (dy / len) * tipLead;

              return (
                <line
                  key={`pair-${i}-${j}`}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke="#0891B2"
                  strokeWidth={sw}
                  strokeOpacity={isSelf ? 0.95 : 0.55}
                  markerEnd={isSelf ? 'url(#arrow-teal)' : 'url(#arrow-teal-soft)'}
                />
              );
            })
          )}

          {[0, 1, 2, 3].map((i) => {
            const cx = 92 + i * 150;
            return (
              <g key={`attn-${i}`}>
                <rect x={cx - 34} y="208" width="68" height="34" rx="7" fill="#ECFEFF" stroke="#0891B2" strokeWidth="1.8" />
                <SvgMath cx={cx} cy={225} width={60} height={24} latex={`z_{${i + 1}}`} color="#0E7490" fontSize={13.5} />

                <rect x={cx - 44} y="282" width="88" height="29" rx="6" fill="#FFFFFF" stroke="#2563EB" strokeWidth="1.6" />
                <SvgMath cx={cx} cy={296.5} width={82} height={21} latex={`x_{${i + 1}} + \\text{PE}`} color="#1E40AF" fontSize={11.5} />
              </g>
            );
          })}

          <rect x="28" y="317" width="584" height="21" rx="5" fill="#FFFFFF" stroke="#BFDBFE" />
          <SvgMath
            cx={320}
            cy={327.5}
            width={570}
            height={19}
            latex="\text{Max path length: } O(1) \text{ parallel matrix hop} \;\cdot\; \text{Pairwise memory: } O(T^2)"
            color="#1E3A8A"
            fontSize={11}
          />
        </svg>
      );

    case 'nlp-classification-pipeline':
      return <NlpClassificationPipelineDiagram />;

    case 'speech-spectrogram-rnn':
      return <SpeechSpectrogramRnnDiagram />;

    case 'anomaly-reconstruction-error':
      return <AnomalyReconstructionDiagram />;

    case 'control-system-identification':
      return <ControlSystemIdentificationDiagram />;

    case 'timeseries-forecasting-window':
    case 'numpy-pytorch-tensor-flow':
    case 'pytorch-rnn-variants':
    case 'training-validation-pipeline':
    case 'simulator-architecture':
    case 'course-synthesis-roadmap':
      return (
        <svg viewBox="0 0 680 260" className="w-full h-auto" role="img" aria-label="End-to-End Sequence Pipeline Diagram">
          <SharedDefs />
          {[
            {
              title: '1. Sequence Input',
              subLatex: '\\text{Window } (B, T, d_x)',
              bg: '#EFF6FF',
              stroke: '#2563EB',
            },
            {
              title: '2. Recurrent Core',
              subLatex:
                id === 'pytorch-rnn-variants'
                  ? '\\text{RNN / LSTM / GRU}'
                  : '\\text{Stacked State } h_t, c_t',
              bg: '#FFF7ED',
              stroke: '#EA580C',
            },
            {
              title: '3. Aggregation',
              subLatex: '\\text{Projection } W_{hy}h_t',
              bg: '#ECFEFF',
              stroke: '#0891B2',
            },
            {
              title: '4. Task Output',
              subLatex:
                id === 'timeseries-forecasting-window'
                  ? '\\text{Horizon } \\hat{y}_{t+1..t+H}'
                  : '\\text{Loss \\& Metrics}',
              bg: '#F8FAFC',
              stroke: '#334155',
            },
          ].map((stage, idx) => {
            const sx = 22 + idx * 164;
            return (
              <g key={stage.title}>
                <rect x={sx} y="76" width="142" height="96" rx="8" fill={stage.bg} stroke={stage.stroke} strokeWidth="1.8" />
                <text x={sx + 71} y="110" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0F172A">{stage.title}</text>
                <SvgMath cx={sx + 71} cy={138} width={132} height={28} latex={stage.subLatex} color="#475569" fontSize={11} />
                {idx < 3 && (
                  <line x1={sx + 142} y1="124" x2={sx + 160} y2="124" stroke="#0891B2" strokeWidth="2" markerEnd="url(#arrow-teal)" />
                )}
              </g>
            );
          })}
          <SvgMath
            cx={340}
            cy={216}
            width={560}
            height={28}
            color="#475569"
            fontSize={11.5}
            latex="\text{Tensor Flow: } (B, T, d_x) \to \text{Hidden } (D \cdot L, B, d_h) \to \text{Output } (B, [T], d_y)"
          />
        </svg>
      );

    default:
      return null;
  }
}
