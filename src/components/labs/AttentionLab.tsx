import { RotateCcw } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { InlineMath } from '../EquationRenderer';
import { SvgMath } from '../diagrams/FoundationsDiagrams';

const SOURCE_TOKENS = [
  { word: 'Le', vec: [0.9, 0.1, 0.2] },
  { word: 'chat', vec: [0.2, 0.95, 0.1] },
  { word: 'dort', vec: [0.1, 0.2, 0.95] },
  { word: 'sur', vec: [0.7, 0.4, 0.3] },
  { word: 'tapis', vec: [0.3, 0.75, 0.65] },
];

const DECODER_PRESETS = [
  { token: 'The', query: [2.4, 0.2, 0.3] },
  { token: 'cat', query: [0.3, 2.6, 0.2] },
  { token: 'sleeps', query: [0.2, 0.4, 2.7] },
  { token: 'on-mat', query: [0.9, 1.3, 1.2] },
];

type ScoreMode = 'dot' | 'scaled-dot' | 'additive';

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function computeAttention(query: number[], mode: ScoreMode) {
  const scores = SOURCE_TOKENS.map((src) => {
    if (mode === 'dot') {
      return query[0] * src.vec[0] + query[1] * src.vec[1] + query[2] * src.vec[2];
    }
    if (mode === 'scaled-dot') {
      const dot = query[0] * src.vec[0] + query[1] * src.vec[1] + query[2] * src.vec[2];
      return dot / Math.sqrt(3);
    }
    // Additive Bahdanau alignment proxy: v^T tanh(W h_t + U s_i)
    return (
      Math.tanh(0.7 * query[0] + 0.9 * src.vec[0]) +
      Math.tanh(0.7 * query[1] + 0.9 * src.vec[1]) +
      Math.tanh(0.7 * query[2] + 0.9 * src.vec[2])
    );
  });

  const maxScore = Math.max(...scores);
  const exps = scores.map((s) => Math.exp(s - maxScore));
  const sumExp = exps.reduce((a, b) => a + b, 0);
  const weights = exps.map((e) => e / sumExp);

  const context = [0, 1, 2].map((dim) =>
    SOURCE_TOKENS.reduce((acc, src, i) => acc + weights[i] * src.vec[dim], 0)
  );

  return { scores, weights, context };
}

interface AttentionLabProps {
  forceDesktopLayout?: boolean;
}

export const AttentionLab: React.FC<AttentionLabProps> = ({
  forceDesktopLayout = false,
}) => {
  const [stepIdx, setStepIdx] = useState(1);
  const [mode, setMode] = useState<ScoreMode>('dot');
  const [focusBoost, setFocusBoost] = useState(1.0);
  const [qVec, setQVec] = useState<[number, number, number]>([0.3, 2.6, 0.2]);

  const selectStepPreset = (idx: number) => {
    setStepIdx(idx);
    const p = DECODER_PRESETS[idx].query;
    setQVec([p[0], p[1], p[2]]);
  };

  const handleReset = () => {
    setStepIdx(1);
    setMode('dot');
    setFocusBoost(1.0);
    setQVec([0.3, 2.6, 0.2]);
  };

  const effectiveQuery = useMemo(
    () => [qVec[0] * focusBoost, qVec[1] * focusBoost, qVec[2] * focusBoost],
    [qVec, focusBoost]
  );

  const current = useMemo(
    () => computeAttention(effectiveQuery, mode),
    [effectiveQuery, mode]
  );

  let topIdx = 0;
  for (let i = 1; i < current.weights.length; i++) {
    if (current.weights[i] > current.weights[topIdx]) topIdx = i;
  }
  const minScore = Math.min(...current.scores);
  const maxScore = Math.max(...current.scores);

  const scoreFormulaLatex =
    mode === 'dot'
      ? 'e_{t,i} = h_t^\\top s_i'
      : mode === 'scaled-dot'
      ? 'e_{t,i} = \\frac{h_t^\\top s_i}{\\sqrt{d_k}}'
      : 'e_{t,i} = v_a^\\top \\tanh(W_a h_t + U_a s_i)';

  return (
    <div className="flex h-full min-h-0 flex-col rounded-lg border border-slate-200 bg-white p-3.5">
      {/* Header: Clean Title + Scoring Mode Switcher + Reset (no unrelated color legend) */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2.5 border-b border-slate-100 pb-2 shrink-0">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-sm font-semibold text-slate-800">
            Architectural &amp; Signal Flow Diagram
          </span>
          <div className="hidden sm:flex items-center gap-1 rounded-md bg-slate-100 p-0.5">
            {DECODER_PRESETS.map((d, idx) => (
              <button
                key={d.token}
                type="button"
                onClick={() => selectStepPreset(idx)}
                className={`rounded px-2 py-0.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  stepIdx === idx
                    ? 'bg-white text-blue-800 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <InlineMath latex={`t=${idx + 1}`} />: &ldquo;{d.token}&rdquo;
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-md bg-slate-100 p-0.5">
            {([
              ['dot', 'Dot'],
              ['scaled-dot', 'Scaled Dot'],
              ['additive', 'Additive'],
            ] as Array<[ScoreMode, string]>).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setMode(key)}
                className={`rounded px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  mode === key
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Main Split: Sliders + Equations (Left) & Enlarged Reactive Attention Diagram (Right) */}
      <div
        className={`grid flex-1 min-h-0 gap-4 items-stretch ${
          forceDesktopLayout ? 'grid-cols-12' : 'grid-cols-1 lg:grid-cols-12'
        }`}
      >
        {/* Left: Query Sliders + Softmax Share Meter + Complete Attention Equations */}
        <div
          className={`flex flex-col justify-between rounded-lg border border-slate-200 bg-slate-50/60 p-3 ${
            forceDesktopLayout ? 'col-span-4' : 'lg:col-span-4'
          }`}
        >
          <div className="space-y-2.5">
            <div className="grid grid-cols-2 gap-x-3 gap-y-2">
              <label className="block text-[13px] text-slate-700">
                <span className="flex items-center justify-between font-medium">
                  <span>
                    Scale <InlineMath latex="\beta" />
                  </span>
                  <span className="font-mono font-semibold text-blue-700 tabular-nums">
                    {focusBoost.toFixed(1)}×
                  </span>
                </span>
                <input
                  type="range"
                  min={0.4}
                  max={2.4}
                  step={0.1}
                  value={focusBoost}
                  onChange={(e) => setFocusBoost(Number(e.target.value))}
                  className="mt-1 w-full accent-blue-600 cursor-pointer"
                />
              </label>

              <label className="block text-[13px] text-slate-700">
                <span className="flex items-center justify-between font-medium">
                  <span>
                    Query <InlineMath latex="q_1" />
                  </span>
                  <span className="font-mono font-semibold text-cyan-700 tabular-nums">
                    {qVec[0].toFixed(2)}
                  </span>
                </span>
                <input
                  type="range"
                  min={0}
                  max={3}
                  step={0.1}
                  value={qVec[0]}
                  onChange={(e) => setQVec([Number(e.target.value), qVec[1], qVec[2]])}
                  className="mt-1 w-full accent-cyan-600 cursor-pointer"
                />
              </label>

              <label className="block text-[13px] text-slate-700">
                <span className="flex items-center justify-between font-medium">
                  <span>
                    Query <InlineMath latex="q_2" />
                  </span>
                  <span className="font-mono font-semibold text-cyan-700 tabular-nums">
                    {qVec[1].toFixed(2)}
                  </span>
                </span>
                <input
                  type="range"
                  min={0}
                  max={3}
                  step={0.1}
                  value={qVec[1]}
                  onChange={(e) => setQVec([qVec[0], Number(e.target.value), qVec[2]])}
                  className="mt-1 w-full accent-cyan-600 cursor-pointer"
                />
              </label>

              <label className="block text-[13px] text-slate-700">
                <span className="flex items-center justify-between font-medium">
                  <span>
                    Query <InlineMath latex="q_3" />
                  </span>
                  <span className="font-mono font-semibold text-orange-700 tabular-nums">
                    {qVec[2].toFixed(2)}
                  </span>
                </span>
                <input
                  type="range"
                  min={0}
                  max={3}
                  step={0.1}
                  value={qVec[2]}
                  onChange={(e) => setQVec([qVec[0], qVec[1], Number(e.target.value)])}
                  className="mt-1 w-full accent-orange-600 cursor-pointer"
                />
              </label>
            </div>

            {/* Live Softmax Focus Gauge */}
            <div className="rounded-md border border-slate-200 bg-white px-2.5 py-2">
              <div className="mb-1.5 flex items-center justify-between text-[12px] font-medium">
                <span className="text-cyan-800">
                  Peak Focus: &ldquo;{SOURCE_TOKENS[topIdx].word}&rdquo; (
                  <InlineMath latex={`s_{${topIdx + 1}}`} />)
                </span>
                <span className="font-mono font-semibold text-orange-700 tabular-nums">
                  {(current.weights[topIdx] * 100).toFixed(1)}%
                </span>
              </div>
              <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
                {current.weights.map((w, idx) => {
                  const palette = [
                    'bg-blue-500',
                    'bg-cyan-600',
                    'bg-orange-500',
                    'bg-teal-500',
                    'bg-indigo-500',
                  ];
                  return (
                    <div
                      key={SOURCE_TOKENS[idx].word}
                      className={`${palette[idx]} transition-all duration-150`}
                      style={{ width: `${w * 100}%` }}
                    />
                  );
                })}
              </div>
            </div>
          </div>

          {/* General Attention Equations Reference Box */}
          <div className="mt-2.5 rounded-md border border-slate-200 bg-white px-3 py-2 text-[12.5px] leading-[1.45] text-slate-700">
            <div className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Attention Equations ({mode === 'dot' ? 'Dot' : mode === 'scaled-dot' ? 'Scaled Dot' : 'Additive'})
            </div>
            <div className="space-y-1">
              <div className="font-medium text-blue-900">
                <InlineMath latex={scoreFormulaLatex} />
              </div>
              <div>
                <InlineMath latex="\alpha_{t,i} = \frac{\exp(e_{t,i})}{\sum_{k=1}^{S} \exp(e_{t,k})}" />
              </div>
              <div className="border-t border-slate-100 pt-1 font-medium text-orange-800">
                <InlineMath latex="c_t = \sum_{i=1}^{S} \alpha_{t,i} s_i, \qquad \sum_i \alpha_{t,i} = 1" />
              </div>
            </div>
          </div>
        </div>

        {/* Right: Enlarged Reactive Attention Flow Block Diagram + 3 Live Summary Cards */}
        <div
          className={`flex flex-col justify-between space-y-2.5 min-h-0 ${
            forceDesktopLayout ? 'col-span-8' : 'lg:col-span-8'
          }`}
        >
          <div className="flex flex-1 min-h-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50/60 p-2 [&>svg]:max-h-full [&>svg]:max-w-full [&>svg]:h-full [&>svg]:w-auto">
            <svg
              viewBox="0 0 840 336"
              className="w-full h-auto"
              role="img"
              aria-label="Interactive Attention Alignment Scores, Softmax Normalization, and Context Vector Flow"
            >
              <defs>
                <marker id="atn-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#2563EB" />
                </marker>
                <marker id="atn-teal" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#0891B2" />
                </marker>
                <marker id="atn-orange" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#EA580C" />
                </marker>
                <marker id="atn-navy" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#64748B" />
                </marker>
              </defs>

              {/* Top Row: Decoder Query h_t -> Context Sum c_t -> Output Readout y_t */}
              <rect x="26" y="20" width="192" height="48" rx="9" fill="#EFF6FF" stroke="#2563EB" strokeWidth="1.9" />
              <SvgMath cx={122} cy={35} width={182} height={20} latex={`\\text{Query } h_${stepIdx + 1}\\;(\\beta=${focusBoost.toFixed(1)}\\times)`} color="#1E40AF" fontSize={11.5} />
              <SvgMath
                cx={122}
                cy={55}
                width={182}
                height={18}
                latex={`[${effectiveQuery.map((v) => v.toFixed(1)).join(',\\;')}]^\\top`}
                color="#1E3A8A"
                fontSize={11}
              />

              {/* Context Vector Box c_t (centered cleanly at x=420 above collector bus) */}
              <rect x="276" y="16" width="288" height="54" rx="10" fill="#FFF7ED" stroke="#EA580C" strokeWidth="2.2" />
              <SvgMath
                cx={420}
                cy={34}
                width={276}
                height={22}
                latex={`c_${stepIdx + 1} = \\sum_{i=1}^{5} \\alpha_{${stepIdx + 1},i}\\,s_i`}
                color="#9A3412"
                fontSize={13.5}
              />
              <SvgMath
                cx={420}
                cy={56}
                width={276}
                height={18}
                latex={`[${current.context.map((v) => v.toFixed(2)).join(',\\; ')}]^\\top`}
                color="#C2410C"
                fontSize={11.5}
              />

              {/* Output Head y_t */}
              <rect x="622" y="20" width="192" height="48" rx="9" fill="#DBEAFE" stroke="#1D4ED8" strokeWidth="1.9" />
              <SvgMath
                cx={718}
                cy={35}
                width={182}
                height={20}
                latex={`y_${stepIdx + 1}\\text{: "${DECODER_PRESETS[stepIdx].token}"}`}
                color="#1E3A8A"
                fontSize={12.5}
              />
              <SvgMath cx={718} cy={55} width={182} height={18} latex="\text{softmax}(W_o[h_t;\,c_t])" color="#1E40AF" fontSize={10.5} />

              {/* Clean orthogonal horizontal arrows between Top Row blocks */}
              <line x1="218" y1="44" x2="273" y2="44" stroke="#2563EB" strokeWidth="2" markerEnd="url(#atn-blue)" />
              <line x1="564" y1="44" x2="619" y2="44" stroke="#EA580C" strokeWidth="2.4" markerEnd="url(#atn-orange)" />

              {/* Horizontal Weighted-Sum Collector Bus -> cleanly contacts c_t bottom at (420, 70) */}
              <line x1="92" y1="92" x2="748" y2="92" stroke="#FB923C" strokeWidth="2.4" />
              <line x1="420" y1="92" x2="420" y2="73" stroke="#EA580C" strokeWidth="2.8" markerEnd="url(#atn-orange)" />
              <rect x="434" y="75" width="94" height="15" rx="4" fill="#FFF7ED" stroke="#FDBA74" strokeWidth="0.9" />
              <SvgMath cx={481} cy={82.5} width={90} height={14} latex="\sum_i \alpha_i s_i" color="#9A3412" fontSize={10} />

              {/* 5 Source Token Columns: s_i -> e_{t,i} -> alpha_{t,i} -> Collector Bus */}
              {SOURCE_TOKENS.map((src, i) => {
                const cx = 92 + i * 164;
                const score = current.scores[i];
                const w = current.weights[i];
                const isPeak = i === topIdx;
                const wireW = 1.3 + w * 4.4;
                const barW = clamp(w * 98, 4, 98);

                return (
                  <g key={src.word}>
                    {/* Softmax Weight -> Bus */}
                    <line
                      x1={cx}
                      y1="112"
                      x2={cx}
                      y2="92"
                      stroke={isPeak ? '#EA580C' : '#0891B2'}
                      strokeWidth={wireW}
                    />

                    {/* Softmax Weight Block alpha_{t,i} (y=112..154) */}
                    <rect
                      x={cx - 58}
                      y="112"
                      width="116"
                      height="42"
                      rx="7"
                      fill={isPeak ? '#FFF7ED' : '#FFFFFF'}
                      stroke={isPeak ? '#EA580C' : '#0891B2'}
                      strokeWidth={isPeak ? 2.2 : 1.5}
                    />
                    <SvgMath
                      cx={cx}
                      cy={127}
                      width={110}
                      height={20}
                      latex={`\\alpha_{${stepIdx + 1},${i + 1}} = ${(w * 100).toFixed(1)}\\%`}
                      color={isPeak ? '#9A3412' : '#0E7490'}
                      fontSize={11.5}
                    />
                    <rect x={cx - 49} y="142" width="98" height="6" rx="3" fill="#E2E8F0" />
                    <rect x={cx - 49} y="142" width={barW} height="6" rx="3" fill={isPeak ? '#EA580C' : '#0891B2'} />

                    {/* Alignment Score -> Softmax Weight Arrow */}
                    <line
                      x1={cx}
                      y1="176"
                      x2={cx}
                      y2="157"
                      stroke={isPeak ? '#0891B2' : '#64748B'}
                      strokeWidth={1.6 + w * 2.2}
                      markerEnd={isPeak ? 'url(#atn-teal)' : 'url(#atn-navy)'}
                    />

                    {/* Alignment Score Block e_{t,i} (y=176..210) */}
                    <rect
                      x={cx - 54}
                      y="176"
                      width="108"
                      height="34"
                      rx="6"
                      fill={isPeak ? '#ECFEFF' : '#F8FAFC'}
                      stroke={isPeak ? '#0891B2' : '#CBD5E1'}
                      strokeWidth={isPeak ? 1.8 : 1.3}
                    />
                    <SvgMath
                      cx={cx}
                      cy={193}
                      width={102}
                      height={22}
                      latex={`e_{${stepIdx + 1},${i + 1}} = ${score.toFixed(2)}`}
                      color="#0F172A"
                      fontSize={11.5}
                    />

                    {/* Encoder State -> Alignment Score Arrow */}
                    <line
                      x1={cx}
                      y1="232"
                      x2={cx}
                      y2="213"
                      stroke="#2563EB"
                      strokeWidth={1.6 + w * 2}
                      markerEnd="url(#atn-blue)"
                    />

                    {/* Horizontal Encoder Recurrence s_i -> s_{i+1} */}
                    {i < SOURCE_TOKENS.length - 1 && (
                      <line
                        x1={cx + 58}
                        y1="254"
                        x2={cx + 103}
                        y2="254"
                        stroke="#0891B2"
                        strokeWidth="1.9"
                        markerEnd="url(#atn-teal)"
                      />
                    )}

                    {/* Encoder State Block s_i (y=232..276) */}
                    <rect
                      x={cx - 58}
                      y="232"
                      width="116"
                      height="44"
                      rx="8"
                      fill={isPeak ? '#CFFAFE' : '#ECFEFF'}
                      stroke={isPeak ? '#0E7490' : '#0891B2'}
                      strokeWidth={isPeak ? 2.2 : 1.6}
                    />
                    <SvgMath
                      cx={cx}
                      cy={248}
                      width={110}
                      height={20}
                      latex={`s_{${i + 1}}\\text{: "${src.word}"}`}
                      color="#0E7490"
                      fontSize={12.5}
                    />
                    <SvgMath
                      cx={cx}
                      cy={265}
                      width={110}
                      height={16}
                      latex={`[${src.vec.join(',')}]`}
                      color="#475569"
                      fontSize={9.5}
                    />
                  </g>
                );
              })}

              {/* Bottom Live Convex Combination Formula Strip */}
              <rect x="26" y="290" width="788" height="36" rx="8" fill="#FFFFFF" stroke="#CBD5E1" />
              <SvgMath
                cx={420}
                cy={308}
                width={776}
                height={26}
                latex={`c_{${stepIdx + 1}} = ${current.weights.map((w, i) => `${w.toFixed(2)}\\,s_{${i + 1}}`).join(' + ')} = [${current.context.map((v) => v.toFixed(2)).join(',\\;')}]^\\top`}
                color="#0F172A"
                fontSize={12}
              />
            </svg>
          </div>

          {/* Bottom 3 Live Summary Cards (Matching Slide 19 / 27 / 29 Structure) */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 shrink-0 tabular-nums">
            <div className="rounded-md border border-blue-200 bg-blue-50/60 px-3 py-2">
              <div className="text-xs font-medium text-blue-700">
                Top Alignment (<InlineMath latex="\max \alpha_{t,i}" />)
              </div>
              <div className="mt-0.5 text-[18px] leading-[1.35] font-semibold text-blue-950">
                &ldquo;{SOURCE_TOKENS[topIdx].word}&rdquo; ({(current.weights[topIdx] * 100).toFixed(1)}%)
              </div>
            </div>

            <div className="rounded-md border border-cyan-200 bg-cyan-50/60 px-3 py-2">
              <div className="text-xs font-medium text-cyan-700">
                Logit Spread (<InlineMath latex="e_{\max} - e_{\min}" />)
              </div>
              <div className="mt-0.5 text-[18px] leading-[1.35] font-semibold text-cyan-950">
                <InlineMath latex={`${maxScore.toFixed(2)} - (${minScore.toFixed(2)}) = ${(maxScore - minScore).toFixed(2)}`} />
              </div>
            </div>

            <div className="rounded-md border border-orange-200 bg-orange-50/60 px-3 py-2">
              <div className="text-xs font-medium text-orange-700">
                Context Output (<InlineMath latex={`c_${stepIdx + 1}`} />)
              </div>
              <div className="mt-0.5 text-[18px] leading-[1.35] font-semibold text-orange-950">
                <InlineMath latex={`[${current.context.map((v) => v.toFixed(2)).join(',\\;')}]^\\top`} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
