import katex from 'katex';
import { Play, Square } from 'lucide-react';
import { motion } from 'motion/react';
import React, { useEffect, useState } from 'react';
import { DiagramId } from '../../types/curriculum';

interface SvgMathProps {
  cx: number;
  cy: number;
  width?: number;
  height?: number;
  latex: string;
  color?: string;
  fontSize?: number;
  align?: 'center' | 'left' | 'right';
}

export const SvgMath: React.FC<SvgMathProps> = ({
  cx,
  cy,
  width = 120,
  height = 28,
  latex,
  color = '#0F172A',
  fontSize = 12,
  align = 'center',
}) => {
  const html = katex.renderToString(latex, {
    displayMode: false,
    throwOnError: false,
    strict: false,
  });

  const x =
    align === 'center' ? cx - width / 2 : align === 'right' ? cx - width : cx;
  const justify =
    align === 'left'
      ? 'justify-start'
      : align === 'right'
      ? 'justify-end'
      : 'justify-center';

  return (
    <foreignObject x={x} y={cy - height / 2} width={width} height={height}>
      <div
        className={`flex h-full w-full items-center ${justify} leading-none select-none overflow-visible`}
        style={{ color, fontSize: `${fontSize}px` }}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </foreignObject>
  );
};

export const SharedDefs: React.FC = () => (
  <defs>
    <marker id="arrow-navy" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#334155" />
    </marker>
    <marker id="arrow-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#2563EB" />
    </marker>
    <marker id="arrow-teal" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#0891B2" />
    </marker>
    <marker id="arrow-orange" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#EA580C" />
    </marker>
    <marker id="arrow-rose" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#E11D48" />
    </marker>
  </defs>
);

type MappingKey = 'one-to-one' | 'one-to-many' | 'many-to-one' | 'many-to-many';

const CARDINALITY_MODES: Array<{
  id: MappingKey;
  title: string;
  ins: number[];
  outs: number[];
  maxTick: number;
}> = [
  { id: 'one-to-one', title: 'One-to-One', ins: [1], outs: [1], maxTick: 3 },
  { id: 'one-to-many', title: 'One-to-Many', ins: [0], outs: [0, 1, 2], maxTick: 4 },
  { id: 'many-to-one', title: 'Many-to-One', ins: [0, 1, 2], outs: [2], maxTick: 4 },
  { id: 'many-to-many', title: 'Many-to-Many', ins: [0, 1, 2], outs: [0, 1, 2], maxTick: 4 },
];

const MAX_FLOW_TICK = 4;

const CardinalityFlowDiagram: React.FC = () => {
  const [tick, setTick] = useState(0);
  const isPlaying = tick > 0;

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setTick((prev) => (prev > MAX_FLOW_TICK ? 0 : prev + 1));
    }, 580);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  const toggleAllFlows = () => {
    setTick((prev) => (prev > 0 ? 0 : 1));
  };

  return (
    <svg viewBox="0 0 740 278" className="w-full h-auto" role="img" aria-label="Interactive sequence architecture cardinalities">
      <SharedDefs />
      {CARDINALITY_MODES.map((m, idx) => {
        const ox = 17 + idx * 180;
        const clampedT = Math.min(tick, m.maxTick);
        const isHoldBeat = tick > MAX_FLOW_TICK;

        // Compute active / visited nodes & currently flowing edges per mapping tick
        const isOneToOne = m.id === 'one-to-one';
        const isOneToMany = m.id === 'one-to-many';
        const isManyToOne = m.id === 'many-to-one';
        const isManyToMany = m.id === 'many-to-many';

        return (
          <g key={m.id}>
            <rect
              x={ox}
              y="10"
              width="166"
              height="214"
              rx="10"
              fill={isPlaying ? '#F0F9FF' : '#F8FAFC'}
              stroke={isPlaying ? '#2563EB' : '#CBD5E1'}
              strokeWidth={isPlaying ? 1.9 : 1.3}
            />
            <text
              x={ox + 83}
              y="34"
              textAnchor="middle"
              fontSize="13"
              fontWeight="700"
              fill={isPlaying ? '#1E3A8A' : '#0F172A'}
            >
              {m.title}
            </text>

            {[0, 1, 2].map((step) => {
              const sx = ox + 35 + step * 48;
              const hasIn = m.ins.includes(step);
              const hasOut = m.outs.includes(step);
              const showState = idx > 0 || step === 1;

              let inLit = false;
              let inEdgeFlow = false;
              let hLit = false;
              let outLit = false;
              let outEdgeFlow = false;
              let recurEdgeFlow = false;

              if (isPlaying) {
                if (isOneToOne && step === 1) {
                  inLit = clampedT >= 1;
                  inEdgeFlow = !isHoldBeat && clampedT === 1;
                  hLit = clampedT >= 2;
                  outEdgeFlow = !isHoldBeat && clampedT === 2;
                  outLit = clampedT >= 3;
                } else if (isOneToMany) {
                  inLit = step === 0 && clampedT >= 1;
                  inEdgeFlow = !isHoldBeat && step === 0 && clampedT === 1;
                  hLit = clampedT >= step + 1;
                  outEdgeFlow = !isHoldBeat && clampedT === step + 2;
                  outLit = clampedT >= step + 2;
                  recurEdgeFlow = !isHoldBeat && step < 2 && clampedT === step + 2;
                } else if (isManyToOne) {
                  inLit = clampedT >= step + 1;
                  inEdgeFlow = !isHoldBeat && clampedT === step + 1;
                  hLit = clampedT >= step + 1;
                  recurEdgeFlow = !isHoldBeat && step < 2 && clampedT === step + 2;
                  outEdgeFlow = !isHoldBeat && step === 2 && clampedT === 4;
                  outLit = step === 2 && clampedT >= 4;
                } else if (isManyToMany) {
                  inLit = clampedT >= step + 1;
                  inEdgeFlow = !isHoldBeat && clampedT === step + 1;
                  hLit = clampedT >= step + 1;
                  recurEdgeFlow = !isHoldBeat && step < 2 && clampedT === step + 2;
                  outEdgeFlow = !isHoldBeat && clampedT === step + 2;
                  outLit = clampedT >= step + 2;
                }
              }

              return (
                <g key={step}>
                  {/* Recurrent h -> h link */}
                  {idx > 0 && step < 2 && (
                    <>
                      <line
                        x1={sx + 14}
                        y1="123"
                        x2={sx + 31}
                        y2="123"
                        stroke={recurEdgeFlow ? '#0E7490' : '#0891B2'}
                        strokeWidth={recurEdgeFlow ? 2.8 : 1.9}
                        markerEnd="url(#arrow-teal)"
                      />
                      {recurEdgeFlow && (
                        <motion.circle
                          key={`recur-${m.id}-${step}-${tick}`}
                          r="4"
                          fill="#0891B2"
                          initial={{ cx: sx + 14, cy: 123, opacity: 0.95 }}
                          animate={{ cx: sx + 34, cy: 123, opacity: 1 }}
                          transition={{ duration: 0.46, ease: 'easeInOut' }}
                        />
                      )}
                    </>
                  )}

                  {/* Hidden node h */}
                  {showState && (
                    <>
                      {hLit && (
                        <rect
                          x={sx - 17}
                          y="105"
                          width="34"
                          height="36"
                          rx="7"
                          fill="none"
                          stroke="#FB923C"
                          strokeWidth="1.6"
                          opacity="0.7"
                        />
                      )}
                      <rect
                        x={sx - 14}
                        y="108"
                        width="28"
                        height="30"
                        rx="6"
                        fill={hLit ? '#FED7AA' : '#FFF7ED'}
                        stroke={hLit ? '#C2410C' : '#EA580C'}
                        strokeWidth={hLit ? 2.2 : 1.6}
                      />
                      <SvgMath cx={sx} cy={123} width={24} height={24} latex="h" color="#9A3412" fontSize={12} />
                    </>
                  )}

                  {/* Input node x and x -> h edge */}
                  {hasIn && (
                    <>
                      <line
                        x1={sx}
                        y1="170"
                        x2={sx}
                        y2="142"
                        stroke={inEdgeFlow ? '#1D4ED8' : '#2563EB'}
                        strokeWidth={inEdgeFlow ? 2.6 : 1.6}
                        markerEnd="url(#arrow-blue)"
                      />
                      {inEdgeFlow && (
                        <motion.circle
                          key={`in-${m.id}-${step}-${tick}`}
                          r="4"
                          fill="#2563EB"
                          initial={{ cx: sx, cy: 170, opacity: 0.95 }}
                          animate={{ cx: sx, cy: 140, opacity: 1 }}
                          transition={{ duration: 0.46, ease: 'easeInOut' }}
                        />
                      )}
                      {inLit && (
                        <rect
                          x={sx - 16}
                          y="167"
                          width="32"
                          height="32"
                          rx="6"
                          fill="none"
                          stroke="#60A5FA"
                          strokeWidth="1.6"
                          opacity="0.75"
                        />
                      )}
                      <rect
                        x={sx - 13}
                        y="170"
                        width="26"
                        height="26"
                        rx="5"
                        fill={inLit ? '#BFDBFE' : '#EFF6FF'}
                        stroke={inLit ? '#1D4ED8' : '#2563EB'}
                        strokeWidth={inLit ? 2.1 : 1.4}
                      />
                      <SvgMath cx={sx} cy={183} width={22} height={22} latex="x" color="#1E40AF" fontSize={11.5} />
                    </>
                  )}

                  {/* Output node y and h -> y edge */}
                  {hasOut && (
                    <>
                      <line
                        x1={sx}
                        y1="108"
                        x2={sx}
                        y2="82"
                        stroke={outEdgeFlow ? '#1D4ED8' : '#2563EB'}
                        strokeWidth={outEdgeFlow ? 2.6 : 1.6}
                        markerEnd="url(#arrow-blue)"
                      />
                      {outEdgeFlow && (
                        <motion.circle
                          key={`out-${m.id}-${step}-${tick}`}
                          r="4"
                          fill="#2563EB"
                          initial={{ cx: sx, cy: 108, opacity: 0.95 }}
                          animate={{ cx: sx, cy: 80, opacity: 1 }}
                          transition={{ duration: 0.46, ease: 'easeInOut' }}
                        />
                      )}
                      {outLit && (
                        <rect
                          x={sx - 16}
                          y="49"
                          width="32"
                          height="32"
                          rx="6"
                          fill="none"
                          stroke="#60A5FA"
                          strokeWidth="1.6"
                          opacity="0.75"
                        />
                      )}
                      <rect
                        x={sx - 13}
                        y="52"
                        width="26"
                        height="26"
                        rx="5"
                        fill={outLit ? '#BFDBFE' : '#EFF6FF'}
                        stroke={outLit ? '#1D4ED8' : '#2563EB'}
                        strokeWidth={outLit ? 2.1 : 1.4}
                      />
                      <SvgMath cx={sx} cy={65} width={22} height={22} latex="y" color="#1E40AF" fontSize={11.5} />
                    </>
                  )}
                </g>
              );
            })}
          </g>
        );
      })}

      {/* Single centered button to animate all four mapping cards together */}
      <foreignObject x="260" y="236" width="220" height="36">
        <div className="flex h-full w-full items-center justify-center">
          <button
            type="button"
            onClick={toggleAllFlows}
            className={`inline-flex items-center gap-2 rounded-md px-4 py-1.5 text-[12px] font-semibold transition-colors cursor-pointer whitespace-nowrap shadow-xs ${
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

const TBPTT_PHASES = [
  'Ready — press Start Animation to trace forward handoff, detached BPTT, and padding masks',
  '1. Chunk 1 Forward: process t = 1, 2 and accumulate step losses L₁, L₂',
  '2. Chunk 1 Backward: gradients flow backward within K = 2 window only (O(K) memory)',
  '3. h.detach(): hidden state passes forward to t = 3 while autograd link is severed',
  '4. Chunk 2 Forward: continue from detached h₂ into t = 3, 4 (masking PAD tokens)',
  '5. Chunk 2 Backward: gradients stop cleanly at the detach barrier — never entering Chunk 1',
];

const TruncatedBpttFlowDiagram: React.FC = () => {
  const [tick, setTick] = useState(0);
  const isPlaying = tick > 0;

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setTick((prev) => (prev >= 5 ? 1 : prev + 1));
    }, 1150);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  const togglePlay = () => {
    setTick((prev) => (prev > 0 ? 0 : 1));
  };

  const c1Fwd = tick === 1;
  const c1Bwd = tick === 2;
  const detachHandoff = tick === 3;
  const c2Fwd = tick === 4;
  const c2Bwd = tick === 5;
  const activeCol = tick === 1 ? 1 : tick === 2 ? 2 : tick === 3 ? 3 : tick >= 4 ? 4 : 0;

  const batchRows = [
    { label: 'Seq A (L=4)', len: 4 },
    { label: 'Seq B (L=3)', len: 3 },
    { label: 'Seq C (L=2)', len: 2 },
  ];

  return (
    <svg viewBox="0 0 960 338" className="w-full h-auto" role="img" aria-label="Animated Truncated BPTT chunking with h.detach() barrier and sequence padding mask">
      <SharedDefs />

      {/* LEFT PANEL: Truncated BPTT Forward & Detached Backward */}
      <rect x="12" y="8" width="582" height="270" rx="10" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
      <text x="303" y="31" textAnchor="middle" fontSize="14.5" fontWeight="700" fill="#0F172A">
        1. Truncated BPTT (K = 2): Forward State Continuity vs. Detached Backward Graph
      </text>

      {/* Chunk 1 Container */}
      <rect
        x="26"
        y="44"
        width="250"
        height="198"
        rx="9"
        fill={c1Fwd || c1Bwd ? '#FFFFFF' : '#F8FAFC'}
        stroke={c1Fwd ? '#2563EB' : c1Bwd ? '#E11D48' : '#CBD5E1'}
        strokeWidth={c1Fwd || c1Bwd ? 2 : 1.3}
      />
      <text x="151" y="63" textAnchor="middle" fontSize="12" fontWeight="700" fill={c1Bwd ? '#BE123C' : '#1E3A8A'}>
        Chunk 1 (Steps t = 1, 2)
      </text>

      {/* Chunk 2 Container */}
      <rect
        x="330"
        y="44"
        width="250"
        height="198"
        rx="9"
        fill={c2Fwd || c2Bwd ? '#FFFFFF' : '#F8FAFC'}
        stroke={c2Fwd ? '#2563EB' : c2Bwd ? '#E11D48' : '#CBD5E1'}
        strokeWidth={c2Fwd || c2Bwd ? 2 : 1.3}
      />
      <text x="455" y="63" textAnchor="middle" fontSize="12" fontWeight="700" fill={c2Bwd ? '#BE123C' : '#1E3A8A'}>
        Chunk 2 (Steps t = 3, 4)
      </text>

      {/* Detach Divider & Shield between Chunk 1 and Chunk 2 */}
      <line x1="303" y1="48" x2="303" y2="238" stroke="#EA580C" strokeWidth="2" strokeDasharray="5 4" />
      <rect
        x="264"
        y="74"
        width="78"
        height="24"
        rx="6"
        fill={detachHandoff || c2Bwd ? '#FFEDD5' : '#FFF7ED'}
        stroke="#EA580C"
        strokeWidth={detachHandoff || c2Bwd ? 2 : 1.4}
      />
      <text x="303" y="90" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#9A3412">
        h.detach()
      </text>

      {/* Render all 4 time steps across Chunk 1 (t=1,2) and Chunk 2 (t=3,4) */}
      {[1, 2, 3, 4].map((t) => {
        const cx = t <= 2 ? 92 + (t - 1) * 116 : 396 + (t - 3) * 116;
        const isChunk1 = t <= 2;
        const fwdActive = isChunk1 ? c1Fwd : c2Fwd;
        const bwdActive = isChunk1 ? c1Bwd : c2Bwd;

        return (
          <g key={t}>
            {/* Loss node L_t */}
            <rect
              x={cx - 28}
              y="76"
              width="56"
              height="26"
              rx="6"
              fill={bwdActive ? '#FFE4E6' : '#FFF1F2'}
              stroke="#E11D48"
              strokeWidth={bwdActive ? 2 : 1.4}
            />
            <SvgMath cx={cx} cy={89} width={48} height={22} latex={`L_{${t}}`} color="#9F1239" fontSize={14} />

            {/* h_t -> L_t forward & L_t -> h_t backward */}
            <line
              x1={cx - 7}
              y1="130"
              x2={cx - 7}
              y2="105"
              stroke={fwdActive ? '#1D4ED8' : '#2563EB'}
              strokeWidth={fwdActive ? 2.4 : 1.6}
              markerEnd="url(#arrow-blue)"
            />
            <line
              x1={cx + 7}
              y1="104"
              x2={cx + 7}
              y2="127"
              stroke="#E11D48"
              strokeWidth={bwdActive ? 2.4 : 1.5}
              strokeDasharray="3 2"
              opacity={bwdActive || !isPlaying ? 1 : 0.4}
              markerEnd="url(#arrow-rose)"
            />
            {bwdActive && (
              <motion.circle
                key={`tb-bwd-v-${t}-${tick}`}
                r="4"
                fill="#E11D48"
                initial={{ cx: cx + 7, cy: 105 }}
                animate={{ cx: cx + 7, cy: 127 }}
                transition={{ duration: 0.55, ease: 'easeInOut' }}
              />
            )}

            {/* Hidden state h_t */}
            <rect
              x={cx - 33}
              y="130"
              width="66"
              height="36"
              rx="7"
              fill={fwdActive || (detachHandoff && t === 2) ? '#FED7AA' : '#FFF7ED'}
              stroke="#EA580C"
              strokeWidth={fwdActive || bwdActive ? 2.2 : 1.7}
            />
            <SvgMath cx={cx} cy={148} width={58} height={28} latex={`h_{${t}}`} color="#9A3412" fontSize={15.5} />

            {/* Input x_t */}
            <rect
              x={cx - 26}
              y="196"
              width="52"
              height="26"
              rx="6"
              fill={fwdActive ? '#BFDBFE' : '#EFF6FF'}
              stroke="#2563EB"
              strokeWidth={fwdActive ? 2 : 1.4}
            />
            <SvgMath cx={cx} cy={209} width={44} height={22} latex={`x_{${t}}`} color="#1E40AF" fontSize={14} />
            <line
              x1={cx}
              y1="196"
              x2={cx}
              y2="169"
              stroke="#2563EB"
              strokeWidth={fwdActive ? 2.4 : 1.6}
              markerEnd="url(#arrow-blue)"
            />
            {fwdActive && (
              <motion.circle
                key={`tb-fwd-in-${t}-${tick}`}
                r="4"
                fill="#2563EB"
                initial={{ cx, cy: 194 }}
                animate={{ cx, cy: 170 }}
                transition={{ duration: 0.55, ease: 'easeInOut' }}
              />
            )}

            {/* Intra-chunk horizontal arrows (1->2 and 3->4) */}
            {(t === 1 || t === 3) && (
              <>
                <line
                  x1={cx + 35}
                  y1="142"
                  x2={cx + 80}
                  y2="142"
                  stroke="#0891B2"
                  strokeWidth={fwdActive ? 2.8 : 2}
                  markerEnd="url(#arrow-teal)"
                />
                {fwdActive && (
                  <motion.circle
                    key={`tb-fwd-h-${t}-${tick}`}
                    r="4"
                    fill="#0891B2"
                    initial={{ cx: cx + 36, cy: 142 }}
                    animate={{ cx: cx + 80, cy: 142 }}
                    transition={{ duration: 0.65, ease: 'easeInOut' }}
                  />
                )}
                <line
                  x1={cx + 81}
                  y1="156"
                  x2={cx + 37}
                  y2="156"
                  stroke="#E11D48"
                  strokeWidth={bwdActive ? 2.6 : 1.8}
                  strokeDasharray="4 2"
                  opacity={bwdActive || !isPlaying ? 1 : 0.4}
                  markerEnd="url(#arrow-rose)"
                />
                {bwdActive && (
                  <motion.circle
                    key={`tb-bwd-h-${t}-${tick}`}
                    r="4"
                    fill="#E11D48"
                    initial={{ cx: cx + 80, cy: 156 }}
                    animate={{ cx: cx + 38, cy: 156 }}
                    transition={{ duration: 0.65, ease: 'easeInOut' }}
                  />
                )}
              </>
            )}
          </g>
        );
      })}

      {/* Cross-chunk forward handoff h_2 -> h_3 and Blocked backward arrow */}
      <line
        x1="243"
        y1="142"
        x2="359"
        y2="142"
        stroke="#0891B2"
        strokeWidth={detachHandoff ? 3 : 2.1}
        markerEnd="url(#arrow-teal)"
      />
      {detachHandoff && (
        <motion.circle
          key={`tb-detach-fwd-${tick}`}
          r="5"
          fill="#0891B2"
          initial={{ cx: 244, cy: 142 }}
          animate={{ cx: 358, cy: 142 }}
          transition={{ duration: 0.75, ease: 'easeInOut' }}
        />
      )}
      {/* Blocked backward arrow stopping at detach wall x=303 */}
      <line
        x1="361"
        y1="156"
        x2="313"
        y2="156"
        stroke="#E11D48"
        strokeWidth={c2Bwd ? 2.6 : 1.8}
        strokeDasharray="3 2"
      />
      <rect
        x="291"
        y="145"
        width="24"
        height="22"
        rx="5"
        fill={c2Bwd || detachHandoff ? '#FFE4E6' : '#FFF1F2'}
        stroke="#E11D48"
        strokeWidth="1.8"
      />
      <text x="303" y="161" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#BE123C">
        ✕
      </text>
      <text x="303" y="182" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#BE123C">
        Grad Stopped
      </text>

      {/* Active Phase Narrative Bar inside Left Panel */}
      <rect x="26" y="248" width="554" height="24" rx="5" fill="#EFF6FF" stroke="#BFDBFE" />
      <text x="303" y="264" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#1E3A8A">
        {TBPTT_PHASES[tick]}
      </text>

      {/* RIGHT PANEL: Variable-Length Batching, Padding Mask & Packing */}
      <rect x="608" y="8" width="340" height="270" rx="10" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
      <text x="778" y="31" textAnchor="middle" fontSize="14.5" fontWeight="700" fill="#0F172A">
        2. Batch Padding, Masks &amp; Packing
      </text>

      {/* Column step headers */}
      {[1, 2, 3, 4].map((col) => {
        const bx = 720 + (col - 1) * 54;
        const isLit = activeCol === col;
        return (
          <text
            key={col}
            x={bx + 22}
            y="55"
            textAnchor="middle"
            fontSize="11.5"
            fontWeight="700"
            fill={isLit ? '#2563EB' : '#64748B'}
          >
            t={col}
          </text>
        );
      })}

      {batchRows.map((row, rIdx) => {
        const ry = 66 + rIdx * 46;
        return (
          <g key={row.label}>
            <text x="620" y={ry + 21} fontSize="12" fontWeight="600" fill="#334155">
              {row.label}
            </text>
            {[1, 2, 3, 4].map((col) => {
              const bx = 720 + (col - 1) * 54;
              const isPad = col > row.len;
              const isColActive = activeCol === col && !isPad;
              return (
                <g key={col}>
                  <rect
                    x={bx}
                    y={ry}
                    width="44"
                    height="32"
                    rx="6"
                    fill={isPad ? '#F1F5F9' : isColActive ? '#BFDBFE' : '#EFF6FF'}
                    stroke={isPad ? '#CBD5E1' : isColActive ? '#1D4ED8' : '#2563EB'}
                    strokeWidth={isColActive ? 2 : 1.3}
                    strokeDasharray={isPad ? '3 2' : undefined}
                  />
                  <text
                    x={bx + 22}
                    y={ry + 20}
                    textAnchor="middle"
                    fontSize={isPad ? '11' : '12.5'}
                    fontWeight="700"
                    fill={isPad ? '#94A3B8' : '#1E40AF'}
                  >
                    {isPad ? 'PAD' : `x${col}`}
                  </text>
                </g>
              );
            })}
          </g>
        );
      })}

      {/* Mask & Packing Explanation Cards */}
      <rect x="620" y="206" width="154" height="60" rx="7" fill="#FFF7ED" stroke="#FDBA74" />
      <text x="697" y="224" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#9A3412">
        Loss Mask (m_t)
      </text>
      <SvgMath cx={697} cy={246} width={146} height={26} latex="\texttt{PAD} \implies \nabla L = 0" color="#9A3412" fontSize={12.5} />

      <rect x="782" y="206" width="154" height="60" rx="7" fill="#ECFEFF" stroke="#67E8F9" />
      <text x="859" y="224" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0E7490">
        Packed Sequences
      </text>
      <SvgMath cx={859} cy={246} width={146} height={26} latex="\text{Skip } \texttt{PAD} \text{ compute}" color="#0E7490" fontSize={12.5} />

      {/* Centered Play / Stop Animation Button */}
      <foreignObject x="350" y="288" width="260" height="42">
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

export function renderFoundationsDiagram(id: DiagramId): React.ReactNode {
  switch (id) {
    case 'rnn-intro-timeline':
      return (
        <svg viewBox="0 0 680 260" className="w-full h-auto" role="img" aria-label="RNN state recurrence over time">
          <SharedDefs />
          {/* Time axis */}
          <line x1="50" y1="228" x2="630" y2="228" stroke="#CBD5E1" strokeWidth="1.5" markerEnd="url(#arrow-navy)" />
          <SvgMath cx={644} cy={228} width={24} height={24} latex="t" color="#475569" fontSize={12} />

          {[0, 1, 2, 3].map((step) => {
            const cx = 135 + step * 140;
            return (
              <g key={step}>
                {/* Input x_t */}
                <rect x={cx - 26} y="168" width="52" height="32" rx="6" fill="#EFF6FF" stroke="#2563EB" strokeWidth="1.5" />
                <SvgMath cx={cx} cy={184} width={50} height={28} latex={`x_{${step + 1}}`} color="#1E40AF" fontSize={13} />
                <line x1={cx} y1="168" x2={cx} y2="140" stroke="#2563EB" strokeWidth="1.8" markerEnd="url(#arrow-blue)" />

                {/* Hidden state h_t */}
                <rect x={cx - 34} y="92" width="68" height="44" rx="8" fill="#FFF7ED" stroke="#EA580C" strokeWidth="2" />
                <SvgMath cx={cx} cy={114} width={64} height={36} latex={`h_{${step + 1}}`} color="#9A3412" fontSize={14} />

                {/* Output y_t */}
                <line x1={cx} y1="92" x2={cx} y2="62" stroke="#2563EB" strokeWidth="1.8" markerEnd="url(#arrow-blue)" />
                <rect x={cx - 26} y="24" width="52" height="32" rx="6" fill="#EFF6FF" stroke="#2563EB" strokeWidth="1.5" />
                <SvgMath cx={cx} cy={40} width={50} height={28} latex={`y_{${step + 1}}`} color="#1E40AF" fontSize={13} />

                {/* Temporal edge */}
                {step < 3 && (
                  <>
                    <line x1={cx + 34} y1="114" x2={cx + 102} y2="114" stroke="#0891B2" strokeWidth="2.2" markerEnd="url(#arrow-teal)" />
                    <SvgMath cx={cx + 68} cy={100} width={52} height={24} latex="W_{hh}" color="#0E7490" fontSize={11} />
                  </>
                )}
                <SvgMath cx={cx} cy={244} width={56} height={22} latex={`t = ${step + 1}`} color="#64748B" fontSize={11} />
              </g>
            );
          })}
          {/* Initial h_0 */}
          <rect x="24" y="98" width="44" height="32" rx="6" fill="#F8FAFC" stroke="#94A3B8" strokeDasharray="3 3" />
          <SvgMath cx={46} cy={114} width={42} height={26} latex="h_0" color="#475569" fontSize={12} />
          <line x1="68" y1="114" x2="97" y2="114" stroke="#0891B2" strokeWidth="2" markerEnd="url(#arrow-teal)" />
        </svg>
      );

    case 'sequential-data-modalities': {
      const tokens = [
        { text: '"The"', highlight: false },
        { text: '"models"', highlight: true },
        { text: '"across"', highlight: false },
        { text: '"long"', highlight: false },
        { text: '"spans"', highlight: false },
        { text: '"agree"', highlight: true },
      ];

      const numSeriesPts = 36;
      const ch1Coords: Array<{ x: number; y: number }> = [];
      const ch2Coords: Array<{ x: number; y: number }> = [];
      for (let i = 0; i < numSeriesPts; i++) {
        const px = 166 + (i * 576) / (numSeriesPts - 1);
        const v1 =
          0.52 * Math.sin(i * 0.21 - 0.5) +
          0.22 * Math.sin(i * 0.62) +
          0.32 * Math.exp(-((i - 21) ** 2) / 14);
        const v2 =
          0.42 * Math.cos(i * 0.18 - 1.1) -
          0.18 * Math.sin(i * 0.54) +
          0.28 * Math.exp(-((i - 24) ** 2) / 16);
        ch1Coords.push({ x: px, y: 150 - v1 * 26 });
        ch2Coords.push({ x: px, y: 150 - v2 * 25 });
      }
      const ch1Polyline = ch1Coords.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
      const ch2Polyline = ch2Coords.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
      const ch1Area = `166,185 ${ch1Polyline} 742,185`;
      const sliceIdx = 21;

      const waveSamples = 84;
      const waveBars = Array.from({ length: waveSamples }).map((_, i) => {
        const env =
          0.09 +
          0.82 * Math.exp(-((i - 17) ** 2) / 36) +
          0.95 * Math.exp(-((i - 43) ** 2) / 60) +
          0.68 * Math.exp(-((i - 67) ** 2) / 36);
        const carrier = Math.abs(Math.sin(i * 1.18 + 0.4) * 0.68 + Math.cos(i * 2.4) * 0.32);
        const amp = Math.min(18, Math.max(1.5, env * (0.35 + 0.65 * carrier) * 18));
        return { x: 164 + i * 6.95, amp };
      });

      const specCols = 28;
      const specBands = 3;

      return (
        <svg viewBox="0 0 900 304" className="w-full h-auto" role="img" aria-label="Sequential data modalities: NLP tokens, multivariate time series, and speech acoustic frames">
          <SharedDefs />

          {/* Row 1: Text / NLP */}
          <rect x="12" y="10" width="876" height="86" rx="8" fill="#F8FAFC" stroke="#E2E8F0" />
          <text x="26" y="40" fontSize="12.5" fontWeight="700" fill="#0F172A">Text / NLP</text>
          <text x="26" y="56" fontSize="10.5" fill="#64748B">Discrete tokens</text>
          <SvgMath cx={26} cy={76} width={116} height={22} latex="w_t \mapsto x_t \in \mathbb{R}^{d}" color="#1E40AF" fontSize={10.5} align="left" />

          {/* Subject-verb long-range dependency arc */}
          <path
            d="M 294 46 C 340 16, 652 16, 698 46"
            fill="none"
            stroke="#EA580C"
            strokeWidth="1.6"
            strokeDasharray="4 2.5"
            markerEnd="url(#arrow-orange)"
          />
          <rect x="412" y="15" width="168" height="17" rx="4" fill="#FFF7ED" stroke="#FDBA74" strokeWidth="0.9" />
          <text x="496" y="27" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#9A3412">
            Long-range subject–verb lag
          </text>

          {tokens.map((tok, i) => {
            const cx = 192 + i * 102;
            return (
              <g key={tok.text}>
                <rect
                  x={cx - 39}
                  y="48"
                  width="78"
                  height="27"
                  rx="6"
                  fill={tok.highlight ? '#FFF7ED' : '#EFF6FF'}
                  stroke={tok.highlight ? '#EA580C' : '#2563EB'}
                  strokeWidth={tok.highlight ? 1.7 : 1.3}
                />
                <text
                  x={cx}
                  y="65"
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight={tok.highlight ? '700' : '500'}
                  fill={tok.highlight ? '#9A3412' : '#1E3A8A'}
                >
                  {tok.text}
                </text>
                {i < tokens.length - 1 && (
                  <line x1={cx + 39} y1="61.5" x2={cx + 59} y2="61.5" stroke="#0891B2" strokeWidth="1.6" markerEnd="url(#arrow-teal)" />
                )}
                <text x={cx} y="88" textAnchor="middle" fontSize="9.5" fill="#64748B">
                  t = {i + 1}
                </text>
              </g>
            );
          })}

          <text x="774" y="45" fontSize="10.5" fontWeight="600" fill="#334155">Order-sensitive</text>
          <text x="774" y="61" fontSize="10" fill="#64748B">Shuffling breaks</text>
          <text x="774" y="74" fontSize="10" fill="#64748B">syntax &amp; agreement</text>

          {/* Row 2: Multivariate Time Series */}
          <rect x="12" y="106" width="876" height="96" rx="8" fill="#F8FAFC" stroke="#E2E8F0" />
          <text x="26" y="136" fontSize="12.5" fontWeight="700" fill="#0F172A">Time Series</text>
          <text x="26" y="152" fontSize="10.5" fill="#64748B">Multivariate telemetry</text>
          <SvgMath cx={26} cy={173} width={116} height={22} latex="x_t = [c_1, c_2]^\top" color="#0E7490" fontSize={10.5} align="left" />

          <rect x="154" y="114" width="598" height="72" rx="6" fill="#FFFFFF" stroke="#CBD5E1" />
          {[132, 150, 168].map((gy) => (
            <line
              key={gy}
              x1="154"
              y1={gy}
              x2="752"
              y2={gy}
              stroke={gy === 150 ? '#CBD5E1' : '#F1F5F9'}
              strokeDasharray={gy === 150 ? '3 3' : undefined}
              strokeWidth="1"
            />
          ))}
          {[280, 405, 530, 655].map((gx) => (
            <line key={gx} x1={gx} y1="114" x2={gx} y2="186" stroke="#F1F5F9" strokeWidth="1" />
          ))}

          <text x="148" y="127" textAnchor="end" fontSize="8.5" fill="#64748B">+1</text>
          <text x="148" y="153" textAnchor="end" fontSize="8.5" fill="#64748B">0</text>
          <text x="148" y="182" textAnchor="end" fontSize="8.5" fill="#64748B">-1</text>

          {/* Vertical time-step sample slice */}
          <rect x={ch1Coords[sliceIdx].x - 9} y="114" width="18" height="72" fill="#2563EB" fillOpacity="0.08" />
          <line
            x1={ch1Coords[sliceIdx].x}
            y1="114"
            x2={ch1Coords[sliceIdx].x}
            y2="186"
            stroke="#2563EB"
            strokeWidth="1.2"
            strokeDasharray="3 2"
          />

          <polygon points={ch1Area} fill="#0891B2" fillOpacity="0.09" />
          <polyline fill="none" stroke="#0891B2" strokeWidth="2.1" strokeLinejoin="round" points={ch1Polyline} />
          <polyline fill="none" stroke="#EA580C" strokeWidth="1.8" strokeLinejoin="round" strokeDasharray="4 2" points={ch2Polyline} />

          <circle cx={ch1Coords[sliceIdx].x} cy={ch1Coords[sliceIdx].y} r="3.8" fill="#0891B2" stroke="#FFFFFF" strokeWidth="1.2" />
          <circle cx={ch2Coords[sliceIdx].x} cy={ch2Coords[sliceIdx].y} r="3.8" fill="#EA580C" stroke="#FFFFFF" strokeWidth="1.2" />
          <SvgMath cx={ch1Coords[sliceIdx].x + 10} cy={123} width={28} height={18} latex="x_t" color="#1E40AF" fontSize={10.5} align="left" />

          {[
            { label: '00:00', x: 168 },
            { label: '06:00', x: 310 },
            { label: '12:00', x: 454 },
            { label: '18:00', x: 598 },
            { label: '24:00', x: 740 },
          ].map((tick) => (
            <text key={tick.label} x={tick.x} y="197" textAnchor="middle" fontSize="9" fill="#64748B">
              {tick.label}
            </text>
          ))}

          <line x1="774" y1="132" x2="794" y2="132" stroke="#0891B2" strokeWidth="2.2" />
          <text x="800" y="135.5" fontSize="10" fill="#334155">Sensor 1 (Temp)</text>
          <line x1="774" y1="150" x2="794" y2="150" stroke="#EA580C" strokeWidth="2" strokeDasharray="4 2" />
          <text x="800" y="153.5" fontSize="10" fill="#334155">Sensor 2 (Load)</text>
          <SvgMath cx={774} cy={174} width={104} height={22} latex="x_t \in \mathbb{R}^d" color="#1E40AF" fontSize={11} align="left" />

          {/* Row 3: Audio Waveform + Spectral Frame Matrix */}
          <rect x="12" y="210" width="876" height="86" rx="8" fill="#F8FAFC" stroke="#E2E8F0" />
          <text x="26" y="239" fontSize="12.5" fontWeight="700" fill="#0F172A">Audio Frames</text>
          <text x="26" y="255" fontSize="10.5" fill="#64748B">Speech waveform</text>
          <SvgMath cx={26} cy={275} width={116} height={20} latex="x_t \in \mathbb{R}^{F}" color="#9A3412" fontSize={10.5} align="left" />

          {/* Waveform track */}
          <rect x="154" y="216" width="598" height="44" rx="5" fill="#FFFFFF" stroke="#CBD5E1" />
          <line x1="158" y1="238" x2="748" y2="238" stroke="#E2E8F0" strokeWidth="1" />

          {waveBars.map((b, idx) => (
            <rect
              key={idx}
              x={b.x}
              y={238 - b.amp}
              width="2.6"
              height={b.amp * 2}
              rx="1"
              fill={idx >= 34 && idx <= 52 ? '#0891B2' : '#475569'}
              opacity={idx >= 34 && idx <= 52 ? 0.92 : 0.72}
            />
          ))}

          {/* Overlapping 25 ms sliding windows */}
          <rect x="406" y="218" width="56" height="40" rx="3" fill="#0891B2" fillOpacity="0.12" stroke="#0891B2" strokeWidth="1.2" />
          <rect x="434" y="218" width="56" height="40" rx="3" fill="#EA580C" fillOpacity="0.1" stroke="#EA580C" strokeWidth="1.2" strokeDasharray="3 2" />

          {/* Spectral energy frame grid underneath waveform */}
          <rect x="154" y="265" width="598" height="23" rx="4" fill="#FFFFFF" stroke="#CBD5E1" />
          {Array.from({ length: specCols }).map((_, cIdx) => {
            const sampleCenter = cIdx * 3 + 1.5;
            const burstEnergy =
              0.08 +
              0.8 * Math.exp(-((sampleCenter - 17) ** 2) / 42) +
              0.96 * Math.exp(-((sampleCenter - 43) ** 2) / 68) +
              0.68 * Math.exp(-((sampleCenter - 67) ** 2) / 42);
            const cellW = 588 / specCols - 1.5;
            const cx = 159 + cIdx * (588 / specCols);
            return Array.from({ length: specBands }).map((__, bIdx) => {
              const bandWeight = bIdx === 2 ? 1.0 : bIdx === 1 ? 0.78 : 0.52;
              const val = Math.min(1, burstEnergy * bandWeight);
              const fillColor =
                val > 0.72
                  ? '#EA580C'
                  : val > 0.45
                  ? '#0891B2'
                  : val > 0.24
                  ? '#7DD3FC'
                  : '#E2E8F0';
              return (
                <rect
                  key={`${cIdx}-${bIdx}`}
                  x={cx}
                  y={267.5 + bIdx * 6.2}
                  width={cellW}
                  height="5"
                  rx="1"
                  fill={fillColor}
                />
              );
            });
          })}

          <text x="774" y="236" fontSize="10" fontWeight="600" fill="#0E7490">25 ms window</text>
          <text x="774" y="252" fontSize="10" fill="#9A3412">20 ms stride</text>
          <text x="774" y="279" fontSize="10" fill="#475569">Spectral frames</text>
        </svg>
      );
    }

    case 'sequence-tensor-cube':
      return (
        <svg viewBox="0 0 680 260" className="w-full h-auto" role="img" aria-label="3D Sequence Tensor Shape (B, T, d_x)">
          <SharedDefs />
          {/* 3D Tensor block */}
          <polygon points="180,85 410,85 480,45 250,45" fill="#ECFEFF" stroke="#0891B2" strokeWidth="1.6" />
          <polygon points="180,85 410,85 410,205 180,205" fill="#EFF6FF" stroke="#2563EB" strokeWidth="1.8" />
          <polygon points="410,85 480,45 480,165 410,205" fill="#FFF7ED" stroke="#EA580C" strokeWidth="1.6" />

          {/* Grid lines on front face */}
          {[115, 145, 175].map((y) => (
            <line key={y} x1="180" y1={y} x2="410" y2={y} stroke="#93C5FD" strokeWidth="1" />
          ))}
          {[226, 272, 318, 364].map((x) => (
            <line key={x} x1={x} y1="85" x2={x} y2="205" stroke="#93C5FD" strokeWidth="1" />
          ))}

          {/* Dimension labels */}
          <line x1="180" y1="224" x2="410" y2="224" stroke="#2563EB" strokeWidth="1.8" markerEnd="url(#arrow-blue)" />
          <SvgMath cx={295} cy={242} width={170} height={24} latex="T\;\text{(Time Steps)}" color="#1E40AF" fontSize={12} />

          <line x1="158" y1="85" x2="158" y2="205" stroke="#0891B2" strokeWidth="1.8" markerEnd="url(#arrow-teal)" />
          <SvgMath cx={148} cy={145} width={115} height={24} latex="B\;\text{(Batch)}" color="#0E7490" fontSize={12} align="right" />

          <line x1="426" y1="214" x2="492" y2="174" stroke="#EA580C" strokeWidth="1.8" markerEnd="url(#arrow-orange)" />
          <SvgMath cx={505} cy={195} width={150} height={24} latex="d_x\;\text{(Features)}" color="#9A3412" fontSize={12} align="left" />

          <rect x="498" y="55" width="166" height="72" rx="8" fill="#F8FAFC" stroke="#CBD5E1" />
          <text x="581" y="77" textAnchor="middle" fontSize="11" fontWeight="600" fill="#0F172A">PyTorch Convention</text>
          <text x="581" y="96" textAnchor="middle" fontSize="11" fill="#2563EB" fontFamily="IBM Plex Mono">batch_first=True</text>
          <SvgMath cx={581} cy={114} width={158} height={24} latex="\text{shape} = (B, T, d_x)" color="#475569" fontSize={11} />
        </svg>
      );

    case 'feedforward-vs-rnn':
      return (
        <svg viewBox="0 0 780 270" className="w-full h-auto" role="img" aria-label="Feedforward MLP vs CNN vs RNN comparison">
          <SharedDefs />
          {/* Panel 1: MLP */}
          <rect x="10" y="8" width="244" height="254" rx="10" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.4" />
          <text x="132" y="34" textAnchor="middle" fontSize="14.5" fontWeight="700" fill="#0F172A">Feedforward (MLP)</text>
          <text x="132" y="54" textAnchor="middle" fontSize="12" fill="#64748B">No state across time steps</text>

          <rect x="72" y="200" width="120" height="38" rx="7" fill="#EFF6FF" stroke="#2563EB" strokeWidth="1.6" />
          <SvgMath cx={132} cy={219} width={114} height={28} latex="x\;\text{(fixed)}" color="#1E40AF" fontSize={13} />
          <line x1="132" y1="200" x2="132" y2="164" stroke="#334155" strokeWidth="2" markerEnd="url(#arrow-navy)" />
          <SvgMath cx={143} cy={182} width={80} height={22} latex="W_{\text{pos}}" color="#475569" fontSize={11.5} align="left" />

          <rect x="64" y="116" width="136" height="44" rx="7" fill="#FFFFFF" stroke="#64748B" strokeWidth="1.6" />
          <SvgMath cx={132} cy={138} width={128} height={30} latex="h = \sigma(Wx)" color="#334155" fontSize={13.5} />
          <line x1="132" y1="116" x2="132" y2="82" stroke="#334155" strokeWidth="2" markerEnd="url(#arrow-navy)" />
          <SvgMath cx={132} cy={70} width={50} height={22} latex="y" color="#334155" fontSize={13} />

          {/* Panel 2: 1D CNN */}
          <rect x="268" y="8" width="244" height="254" rx="10" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.4" />
          <text x="390" y="34" textAnchor="middle" fontSize="14.5" fontWeight="700" fill="#0F172A">1D Convolution</text>
          <text x="390" y="54" textAnchor="middle" fontSize="12" fill="#0E7490">Fixed local window (k = 3)</text>

          {[304, 366, 428].map((x, idx) => (
            <g key={x}>
              <rect x={x} y="200" width="48" height="38" rx="6" fill="#EFF6FF" stroke="#2563EB" strokeWidth="1.6" />
              <SvgMath cx={x + 24} cy={219} width={44} height={26} latex={`x_{${idx + 1}}`} color="#1E40AF" fontSize={13.5} />
              <line
                x1={x + 24}
                y1="200"
                x2={362 + idx * 28}
                y2="164"
                stroke="#2563EB"
                strokeWidth="1.9"
                markerEnd="url(#arrow-blue)"
              />
            </g>
          ))}
          <rect x="325" y="116" width="130" height="44" rx="7" fill="#ECFEFF" stroke="#0891B2" strokeWidth="1.8" />
          <SvgMath cx={390} cy={138} width={122} height={30} latex="\text{Kernel } (k)" color="#0E7490" fontSize={13.5} />
          <line x1="390" y1="116" x2="390" y2="82" stroke="#0891B2" strokeWidth="2" markerEnd="url(#arrow-teal)" />
          <SvgMath cx={390} cy={70} width={50} height={22} latex="y_t" color="#0E7490" fontSize={13} />

          {/* Panel 3: RNN */}
          <rect x="526" y="8" width="244" height="254" rx="10" fill="#FFF7ED" stroke="#FDBA74" strokeWidth="1.6" />
          <text x="648" y="34" textAnchor="middle" fontSize="14.5" fontWeight="700" fill="#9A3412">Recurrent (RNN)</text>
          <text x="648" y="54" textAnchor="middle" fontSize="12" fontWeight="600" fill="#9A3412">Unbounded horizon</text>

          <rect x="582" y="200" width="104" height="38" rx="7" fill="#EFF6FF" stroke="#2563EB" strokeWidth="1.6" />
          <SvgMath cx={634} cy={219} width={96} height={28} latex="x_t" color="#1E40AF" fontSize={14} />
          <line x1="634" y1="200" x2="634" y2="164" stroke="#2563EB" strokeWidth="2" markerEnd="url(#arrow-blue)" />
          <SvgMath cx={645} cy={182} width={52} height={22} latex="W_{xh}" color="#1E40AF" fontSize={11.5} align="left" />

          <rect x="576" y="114" width="116" height="46" rx="8" fill="#FFFFFF" stroke="#EA580C" strokeWidth="2.2" />
          <SvgMath cx={634} cy={137} width={108} height={32} latex="h_t" color="#9A3412" fontSize={15} />
          <line x1="634" y1="114" x2="634" y2="82" stroke="#2563EB" strokeWidth="2" markerEnd="url(#arrow-blue)" />
          <SvgMath cx={634} cy={70} width={50} height={22} latex="y_t" color="#1E40AF" fontSize={13} />

          {/* Recurrent self-loop */}
          <path d="M 692 126 C 734 106, 734 168, 696 148" fill="none" stroke="#0891B2" strokeWidth="2.3" markerEnd="url(#arrow-teal)" />
          <SvgMath cx={726} cy={137} width={44} height={24} latex="W_{hh}" color="#0E7490" fontSize={12} align="left" />
        </svg>
      );

    case 'folded-vs-unrolled-loop':
    case 'weight-sharing-unroll':
      return (
        <svg viewBox="0 0 680 260" className="w-full h-auto" role="img" aria-label="Folded RNN vs Unrolled Graph with Shared Weights">
          <SharedDefs />
          {/* Left: Folded */}
          <text x="105" y="34" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0F172A">Folded Recurrence</text>
          <rect x="65" y="106" width="80" height="44" rx="8" fill="#FFF7ED" stroke="#EA580C" strokeWidth="2" />
          <SvgMath cx={105} cy={128} width={76} height={34} latex="h_t" color="#9A3412" fontSize={14} />
          <path d="M 145 116 C 188 94, 188 162, 149 140" fill="none" stroke="#0891B2" strokeWidth="2.2" markerEnd="url(#arrow-teal)" />
          <SvgMath cx={198} cy={128} width={46} height={24} latex="W_{hh}" color="#0E7490" fontSize={11.5} />
          <rect x="75" y="188" width="60" height="30" rx="6" fill="#EFF6FF" stroke="#2563EB" />
          <SvgMath cx={105} cy={203} width={56} height={24} latex="x_t" color="#1E40AF" fontSize={12} />
          <line x1="105" y1="188" x2="105" y2="154" stroke="#2563EB" strokeWidth="1.8" markerEnd="url(#arrow-blue)" />
          <line x1="105" y1="106" x2="105" y2="76" stroke="#2563EB" strokeWidth="1.8" markerEnd="url(#arrow-blue)" />
          <rect x="75" y="44" width="60" height="28" rx="6" fill="#EFF6FF" stroke="#2563EB" />
          <SvgMath cx={105} cy={58} width={56} height={24} latex="y_t" color="#1E40AF" fontSize={12} />

          {/* Divider */}
          <line x1="230" y1="30" x2="230" y2="235" stroke="#E2E8F0" strokeDasharray="4 4" />
          <SvgMath cx={230} cy={128} width={28} height={28} latex="\equiv" color="#64748B" fontSize={16} />

          {/* Right: Unrolled */}
          <text x="455" y="34" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0F172A">Unrolled Computational Graph (Shared Weights)</text>
          {[0, 1, 2].map((i) => {
            const cx = 315 + i * 135;
            return (
              <g key={i}>
                <rect x={cx - 30} y="106" width="60" height="44" rx="8" fill="#FFF7ED" stroke="#EA580C" strokeWidth="1.8" />
                <SvgMath cx={cx} cy={128} width={56} height={32} latex={`h_{${i + 1}}`} color="#9A3412" fontSize={13} />
                <rect x={cx - 24} y="188" width="48" height="28" rx="6" fill="#EFF6FF" stroke="#2563EB" />
                <SvgMath cx={cx} cy={202} width={44} height={24} latex={`x_{${i + 1}}`} color="#1E40AF" fontSize={12} />
                <line x1={cx} y1="188" x2={cx} y2="154" stroke="#2563EB" strokeWidth="1.6" markerEnd="url(#arrow-blue)" />
                <SvgMath cx={cx + 22} cy={171} width={40} height={20} latex="W_{xh}" color="#2563EB" fontSize={10} />
                <line x1={cx} y1="106" x2={cx} y2="78" stroke="#2563EB" strokeWidth="1.6" markerEnd="url(#arrow-blue)" />
                <SvgMath cx={cx + 22} cy={92} width={40} height={20} latex="W_{hy}" color="#2563EB" fontSize={10} />
                <rect x={cx - 24} y="46" width="48" height="28" rx="6" fill="#EFF6FF" stroke="#2563EB" />
                <SvgMath cx={cx} cy={60} width={44} height={24} latex={`y_{${i + 1}}`} color="#1E40AF" fontSize={12} />
                {i < 2 && (
                  <>
                    <line x1={cx + 30} y1="128" x2={cx + 101} y2="128" stroke="#0891B2" strokeWidth="2" markerEnd="url(#arrow-teal)" />
                    <SvgMath cx={cx + 66} cy={115} width={48} height={22} latex="W_{hh}" color="#0E7490" fontSize={11} />
                  </>
                )}
              </g>
            );
          })}
        </svg>
      );

    case 'overall-rnn-architecture':
    case 'basic-rnn-parameters':
    case 'step-computation-flow':
    case 'hidden-state-memory':
    case 'matrix-dimensions-map':
    case 'numerical-forward-graph':
      return (
        <svg viewBox="0 0 680 265" className="w-full h-auto" role="img" aria-label="Single RNN cell parameter and matrix dimension architecture">
          <SharedDefs />
          {/* Previous hidden */}
          <rect x="28" y="108" width="90" height="44" rx="8" fill="#ECFEFF" stroke="#0891B2" strokeWidth="1.6" />
          <SvgMath cx={73} cy={123} width={86} height={22} latex="h_{t-1}" color="#0E7490" fontSize={12.5} />
          <SvgMath cx={73} cy={141} width={86} height={20} latex="(d_h, 1)" color="#0E7490" fontSize={10} />

          {/* Input */}
          <rect x="28" y="192" width="90" height="44" rx="8" fill="#EFF6FF" stroke="#2563EB" strokeWidth="1.6" />
          <SvgMath cx={73} cy={207} width={86} height={22} latex="x_t" color="#1E40AF" fontSize={12.5} />
          <SvgMath cx={73} cy={225} width={86} height={20} latex="(d_x, 1)" color="#1E40AF" fontSize={10} />

          {/* Weight boxes */}
          <rect x="165" y="108" width="96" height="44" rx="6" fill="#FFFFFF" stroke="#0891B2" strokeWidth="1.5" />
          <SvgMath cx={213} cy={123} width={92} height={22} latex="W_{hh}" color="#0F172A" fontSize={12} />
          <SvgMath cx={213} cy={141} width={92} height={20} latex="(d_h \times d_h)" color="#64748B" fontSize={10} />

          <rect x="165" y="192" width="96" height="44" rx="6" fill="#FFFFFF" stroke="#2563EB" strokeWidth="1.5" />
          <SvgMath cx={213} cy={207} width={92} height={22} latex="W_{xh}" color="#0F172A" fontSize={12} />
          <SvgMath cx={213} cy={225} width={92} height={20} latex="(d_h \times d_x)" color="#64748B" fontSize={10} />

          <line x1="118" y1="130" x2="161" y2="130" stroke="#0891B2" strokeWidth="1.8" markerEnd="url(#arrow-teal)" />
          <line x1="118" y1="214" x2="161" y2="214" stroke="#2563EB" strokeWidth="1.8" markerEnd="url(#arrow-blue)" />

          {/* Sum + bias */}
          <circle cx="315" cy="166" r="20" fill="#FFF7ED" stroke="#EA580C" strokeWidth="1.8" />
          <SvgMath cx={315} cy={166} width={28} height={28} latex="+" color="#9A3412" fontSize={16} />
          <line x1="261" y1="130" x2="296" y2="155" stroke="#0891B2" strokeWidth="1.6" markerEnd="url(#arrow-teal)" />
          <line x1="261" y1="214" x2="296" y2="177" stroke="#2563EB" strokeWidth="1.6" markerEnd="url(#arrow-blue)" />
          <SvgMath cx={315} cy={218} width={96} height={22} latex="+ b_h\;(d_h)" color="#9A3412" fontSize={11} />
          <line x1="315" y1="204" x2="315" y2="189" stroke="#EA580C" strokeWidth="1.4" markerEnd="url(#arrow-orange)" />

          {/* Activation phi */}
          <rect x="372" y="144" width="76" height="44" rx="8" fill="#FFF7ED" stroke="#EA580C" strokeWidth="2" />
          <SvgMath cx={410} cy={159} width={72} height={22} latex="\phi(a_t)" color="#9A3412" fontSize={12.5} />
          <SvgMath cx={410} cy={176} width={72} height={20} latex="\tanh" color="#9A3412" fontSize={10} />
          <line x1="335" y1="166" x2="368" y2="166" stroke="#EA580C" strokeWidth="1.8" markerEnd="url(#arrow-orange)" />

          {/* Output h_t */}
          <rect x="488" y="144" width="84" height="44" rx="8" fill="#FFF7ED" stroke="#EA580C" strokeWidth="2" />
          <SvgMath cx={530} cy={159} width={80} height={22} latex="h_t" color="#9A3412" fontSize={13} />
          <SvgMath cx={530} cy={176} width={80} height={20} latex="(d_h, 1)" color="#9A3412" fontSize={10} />
          <line x1="448" y1="166" x2="484" y2="166" stroke="#EA580C" strokeWidth="1.8" markerEnd="url(#arrow-orange)" />

          {/* To t+1 */}
          <line x1="572" y1="166" x2="642" y2="166" stroke="#0891B2" strokeWidth="2" markerEnd="url(#arrow-teal)" />
          <SvgMath cx={614} cy={152} width={70} height={22} latex="\text{to } t+1" color="#0E7490" fontSize={10.5} />

          {/* Output projection W_hy */}
          <line x1="530" y1="144" x2="530" y2="108" stroke="#2563EB" strokeWidth="1.8" markerEnd="url(#arrow-blue)" />
          <rect x="466" y="62" width="128" height="42" rx="6" fill="#FFFFFF" stroke="#2563EB" strokeWidth="1.5" />
          <SvgMath cx={530} cy={76} width={122} height={22} latex="\psi(W_{hy}h_t + b_y)" color="#0F172A" fontSize={11} />
          <SvgMath cx={530} cy={94} width={122} height={20} latex="W_{hy}: (d_y \times d_h)" color="#64748B" fontSize={10} />
          <line x1="530" y1="62" x2="530" y2="42" stroke="#2563EB" strokeWidth="1.8" markerEnd="url(#arrow-blue)" />
          <rect x="488" y="10" width="84" height="28" rx="6" fill="#EFF6FF" stroke="#2563EB" />
          <SvgMath cx={530} cy={24} width={80} height={24} latex="y_t\;(d_y)" color="#1E40AF" fontSize={11.5} />
        </svg>
      );

    case 'one-to-one-baseline':
      return (
        <svg viewBox="0 0 460 280" className="w-full h-auto" role="img" aria-label="One-to-One static feedforward mapping">
          <SharedDefs />
          <rect
            x="60"
            y="14"
            width="340"
            height="252"
            rx="10"
            fill="#F0F9FF"
            stroke="#2563EB"
            strokeWidth="1.8"
          />
          <text x="230" y="36" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0F172A">
            One-to-One (T = 1)
          </text>

          {/* Output y */}
          <rect x="172" y="50" width="116" height="36" rx="7" fill="#EFF6FF" stroke="#2563EB" strokeWidth="1.8" />
          <SvgMath cx={230} cy={68} width={110} height={28} latex="y \in \mathbb{R}^{d_y}" color="#1E40AF" fontSize={13} />

          {/* h -> y */}
          <line x1="230" y1="124" x2="230" y2="90" stroke="#2563EB" strokeWidth="2" markerEnd="url(#arrow-blue)" />
          <SvgMath cx={242} cy={106} width={144} height={24} latex="\psi(W_{hy}h + b_y)" color="#1E40AF" fontSize={11.5} align="left" />

          {/* Hidden state h */}
          <rect x="172" y="124" width="116" height="42" rx="8" fill="#FFF7ED" stroke="#EA580C" strokeWidth="2" />
          <SvgMath cx={230} cy={145} width={110} height={30} latex="h \in \mathbb{R}^{d_h}" color="#9A3412" fontSize={13.5} />

          {/* No recurrent link indicator */}
          <line x1="292" y1="145" x2="322" y2="145" stroke="#94A3B8" strokeWidth="1.5" strokeDasharray="4 3" />
          <line x1="302" y1="139" x2="312" y2="151" stroke="#64748B" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="312" y1="139" x2="302" y2="151" stroke="#64748B" strokeWidth="1.8" strokeLinecap="round" />
          <SvgMath cx={326} cy={145} width={68} height={22} latex="\text{No } W_{hh}" color="#64748B" fontSize={11} align="left" />

          {/* x -> h */}
          <line x1="230" y1="210" x2="230" y2="170" stroke="#2563EB" strokeWidth="2" markerEnd="url(#arrow-blue)" />
          <SvgMath cx={242} cy={189} width={144} height={24} latex="\phi(W_{xh}x + b_h)" color="#1E40AF" fontSize={11.5} align="left" />

          {/* Input x */}
          <rect x="172" y="210" width="116" height="36" rx="7" fill="#EFF6FF" stroke="#2563EB" strokeWidth="1.8" />
          <SvgMath cx={230} cy={228} width={110} height={28} latex="x \in \mathbb{R}^{d_x}" color="#1E40AF" fontSize={13} />
        </svg>
      );

    case 'one-to-many-caption':
      return (
        <svg viewBox="0 0 480 280" className="w-full h-auto" role="img" aria-label="One-to-Many autoregressive sequence generation">
          <SharedDefs />
          <rect
            x="16"
            y="14"
            width="448"
            height="252"
            rx="10"
            fill="#F0F9FF"
            stroke="#2563EB"
            strokeWidth="1.8"
          />
          <text x="240" y="36" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0F172A">
            One-to-Many (1 → T)
          </text>

          {[0, 1, 2].map((step) => {
            const cx = 104 + step * 136;
            return (
              <g key={step}>
                {/* Output y_t */}
                <rect x={cx - 29} y="52" width="58" height="32" rx="6" fill="#EFF6FF" stroke="#2563EB" strokeWidth="1.8" />
                <SvgMath cx={cx} cy={68} width={54} height={26} latex={`y_{${step + 1}}`} color="#1E40AF" fontSize={13} />
                <line x1={cx} y1="124" x2={cx} y2="88" stroke="#2563EB" strokeWidth="1.9" markerEnd="url(#arrow-blue)" />

                {/* Hidden state h_t */}
                <rect x={cx - 32} y="124" width="64" height="40" rx="8" fill="#FFF7ED" stroke="#EA580C" strokeWidth="2" />
                <SvgMath cx={cx} cy={144} width={60} height={30} latex={`h_{${step + 1}}`} color="#9A3412" fontSize={13.5} />

                {/* Temporal W_hh edge */}
                {step < 2 && (
                  <>
                    <line x1={cx + 32} y1="144" x2={cx + 100} y2="144" stroke="#0891B2" strokeWidth="2" markerEnd="url(#arrow-teal)" />
                    <SvgMath cx={cx + 68} cy={130} width={52} height={22} latex="W_{hh}" color="#0E7490" fontSize={11} />
                  </>
                )}

                {/* Single initial input x_1 (z) at t = 1 only */}
                {step === 0 && (
                  <>
                    <line x1={cx} y1="204" x2={cx} y2="168" stroke="#2563EB" strokeWidth="1.9" markerEnd="url(#arrow-blue)" />
                    <rect x={cx - 36} y="204" width="72" height="34" rx="6" fill="#EFF6FF" stroke="#2563EB" strokeWidth="1.8" />
                    <SvgMath cx={cx} cy={221} width={68} height={26} latex="x_1\;(z)" color="#1E40AF" fontSize={12.5} />
                  </>
                )}

                {/* Time step label */}
                <SvgMath cx={cx} cy={252} width={56} height={20} latex={`t = ${step + 1}`} color="#64748B" fontSize={11} />
              </g>
            );
          })}
        </svg>
      );

    case 'many-to-one-sentiment':
      return (
        <svg viewBox="0 0 480 280" className="w-full h-auto" role="img" aria-label="Many-to-One sequence classification">
          <SharedDefs />
          <rect
            x="16"
            y="14"
            width="448"
            height="252"
            rx="10"
            fill="#F0F9FF"
            stroke="#2563EB"
            strokeWidth="1.8"
          />
          <text x="240" y="36" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0F172A">
            Many-to-One (T → 1)
          </text>

          {[0, 1, 2].map((step) => {
            const cx = 104 + step * 136;
            const isTerminal = step === 2;
            return (
              <g key={step}>
                {/* Terminal output only at t = T */}
                {isTerminal && (
                  <>
                    <rect x={cx - 34} y="52" width="68" height="32" rx="6" fill="#EFF6FF" stroke="#2563EB" strokeWidth="1.8" />
                    <SvgMath cx={cx} cy={68} width={64} height={26} latex="\hat{p}\;(y_T)" color="#1E40AF" fontSize={12.5} />
                    <line x1={cx} y1="124" x2={cx} y2="88" stroke="#2563EB" strokeWidth="1.9" markerEnd="url(#arrow-blue)" />
                  </>
                )}

                {/* Hidden state h_t */}
                <rect x={cx - 32} y="124" width="64" height="40" rx="8" fill="#FFF7ED" stroke="#EA580C" strokeWidth="2" />
                <SvgMath cx={cx} cy={144} width={60} height={30} latex={isTerminal ? 'h_T' : `h_{${step + 1}}`} color="#9A3412" fontSize={13.5} />

                {/* Temporal W_hh edge */}
                {step < 2 && (
                  <>
                    <line x1={cx + 32} y1="144" x2={cx + 100} y2="144" stroke="#0891B2" strokeWidth="2" markerEnd="url(#arrow-teal)" />
                    <SvgMath cx={cx + 68} cy={130} width={52} height={22} latex="W_{hh}" color="#0E7490" fontSize={11} />
                  </>
                )}

                {/* Sequential inputs x_1, x_2, x_3 */}
                <line x1={cx} y1="204" x2={cx} y2="168" stroke="#2563EB" strokeWidth="1.9" markerEnd="url(#arrow-blue)" />
                <rect x={cx - 29} y="204" width="58" height="34" rx="6" fill="#EFF6FF" stroke="#2563EB" strokeWidth="1.8" />
                <SvgMath cx={cx} cy={221} width={54} height={26} latex={isTerminal ? 'x_T' : `x_{${step + 1}}`} color="#1E40AF" fontSize={13} />

                {/* Time step label */}
                <SvgMath cx={cx} cy={252} width={72} height={20} latex={isTerminal ? 't = T' : `t = ${step + 1}`} color="#64748B" fontSize={11} />
              </g>
            );
          })}
        </svg>
      );

    case 'many-to-many-sync':
      return (
        <svg viewBox="0 0 480 280" className="w-full h-auto" role="img" aria-label="Synchronized Many-to-Many sequence labeling">
          <SharedDefs />
          <rect
            x="16"
            y="14"
            width="448"
            height="252"
            rx="10"
            fill="#F0F9FF"
            stroke="#2563EB"
            strokeWidth="1.8"
          />
          <text x="240" y="36" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0F172A">
            Many-to-Many (T → T)
          </text>

          {[0, 1, 2].map((step) => {
            const cx = 104 + step * 136;
            return (
              <g key={step}>
                {/* Output y_t at every step */}
                <rect x={cx - 29} y="52" width="58" height="32" rx="6" fill="#EFF6FF" stroke="#2563EB" strokeWidth="1.8" />
                <SvgMath cx={cx} cy={68} width={54} height={26} latex={`y_{${step + 1}}`} color="#1E40AF" fontSize={13} />
                <line x1={cx} y1="124" x2={cx} y2="88" stroke="#2563EB" strokeWidth="1.9" markerEnd="url(#arrow-blue)" />

                {/* Hidden state h_t */}
                <rect x={cx - 32} y="124" width="64" height="40" rx="8" fill="#FFF7ED" stroke="#EA580C" strokeWidth="2" />
                <SvgMath cx={cx} cy={144} width={60} height={30} latex={`h_{${step + 1}}`} color="#9A3412" fontSize={13.5} />

                {/* Temporal W_hh edge */}
                {step < 2 && (
                  <>
                    <line x1={cx + 32} y1="144" x2={cx + 100} y2="144" stroke="#0891B2" strokeWidth="2" markerEnd="url(#arrow-teal)" />
                    <SvgMath cx={cx + 68} cy={130} width={52} height={22} latex="W_{hh}" color="#0E7490" fontSize={11} />
                  </>
                )}

                {/* Input x_t at every step */}
                <line x1={cx} y1="204" x2={cx} y2="168" stroke="#2563EB" strokeWidth="1.9" markerEnd="url(#arrow-blue)" />
                <rect x={cx - 29} y="204" width="58" height="34" rx="6" fill="#EFF6FF" stroke="#2563EB" strokeWidth="1.8" />
                <SvgMath cx={cx} cy={221} width={54} height={26} latex={`x_{${step + 1}}`} color="#1E40AF" fontSize={13} />

                {/* Time step label */}
                <SvgMath cx={cx} cy={252} width={56} height={20} latex={`t = ${step + 1}`} color="#64748B" fontSize={11} />
              </g>
            );
          })}
        </svg>
      );

    case 'cardinality-taxonomy':
      return <CardinalityFlowDiagram />;

    case 'complete-sequence-pipeline': {
      const modes = [
        { title: 'One-to-One', ins: [1], outs: [1], active: false },
        { title: 'One-to-Many', ins: [0], outs: [0, 1, 2], active: false },
        { title: 'Many-to-One', ins: [0, 1, 2], outs: [2], active: false },
        { title: 'Many-to-Many', ins: [0, 1, 2], outs: [0, 1, 2], active: false },
      ];
      return (
        <svg viewBox="0 0 680 260" className="w-full h-auto" role="img" aria-label="Sequence architecture cardinalities">
          <SharedDefs />
          {modes.map((m, idx) => {
            const ox = 22 + idx * 164;
            return (
              <g key={m.title}>
                <rect
                  x={ox}
                  y="18"
                  width="148"
                  height="224"
                  rx="8"
                  fill={m.active ? '#F0F9FF' : '#F8FAFC'}
                  stroke={m.active ? '#2563EB' : '#CBD5E1'}
                  strokeWidth={m.active ? 1.8 : 1.2}
                />
                <text x={ox + 74} y="42" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0F172A">
                  {m.title}
                </text>
                {[0, 1, 2].map((step) => {
                  const sx = ox + 32 + step * 42;
                  const hasIn = m.ins.includes(step);
                  const hasOut = m.outs.includes(step);
                  const showState = idx > 0 || step === 1;
                  return (
                    <g key={step}>
                      {showState && (
                        <>
                          <rect x={sx - 13} y="114" width="26" height="28" rx="5" fill="#FFF7ED" stroke="#EA580C" strokeWidth="1.5" />
                          <SvgMath cx={sx} cy={128} width={24} height={24} latex="h" color="#9A3412" fontSize={11} />
                        </>
                      )}
                      {idx > 0 && step < 2 && (
                        <line x1={sx + 13} y1="128" x2={sx + 26} y2="128" stroke="#0891B2" strokeWidth="1.8" markerEnd="url(#arrow-teal)" />
                      )}
                      {hasIn && (
                        <>
                          <rect x={sx - 12} y="182" width="24" height="24" rx="4" fill="#EFF6FF" stroke="#2563EB" />
                          <SvgMath cx={sx} cy={194} width={22} height={22} latex="x" color="#1E40AF" fontSize={11} />
                          <line x1={sx} y1="182" x2={sx} y2="146" stroke="#2563EB" strokeWidth="1.5" markerEnd="url(#arrow-blue)" />
                        </>
                      )}
                      {hasOut && (
                        <>
                          <line x1={sx} y1="114" x2={sx} y2="86" stroke="#2563EB" strokeWidth="1.5" markerEnd="url(#arrow-blue)" />
                          <rect x={sx - 12} y="58" width="24" height="24" rx="4" fill="#EFF6FF" stroke="#2563EB" />
                          <SvgMath cx={sx} cy={70} width={22} height={22} latex="y" color="#1E40AF" fontSize={11} />
                        </>
                      )}
                    </g>
                  );
                })}
              </g>
            );
          })}
        </svg>
      );
    }

    case 'activation-curves': {
      const sampleCount = 41;
      const plotW = 214;
      const genPoints = (ox: number, fn: (a: number) => number, mapY: (v: number) => number) =>
        Array.from({ length: sampleCount })
          .map((_, i) => {
            const a = -4 + (8 * i) / (sampleCount - 1);
            const px = ox + 44 + (i * plotW) / (sampleCount - 1);
            const py = mapY(fn(a));
            return `${px.toFixed(1)},${py.toFixed(1)}`;
          })
          .join(' ');

      const cards = [
        {
          ox: 18,
          nameLatex: '\\tanh(a)',
          rangeLatex: '\\text{Range: } (-1, +1)',
          color: '#EA580C',
          yTicks: [
            { label: '+1', y: 62, dashed: true },
            { label: '0', y: 137, dashed: false },
            { label: '-1', y: 212, dashed: true },
          ],
          axisY: 137,
          dotY: 137,
          slopeLabel: "tanh'(0) = 1.0",
          slopePos: { x: 12, y: 22 },
          points: genPoints(18, (a) => Math.tanh(a), (v) => 137 - 75 * v),
        },
        {
          ox: 312,
          nameLatex: '\\sigma(a)\\;\\text{(Sigmoid)}',
          rangeLatex: '\\text{Range: } (0, 1)',
          color: '#0891B2',
          yTicks: [
            { label: '1.0', y: 66, dashed: true },
            { label: '0.5', y: 139, dashed: true },
            { label: '0.0', y: 212, dashed: false },
          ],
          axisY: 212,
          dotY: 139,
          slopeLabel: "σ'(0) = 0.25",
          slopePos: { x: 12, y: 18 },
          points: genPoints(312, (a) => 1 / (1 + Math.exp(-a)), (v) => 212 - 146 * v),
        },
        {
          ox: 606,
          nameLatex: '\\operatorname{ReLU}(a)',
          rangeLatex: '\\text{Range: } [0, \\infty)',
          color: '#2563EB',
          yTicks: [
            { label: '+4', y: 62, dashed: true },
            { label: '+2', y: 137, dashed: true },
            { label: '0', y: 212, dashed: false },
          ],
          axisY: 212,
          dotY: 212,
          slopeLabel: 'slope = 1 (a > 0)',
          slopePos: { x: -4, y: -56 },
          points: `${606 + 44},212 ${606 + 151},212 ${606 + 258},62`,
        },
      ];

      return (
        <svg viewBox="0 0 900 280" className="w-full h-auto" role="img" aria-label="Tanh, Sigmoid, and ReLU activation curves">
          <SharedDefs />
          {cards.map((c) => {
            const plotLeft = c.ox + 44;
            const plotRight = c.ox + 258;
            const plotCx = c.ox + 151;
            return (
              <g key={c.nameLatex}>
                <rect x={c.ox} y="10" width="276" height="260" rx="10" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.4" />
                <SvgMath cx={c.ox + 138} cy={30} width={220} height={28} latex={c.nameLatex} color="#0F172A" fontSize={14.5} />

                {/* White plot canvas */}
                <rect x={plotLeft} y="48" width={plotW} height="176" rx="6" fill="#FFFFFF" stroke="#E2E8F0" />

                {/* Horizontal reference gridlines & ticks */}
                {c.yTicks.map((yt) => (
                  <g key={yt.label}>
                    <line
                      x1={plotLeft}
                      y1={yt.y}
                      x2={plotRight}
                      y2={yt.y}
                      stroke={yt.dashed ? '#E2E8F0' : '#94A3B8'}
                      strokeWidth={yt.dashed ? 1.1 : 1.3}
                      strokeDasharray={yt.dashed ? '4 3' : undefined}
                    />
                    <text x={plotLeft - 6} y={yt.y + 3.5} textAnchor="end" fontSize="10" fill="#64748B">
                      {yt.label}
                    </text>
                  </g>
                ))}

                {/* Vertical a = 0 axis */}
                <line x1={plotCx} y1="50" x2={plotCx} y2="222" stroke="#94A3B8" strokeWidth="1.2" />

                {/* X-axis tick labels */}
                <text x={plotLeft + 8} y="236" textAnchor="start" fontSize="9.5" fill="#64748B">-4</text>
                <text x={plotCx} y="236" textAnchor="middle" fontSize="9.5" fill="#64748B">a = 0</text>
                <text x={plotRight - 8} y="236" textAnchor="end" fontSize="9.5" fill="#64748B">+4</text>

                {/* Exact activation curve */}
                <polyline
                  fill="none"
                  stroke={c.color}
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={c.points}
                />

                {/* Key operating point at a = 0 */}
                <circle cx={plotCx} cy={c.dotY} r="4.5" fill={c.color} stroke="#FFFFFF" strokeWidth="1.5" />
                <text
                  x={plotCx + c.slopePos.x}
                  y={c.dotY + c.slopePos.y}
                  fontSize="10.5"
                  fontWeight="600"
                  fill={c.color}
                >
                  {c.slopeLabel}
                </text>

                <SvgMath cx={c.ox + 138} cy={256} width={220} height={24} latex={c.rangeLatex} color="#334155" fontSize={12.5} />
              </g>
            );
          })}
        </svg>
      );
    }

    case 'sequence-loss-aggregation':
      return (
        <svg viewBox="0 0 640 365" className="w-full h-auto" role="img" aria-label="Sequence loss aggregation across unrolled time steps with masking and gradient feedback">
          <SharedDefs />
          {/* Total Sequence Loss Header Bar */}
          <rect x="14" y="8" width="612" height="44" rx="8" fill="#FFF1F2" stroke="#E11D48" strokeWidth="1.8" />
          <SvgMath cx={320} cy={30} width={596} height={36} latex="L = \sum_{t=1}^{T} m_t \, L_t(y_t, \hat{y}_t) = L_1 + L_2 + 0" color="#9F1239" fontSize={17} />

          {[
            { t: 1, masked: false, lossLatex: 'L_1' },
            { t: 2, masked: false, lossLatex: 'L_2' },
            { t: 3, masked: true, lossLatex: 'L_3 \\times 0' },
          ].map((step, i) => {
            const cx = 132 + i * 188;
            return (
              <g key={step.t}>
                {/* Upward aggregation arrow L_t -> L */}
                <line
                  x1={cx}
                  y1="70"
                  x2={cx}
                  y2="55"
                  stroke={step.masked ? '#94A3B8' : '#E11D48'}
                  strokeWidth={step.masked ? 1.5 : 2.2}
                  strokeDasharray={step.masked ? '4 3' : undefined}
                  markerEnd={step.masked ? undefined : 'url(#arrow-rose)'}
                />

                {/* Step Loss node L_t */}
                <rect
                  x={cx - 42}
                  y="70"
                  width="84"
                  height="34"
                  rx="7"
                  fill={step.masked ? '#F8FAFC' : '#FFF1F2'}
                  stroke={step.masked ? '#CBD5E1' : '#E11D48'}
                  strokeWidth={step.masked ? 1.4 : 1.8}
                  strokeDasharray={step.masked ? '4 2' : undefined}
                />
                <SvgMath
                  cx={cx}
                  cy={87}
                  width={78}
                  height={28}
                  latex={step.lossLatex}
                  color={step.masked ? '#64748B' : '#9F1239'}
                  fontSize={16.5}
                />

                {/* Ground truth target y_hat_t feeding L_t from left */}
                <rect
                  x={cx - 106}
                  y="73"
                  width="44"
                  height="28"
                  rx="5"
                  fill={step.masked ? '#F8FAFC' : '#EFF6FF'}
                  stroke={step.masked ? '#CBD5E1' : '#2563EB'}
                  strokeWidth="1.4"
                />
                <SvgMath
                  cx={cx - 84}
                  cy={87}
                  width={40}
                  height={24}
                  latex={step.masked ? '\\texttt{PAD}' : `\\hat{y}_{${step.t}}`}
                  color={step.masked ? '#64748B' : '#1E40AF'}
                  fontSize={step.masked ? 12.5 : 15}
                />
                <line
                  x1={cx - 62}
                  y1="87"
                  x2={cx - 45}
                  y2="87"
                  stroke={step.masked ? '#94A3B8' : '#2563EB'}
                  strokeWidth="1.6"
                  markerEnd={step.masked ? undefined : 'url(#arrow-blue)'}
                />

                {/* Prediction y_t -> L_t (forward) and backward gradient */}
                <line
                  x1={cx - 8}
                  y1="126"
                  x2={cx - 8}
                  y2="107"
                  stroke="#2563EB"
                  strokeWidth="1.9"
                  markerEnd="url(#arrow-blue)"
                />
                {!step.masked && (
                  <line
                    x1={cx + 8}
                    y1="104"
                    x2={cx + 8}
                    y2="123"
                    stroke="#E11D48"
                    strokeWidth="1.9"
                    strokeDasharray="3 2"
                    markerEnd="url(#arrow-rose)"
                  />
                )}

                {/* Prediction node y_t */}
                <rect x={cx - 30} y="126" width="60" height="30" rx="6" fill="#EFF6FF" stroke="#2563EB" strokeWidth="1.5" />
                <SvgMath cx={cx} cy={141} width={54} height={24} latex={`y_{${step.t}}`} color="#1E40AF" fontSize={16} />

                {/* h_t -> y_t arrow + backward gradient */}
                <line x1={cx - 8} y1="178" x2={cx - 8} y2="159" stroke="#2563EB" strokeWidth="1.9" markerEnd="url(#arrow-blue)" />
                {!step.masked && (
                  <line x1={cx + 8} y1="156" x2={cx + 8} y2="175" stroke="#E11D48" strokeWidth="1.9" strokeDasharray="3 2" markerEnd="url(#arrow-rose)" />
                )}

                {/* Hidden state h_t */}
                <rect x={cx - 35} y="178" width="70" height="38" rx="7" fill="#FFF7ED" stroke="#EA580C" strokeWidth="1.9" />
                <SvgMath cx={cx} cy={197} width={64} height={30} latex={`h_{${step.t}}`} color="#9A3412" fontSize={17} />

                {/* Input x_t below h_t */}
                <rect x={cx - 28} y="236" width="56" height="28" rx="6" fill="#EFF6FF" stroke="#2563EB" strokeWidth="1.4" />
                <SvgMath cx={cx} cy={250} width={50} height={24} latex={step.masked ? '\\texttt{PAD}' : `x_{${step.t}}`} color={step.masked ? '#64748B' : '#1E40AF'} fontSize={step.masked ? 13 : 15.5} />
                <line x1={cx} y1="236" x2={cx} y2="219" stroke={step.masked ? '#94A3B8' : '#2563EB'} strokeWidth="1.8" markerEnd="url(#arrow-blue)" />

                {/* Horizontal recurrent arrow h_t -> h_{t+1} */}
                {i < 2 && (
                  <>
                    <line x1={cx + 37} y1="190" x2={cx + 149} y2="190" stroke="#0891B2" strokeWidth="2.2" markerEnd="url(#arrow-teal)" />
                    <SvgMath cx={cx + 94} cy={172} width={68} height={24} latex="W_{hh}" color="#0E7490" fontSize={15} />
                    <line x1={cx + 150} y1="204" x2={cx + 40} y2="204" stroke="#E11D48" strokeWidth="1.8" strokeDasharray="3 2" markerEnd="url(#arrow-rose)" />
                  </>
                )}
              </g>
            );
          })}

          {/* Bottom Loss & Masking Rules Strip */}
          <rect x="14" y="280" width="612" height="76" rx="9" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.4" />
          <rect x="24" y="290" width="192" height="56" rx="7" fill="#FFFFFF" stroke="#E2E8F0" />
          <SvgMath cx={120} cy={318} width={186} height={46} latex="L_t^{\text{CE}} = -\sum_c \hat{y}_{t,c}\log p_{t,c}" color="#9F1239" fontSize={14} />

          <rect x="224" y="290" width="192" height="56" rx="7" fill="#FFFFFF" stroke="#E2E8F0" />
          <SvgMath cx={320} cy={318} width={186} height={46} latex="L_t^{\text{MSE}} = \frac{1}{2}\|y_t - \hat{y}_t\|_2^2" color="#1E40AF" fontSize={14} />

          <rect x="424" y="290" width="192" height="56" rx="7" fill="#FFF7ED" stroke="#FDBA74" />
          <SvgMath cx={520} cy={318} width={186} height={46} latex="m_t = 0 \implies \nabla_{y_t} L = 0" color="#9A3412" fontSize={14} />
        </svg>
      );

    case 'bptt-chain-rule':
      return (
        <svg viewBox="0 0 640 365" className="w-full h-auto" role="img" aria-label="BPTT chain rule across causal ancestors through temporal Jacobian products">
          <SharedDefs />
          {/* Top Chain-Rule Banner */}
          <rect x="14" y="8" width="612" height="48" rx="8" fill="#FFF1F2" stroke="#E11D48" strokeWidth="1.8" />
          <SvgMath
            cx={320}
            cy={32}
            width={596}
            height={42}
            latex="\frac{\partial L_3}{\partial W_{hh}} = \sum_{k=1}^{3} \frac{\partial L_3}{\partial h_3}\!\left(\prod_{j=k+1}^{3} \frac{\partial h_j}{\partial h_{j-1}}\right)\!\frac{\partial^+ h_k}{\partial W_{hh}}"
            color="#9F1239"
            fontSize={15}
          />

          {[1, 2, 3].map((k, i) => {
            const cx = 128 + i * 192;
            const isTarget = k === 3;
            return (
              <g key={k}>
                {/* Loss box L_k */}
                <rect
                  x={cx - 34}
                  y="70"
                  width="68"
                  height="32"
                  rx="6"
                  fill={isTarget ? '#FFE4E6' : '#F8FAFC'}
                  stroke={isTarget ? '#E11D48' : '#CBD5E1'}
                  strokeWidth={isTarget ? 1.9 : 1.4}
                />
                <SvgMath
                  cx={cx}
                  cy={86}
                  width={60}
                  height={26}
                  latex={`L_{${k}}`}
                  color={isTarget ? '#9F1239' : '#64748B'}
                  fontSize={16.5}
                />

                {/* Forward h_k -> L_k and backward dL_3/dh_3 */}
                <line
                  x1={cx - 8}
                  y1="128"
                  x2={cx - 8}
                  y2="105"
                  stroke={isTarget ? '#2563EB' : '#94A3B8'}
                  strokeWidth="1.7"
                  markerEnd={isTarget ? 'url(#arrow-blue)' : undefined}
                />
                {isTarget && (
                  <>
                    <line
                      x1={cx + 8}
                      y1="102"
                      x2={cx + 8}
                      y2="125"
                      stroke="#E11D48"
                      strokeWidth="2.3"
                      strokeDasharray="3 2"
                      markerEnd="url(#arrow-rose)"
                    />
                    <SvgMath cx={cx + 54} cy={113} width={86} height={28} latex="\frac{\partial L_3}{\partial h_3}" color="#BE123C" fontSize={14.5} />
                  </>
                )}

                {/* Hidden state h_k */}
                <rect x={cx - 36} y="128" width="72" height="38" rx="7" fill="#FFF7ED" stroke="#EA580C" strokeWidth="1.9" />
                <SvgMath cx={cx} cy={147} width={64} height={30} latex={`h_{${k}}`} color="#9A3412" fontSize={17} />

                {/* Input x_k feeding h_k diagonally from bottom-left */}
                <rect x={cx - 72} y="194" width="44" height="28" rx="5" fill="#EFF6FF" stroke="#2563EB" strokeWidth="1.4" />
                <SvgMath cx={cx - 50} cy={208} width={40} height={24} latex={`x_{${k}}`} color="#1E40AF" fontSize={15} />
                <line x1={cx - 45} y1="194" x2={cx - 17} y2="169" stroke="#2563EB" strokeWidth="1.6" markerEnd="url(#arrow-blue)" />

                {/* Immediate contribution dh_k+/dW_hh down into shared weight bar */}
                <line x1={cx + 10} y1="167" x2={cx + 10} y2="233" stroke="#E11D48" strokeWidth="1.9" strokeDasharray="3 2" markerEnd="url(#arrow-rose)" />
                <SvgMath cx={cx + 54} cy={202} width={82} height={30} latex={`\\frac{\\partial^+ h_{${k}}}{\\partial W_{hh}}`} color="#BE123C" fontSize={14.5} />

                {/* Horizontal forward W_hh & backward temporal Jacobian arrows */}
                {i < 2 && (
                  <>
                    <line x1={cx + 38} y1="139" x2={cx + 152} y2="139" stroke="#0891B2" strokeWidth="2.1" markerEnd="url(#arrow-teal)" />
                    <SvgMath cx={cx + 96} cy={123} width={66} height={24} latex="W_{hh}" color="#0E7490" fontSize={15} />
                    <line x1={cx + 153} y1="156" x2={cx + 41} y2="156" stroke="#E11D48" strokeWidth="2.3" strokeDasharray="4 2" markerEnd="url(#arrow-rose)" />
                    <SvgMath cx={cx + 96} cy={174} width={96} height={28} latex={`\\frac{\\partial h_{${k + 1}}}{\\partial h_{${k}}}`} color="#BE123C" fontSize={14.5} />
                  </>
                )}
              </g>
            );
          })}

          {/* Shared Weight Gradient Collector Bar */}
          <rect x="14" y="236" width="612" height="36" rx="7" fill="#EFF6FF" stroke="#2563EB" strokeWidth="1.6" />
          <SvgMath
            cx={320}
            cy={254}
            width={590}
            height={30}
            latex="\text{Shared } W_{hh}\text{ sums gradient paths from } k \in \{1, 2, 3\}"
            color="#1E3A8A"
            fontSize={15}
          />

          {/* Bottom 3 Causal Path Cards */}
          <rect x="14" y="282" width="612" height="74" rx="9" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.4" />
          <rect x="24" y="292" width="192" height="54" rx="7" fill="#FFFFFF" stroke="#E2E8F0" />
          <SvgMath cx={120} cy={319} width={186} height={46} latex="k{=}1:\; \frac{\partial L_3}{\partial h_3}\frac{\partial h_3}{\partial h_2}\frac{\partial h_2}{\partial h_1}\frac{\partial^+ h_1}{\partial W_{hh}}" color="#9F1239" fontSize={12.8} />

          <rect x="224" y="292" width="192" height="54" rx="7" fill="#FFFFFF" stroke="#E2E8F0" />
          <SvgMath cx={320} cy={319} width={186} height={46} latex="k{=}2:\; \frac{\partial L_3}{\partial h_3}\frac{\partial h_3}{\partial h_2}\frac{\partial^+ h_2}{\partial W_{hh}}" color="#9F1239" fontSize={13.8} />

          <rect x="424" y="292" width="192" height="54" rx="7" fill="#FFF7ED" stroke="#FDBA74" />
          <SvgMath cx={520} cy={319} width={186} height={46} latex="k{=}3:\; \frac{\partial L_3}{\partial h_3}\frac{\partial^+ h_3}{\partial W_{hh}}" color="#9A3412" fontSize={14.8} />
        </svg>
      );

    case 'bptt-gradient-accumulation':
      return (
        <svg viewBox="0 0 640 365" className="w-full h-auto" role="img" aria-label="Reverse-mode BPTT O(T) recursion merging direct and future gradients into outer-product buffers">
          <SharedDefs />
          {/* Top Sweep Header */}
          <rect x="14" y="8" width="612" height="40" rx="8" fill="#EFF6FF" stroke="#2563EB" strokeWidth="1.7" />
          <SvgMath
            cx={320}
            cy={28}
            width={596}
            height={32}
            latex="\text{Reverse-Mode Sweep } (t = T \to 1): \quad O(T) \text{ time vs. } O(T^2) \text{ naive}"
            color="#1E3A8A"
            fontSize={15}
          />

          {/* Direct output loss L_t at top-center */}
          <rect x="282" y="58" width="116" height="32" rx="6" fill="#FFF1F2" stroke="#E11D48" strokeWidth="1.7" />
          <SvgMath cx={340} cy={74} width={108} height={26} latex="\text{Loss } L_t" color="#9F1239" fontSize={15} />
          <line x1="340" y1="90" x2="340" y2="120" stroke="#E11D48" strokeWidth="2.1" strokeDasharray="3 2" markerEnd="url(#arrow-rose)" />
          <SvgMath cx={414} cy={104} width={132} height={28} latex="W_{hy}^\top \frac{\partial L_t}{\partial y_t}" color="#BE123C" fontSize={14.5} />

          {/* Future error delta_a^(t+1) at right */}
          <rect x="500" y="122" width="126" height="42" rx="8" fill="#FFF7ED" stroke="#EA580C" strokeWidth="1.8" />
          <SvgMath cx={563} cy={143} width={116} height={32} latex="\delta_a^{(t+1)}" color="#9A3412" fontSize={16.5} />
          <line x1="500" y1="143" x2="362" y2="143" stroke="#E11D48" strokeWidth="2.2" strokeDasharray="4 2" markerEnd="url(#arrow-rose)" />
          <SvgMath cx={430} cy={124} width={126} height={26} latex="W_{hh}^\top \delta_a^{(t+1)}" color="#BE123C" fontSize={14.5} />

          {/* Merge + circle */}
          <circle cx="340" cy="143" r="19" fill="#FFF1F2" stroke="#E11D48" strokeWidth="2" />
          <text x="340" y="150" textAnchor="middle" fontSize="21" fontWeight="700" fill="#9F1239">+</text>

          {/* Running state gradient delta_h^(t) arrow -> tanh' gate */}
          <line x1="321" y1="143" x2="275" y2="143" stroke="#E11D48" strokeWidth="2.1" markerEnd="url(#arrow-rose)" />
          <SvgMath cx={298} cy={124} width={52} height={26} latex="\delta_h^{(t)}" color="#BE123C" fontSize={15} />

          {/* Hadamard gate (1 - h_t^2) */}
          <rect x="164" y="121" width="108" height="44" rx="8" fill="#ECFEFF" stroke="#0891B2" strokeWidth="1.8" />
          <SvgMath cx={218} cy={143} width={100} height={32} latex="\odot (1 - h_t^2)" color="#0E7490" fontSize={15.5} />

          {/* Gate -> delta_a^(t) */}
          <line x1="164" y1="143" x2="125" y2="143" stroke="#E11D48" strokeWidth="2.1" markerEnd="url(#arrow-rose)" />

          {/* Pre-activation error delta_a^(t) */}
          <rect x="18" y="121" width="104" height="44" rx="8" fill="#FFE4E6" stroke="#E11D48" strokeWidth="2" />
          <SvgMath cx={70} cy={143} width={96} height={32} latex="\delta_a^{(t)}" color="#9F1239" fontSize={17} />

          {/* Bus distributing delta_a^(t) down to propagation and 3 accumulation buffers */}
          <line x1="70" y1="165" x2="70" y2="186" stroke="#E11D48" strokeWidth="2" />
          <line x1="70" y1="186" x2="555" y2="186" stroke="#E11D48" strokeWidth="2" />
          {[87, 244, 402, 555].map((bx) => (
            <line key={bx} x1={bx} y1="186" x2={bx} y2="205" stroke="#E11D48" strokeWidth="1.9" markerEnd="url(#arrow-rose)" />
          ))}

          {/* Row of 4 output/accumulation boxes */}
          <rect x="14" y="208" width="146" height="58" rx="7" fill="#FFF7ED" stroke="#EA580C" strokeWidth="1.7" />
          <text x="87" y="226" textAnchor="middle" fontSize="12" fontWeight="700" fill="#9A3412">Propagate to t−1</text>
          <SvgMath cx={87} cy={248} width={138} height={28} latex="W_{hh}^\top \delta_a^{(t)}" color="#9A3412" fontSize={15} />

          <rect x="168" y="208" width="152" height="58" rx="7" fill="#EFF6FF" stroke="#2563EB" strokeWidth="1.6" />
          <text x="244" y="226" textAnchor="middle" fontSize="12" fontWeight="700" fill="#1E40AF">Accumulate dW_hh</text>
          <SvgMath cx={244} cy={248} width={144} height={28} latex="\mathrel{+}= \delta_a^{(t)} h_{t-1}^\top" color="#1E40AF" fontSize={15} />

          <rect x="328" y="208" width="148" height="58" rx="7" fill="#EFF6FF" stroke="#2563EB" strokeWidth="1.6" />
          <text x="402" y="226" textAnchor="middle" fontSize="12" fontWeight="700" fill="#1E40AF">Accumulate dW_xh</text>
          <SvgMath cx={402} cy={248} width={140} height={28} latex="\mathrel{+}= \delta_a^{(t)} x_t^\top" color="#1E40AF" fontSize={15} />

          <rect x="484" y="208" width="142" height="58" rx="7" fill="#EFF6FF" stroke="#2563EB" strokeWidth="1.6" />
          <text x="555" y="226" textAnchor="middle" fontSize="12" fontWeight="700" fill="#1E40AF">Accumulate db_h</text>
          <SvgMath cx={555} cy={248} width={134} height={28} latex="\mathrel{+}= \delta_a^{(t)}" color="#1E40AF" fontSize={15} />

          {/* Bottom 3-Step Summary Strip */}
          <rect x="14" y="280" width="612" height="76" rx="9" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.4" />
          <rect x="24" y="290" width="192" height="56" rx="7" fill="#FFFFFF" stroke="#E2E8F0" />
          <SvgMath cx={120} cy={318} width={186} height={46} latex="1.\; \delta_h^{(t)} = d_{\text{local}} + d_{\text{next}}" color="#9F1239" fontSize={14} />

          <rect x="224" y="290" width="192" height="56" rx="7" fill="#FFFFFF" stroke="#E2E8F0" />
          <SvgMath cx={320} cy={318} width={186} height={46} latex="2.\; \delta_a^{(t)} = \delta_h^{(t)} \odot (1 - h_t^2)" color="#0E7490" fontSize={14} />

          <rect x="424" y="290" width="192" height="56" rx="7" fill="#FFF7ED" stroke="#FDBA74" />
          <SvgMath cx={520} cy={318} width={186} height={46} latex="3.\; \text{Reuse } x_t, h_{t-1} \text{ cache}" color="#9A3412" fontSize={14} />
        </svg>
      );

    case 'exploding-gradient-clipping':
      return (
        <svg viewBox="0 0 640 365" className="w-full h-auto" role="img" aria-label="Exploding gradient cliff and global L2 norm clipping projection onto radius theta sphere">
          <SharedDefs />
          {/* Top Summary Banner */}
          <rect x="14" y="8" width="612" height="42" rx="8" fill="#FFF1F2" stroke="#E11D48" strokeWidth="1.8" />
          <SvgMath
            cx={320}
            cy={29}
            width={596}
            height={34}
            latex="s = \min\!\left(1,\; \frac{\theta}{\|g\|_2}\right), \qquad g_{\text{clip}} = s \cdot g \;\;\text{preserves gradient direction}"
            color="#9F1239"
            fontSize={15}
          />

          {/* Panel 1 (Left): Loss Landscape Cliff */}
          <rect x="14" y="60" width="298" height="214" rx="10" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.4" />
          <text x="163" y="83" textAnchor="middle" fontSize="14" fontWeight="700" fill="#0F172A">
            1. Loss Cliff vs. Clipped Step
          </text>
          {/* Axes */}
          <line x1="46" y1="244" x2="294" y2="244" stroke="#94A3B8" strokeWidth="1.5" />
          <line x1="46" y1="244" x2="46" y2="96" stroke="#94A3B8" strokeWidth="1.5" />
          <SvgMath cx={30} cy={110} width={30} height={22} latex="L(w)" color="#475569" fontSize={12.5} />
          <SvgMath cx={292} cy={259} width={24} height={20} latex="w" color="#475569" fontSize={13} />

          {/* Valley + Steep Cliff curve (passes exactly through (66,138), (148,228), (198,179)) */}
          <path
            d="M 58 118 Q 84 228 138 228 L 172 228 C 190 228, 198 190, 210 112 L 288 108"
            fill="none"
            stroke="#334155"
            strokeWidth="2.6"
          />
          <text x="252" y="128" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#475569">High-loss cliff</text>

          {/* Current iterate w_t on the steep cliff face */}
          <circle cx="198" cy="179" r="5" fill="#0F172A" />
          <SvgMath cx={224} cy={180} width={34} height={22} latex="w_t" color="#0F172A" fontSize={13.5} />

          {/* Unclipped exploding SGD step: overshoots entire valley leftward onto opposite wall */}
          <path
            d="M 196 175 Q 132 106 67 139"
            fill="none"
            stroke="#E11D48"
            strokeWidth="2.4"
            strokeDasharray="5 3"
            markerEnd="url(#arrow-rose)"
          />
          <circle cx="64" cy="141" r="5" fill="#E11D48" />
          <text x="132" y="106" textAnchor="middle" fontSize="12" fontWeight="700" fill="#BE123C">
            Uncapped jump (overshoots!)
          </text>

          {/* Clipped stable SGD step: lands cleanly at the valley minimum */}
          <line x1="194" y1="183" x2="152" y2="224" stroke="#0891B2" strokeWidth="2.8" markerEnd="url(#arrow-teal)" />
          <circle cx="148" cy="228" r="5.5" fill="#0891B2" />
          <text x="132" y="198" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0E7490">
            Clipped step
          </text>
          <text x="150" y="261" textAnchor="middle" fontSize="11" fontWeight="600" fill="#0E7490">
            Safe minimum
          </text>

          {/* Panel 2 (Right): L2 Norm Sphere Projection */}
          <rect x="326" y="60" width="300" height="214" rx="10" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.4" />
          <text x="476" y="83" textAnchor="middle" fontSize="14" fontWeight="700" fill="#0F172A">
            2. Projection onto Radius θ Sphere
          </text>

          {/* Axes centered at (412, 206), kept cleanly inside panel [326..626, 60..274] */}
          <line x1="348" y1="206" x2="612" y2="206" stroke="#94A3B8" strokeWidth="1.4" />
          <line x1="412" y1="262" x2="412" y2="96" stroke="#94A3B8" strokeWidth="1.4" />
          <SvgMath cx={582} cy={224} width={66} height={24} latex="\nabla W_{xh}" color="#475569" fontSize={14} />
          <SvgMath cx={376} cy={106} width={66} height={24} latex="\nabla W_{hh}" color="#475569" fontSize={14} />

          {/* Clipping circle of radius r = 48 (theta = 5.0): bounds [364..460, 158..254] */}
          <circle cx="412" cy="206" r="48" fill="#ECFEFF" fillOpacity="0.7" stroke="#0891B2" strokeWidth="2.1" strokeDasharray="4 3" />
          <text x="334" y="156" textAnchor="start" fontSize="12" fontWeight="700" fill="#0E7490">‖g‖₂ = θ</text>

          {/* Unclipped vector g = (6, 8), norm 10 -> r*2 = 96: (412 + 57.6, 206 - 76.8) = (469.6, 129.2) */}
          <line x1="412" y1="206" x2="468" y2="132" stroke="#E11D48" strokeWidth="2.5" strokeDasharray="5 3" markerEnd="url(#arrow-rose)" />
          <circle cx="470" cy="129" r="4" fill="#E11D48" />
          <SvgMath cx={544} cy={128} width={126} height={28} latex="g\;(\|g\|_2{=}10)" color="#BE123C" fontSize={14.5} />

          {/* Clipped collinear vector g_clip = (3, 4), norm 5 -> r = 48: (412 + 28.8, 206 - 38.4) = (440.8, 167.6) */}
          <line x1="412" y1="206" x2="439" y2="170" stroke="#2563EB" strokeWidth="3.4" markerEnd="url(#arrow-blue)" />
          <circle cx="441" cy="168" r="4.5" fill="#2563EB" />
          <SvgMath cx={530} cy={172} width={132} height={28} latex="g_{\text{clip}}\;(\theta{=}5)" color="#1E40AF" fontSize={14.5} />

          <text x="536" y="258" textAnchor="middle" fontSize="12" fontWeight="600" fill="#1E40AF">
            Collinear (same angle!)
          </text>

          {/* Bottom 3-Box Rule Strip */}
          <rect x="14" y="284" width="612" height="72" rx="9" fill="#FFF7ED" stroke="#FDBA74" strokeWidth="1.4" />
          <rect x="24" y="294" width="192" height="52" rx="7" fill="#FFFFFF" stroke="#FED7AA" />
          <SvgMath cx={120} cy={320} width={186} height={42} latex="\|g\|_2 = \sqrt{\|\nabla W_{xh}\|^2 + \|\nabla W_{hh}\|^2}" color="#0F172A" fontSize={12.8} />

          <rect x="224" y="294" width="192" height="52" rx="7" fill="#FFFFFF" stroke="#FED7AA" />
          <SvgMath cx={320} cy={320} width={186} height={42} latex="s = \frac{\theta}{\|g\|_2} = \frac{5}{10} = 0.50" color="#9F1239" fontSize={14.5} />

          <rect x="424" y="294" width="192" height="52" rx="7" fill="#EFF6FF" stroke="#BFDBFE" />
          <SvgMath cx={520} cy={320} width={186} height={42} latex="\frac{\|\nabla W_{xh}\|}{\|\nabla W_{hh}\|} = \frac{3}{4} \text{ invariant}" color="#1E3A8A" fontSize={13.8} />
        </svg>
      );

    case 'truncated-bptt-padding':
      return <TruncatedBpttFlowDiagram />;

    case 'vanishing-gradient-decay':
      return (
        <svg viewBox="0 0 680 265" className="w-full h-auto" role="img" aria-label="Backpropagation Through Time forward and backward gradient flow">
          <SharedDefs />
          {/* Loss nodes */}
          {[0, 1, 2].map((i) => {
            const cx = 140 + i * 185;
            return (
              <g key={i}>
                <rect x={cx - 28} y="20" width="56" height="28" rx="6" fill="#FFF1F2" stroke="#E11D48" strokeWidth="1.5" />
                <SvgMath cx={cx} cy={34} width={52} height={24} latex={`L_{${i + 1}}`} color="#9F1239" fontSize={12.5} />
                <line x1={cx} y1="90" x2={cx} y2="52" stroke="#2563EB" strokeWidth="1.6" markerEnd="url(#arrow-blue)" />

                <rect x={cx - 34} y="90" width="68" height="42" rx="8" fill="#FFF7ED" stroke="#EA580C" strokeWidth="1.8" />
                <SvgMath cx={cx} cy={111} width={64} height={34} latex={`h_{${i + 1}}`} color="#9A3412" fontSize={13.5} />

                <rect x={cx - 24} y="172" width="48" height="28" rx="6" fill="#EFF6FF" stroke="#2563EB" />
                <SvgMath cx={cx} cy={186} width={44} height={24} latex={`x_{${i + 1}}`} color="#1E40AF" fontSize={12} />
                <line x1={cx} y1="172" x2={cx} y2="136" stroke="#2563EB" strokeWidth="1.6" markerEnd="url(#arrow-blue)" />

                {/* Forward temporal arrow */}
                {i < 2 && (
                  <>
                    <line x1={cx + 36} y1="104" x2={cx + 146} y2="104" stroke="#0891B2" strokeWidth="2" markerEnd="url(#arrow-teal)" />
                    <SvgMath cx={cx + 92} cy={90} width={110} height={22} latex="\text{Forward } W_{hh}" color="#0E7490" fontSize={10.5} />
                    {/* Backward BPTT gradient arrow */}
                    <line x1={cx + 148} y1="124" x2={cx + 38} y2="124" stroke="#E11D48" strokeWidth="2" strokeDasharray="4 2" markerEnd="url(#arrow-rose)" />
                    <SvgMath cx={cx + 92} cy={142} width={110} height={24} latex={`\\partial h_{${i + 2}} / \\partial h_{${i + 1}}`} color="#BE123C" fontSize={10.5} />
                  </>
                )}
              </g>
            );
          })}
          <rect x="45" y="212" width="590" height="40" rx="6" fill="#F8FAFC" stroke="#CBD5E1" />
          <SvgMath
            cx={340}
            cy={232}
            width={576}
            height={36}
            color="#334155"
            fontSize={11}
            latex="\text{Jacobian Product: } \prod (\operatorname{diag}(\phi')\, W_{hh}) \text{ decays when } \sigma_{\max}(W_{hh}) < 1"
          />
        </svg>
      );

    default:
      return null;
  }
}
