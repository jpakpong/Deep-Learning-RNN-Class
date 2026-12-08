import { ChevronLeft, ChevronRight, Play, RotateCcw } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { InlineMath } from '../EquationRenderer';
import { SvgMath } from '../diagrams/FoundationsDiagrams';

type ActivationType = 'tanh' | 'relu' | 'sigmoid';

function activate(a: number, fn: ActivationType): number {
  if (fn === 'tanh') return Math.tanh(a);
  if (fn === 'relu') return Math.max(0, a);
  return 1 / (1 + Math.exp(-a));
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

interface RnnUnrollingLabProps {
  forceDesktopLayout?: boolean;
}

export const RnnUnrollingLab: React.FC<RnnUnrollingLabProps> = ({
  forceDesktopLayout = false,
}) => {
  const [seqLen, setSeqLen] = useState(4);
  const [inputs, setInputs] = useState<number[]>([1.0, -0.5, 0.8, 0.4, -0.3, 0.6]);
  const [h0, setH0] = useState(0.0);
  const [wxh, setWxh] = useState(0.8);
  const [whh, setWhh] = useState(0.6);
  const [why, setWhy] = useState(1.2);
  const [activation, setActivation] = useState<ActivationType>('tanh');
  const [activeStep, setActiveStep] = useState(4);

  const trace = useMemo(() => {
    const rows: Array<{ t: number; x: number; hPrev: number; a: number; h: number; y: number }> = [];
    let hPrev = h0;
    for (let t = 1; t <= seqLen; t++) {
      const x = inputs[t - 1] ?? 0;
      const a = wxh * x + whh * hPrev;
      const h = activate(a, activation);
      const y = why * h;
      rows.push({ t, x, hPrev, a, h, y });
      hPrev = h;
    }
    return rows;
  }, [seqLen, inputs, h0, wxh, whh, why, activation]);

  const clampedStep = Math.min(activeStep, seqLen);

  const updateInput = (idx: number, val: number) => {
    setInputs((prev) => {
      const next = [...prev];
      next[idx] = val;
      return next;
    });
  };

  // Dynamic SVG arrow styling reacting to weight slider magnitudes
  const wxhStroke = 1.3 + clamp(Math.abs(wxh) / 1.5, 0, 1) * 2.2;
  const wxhOpacity = 0.35 + clamp(Math.abs(wxh) / 1.2, 0, 1) * 0.65;
  const whhStroke = 1.4 + clamp(Math.abs(whh) / 1.5, 0, 1) * 2.4;
  const whhOpacity = 0.35 + clamp(Math.abs(whh) / 1.2, 0, 1) * 0.65;
  const whyStroke = 1.3 + clamp(Math.abs(why) / 2.0, 0, 1) * 2.2;
  const whyOpacity = 0.35 + clamp(Math.abs(why) / 1.4, 0, 1) * 0.65;

  // Live dynamical regime classification from W_hh, activation, and hidden state trace
  const lastRow = trace[clampedStep - 1];
  const maxAbsH = trace.reduce((m, r) => Math.max(m, Math.abs(r.h)), Math.abs(h0));
  const regimeInfo =
    activation === 'relu' && whh > 1.0 && maxAbsH > 2.2
      ? { label: 'Exploding (ReLU)', color: '#DC2626', bg: '#FEE2E2', stroke: '#EF4444' }
      : whh < -0.15
      ? { label: 'Oscillatory (Wₕₕ < 0)', color: '#BE123C', bg: '#FFE4E6', stroke: '#E11D48' }
      : activation !== 'relu' && lastRow && Math.abs(lastRow.a) > 2.0
      ? { label: 'Saturated Regime', color: '#B45309', bg: '#FEF3C7', stroke: '#D97706' }
      : { label: 'Damped Nominal Flow', color: '#0E7490', bg: '#ECFEFF', stroke: '#0891B2' };

  const whhColor = whh < 0 ? '#E11D48' : '#0891B2';
  const whhMarker = whh < 0 ? 'url(#rul-arrow-rose)' : 'url(#rul-arrow-teal)';

  const stepPitch = 128;
  const startX = 114;
  const svgWidth = 888;
  const actLatex =
    activation === 'tanh' ? '\\tanh' : activation === 'sigmoid' ? '\\sigma' : '\\operatorname{ReLU}';

  const applyPreset = (preset: 'nominal' | 'osc' | 'sat' | 'explode') => {
    if (preset === 'nominal') {
      setSeqLen(4);
      setInputs([1.0, -0.5, 0.8, 0.4, -0.3, 0.6]);
      setH0(0);
      setWxh(0.8);
      setWhh(0.6);
      setWhy(1.2);
      setActivation('tanh');
      setActiveStep(4);
    } else if (preset === 'osc') {
      setSeqLen(6);
      setInputs([1.2, 0.0, 0.0, 0.0, 0.0, 0.0]);
      setH0(0);
      setWxh(1.0);
      setWhh(-0.9);
      setWhy(1.0);
      setActivation('tanh');
      setActiveStep(6);
    } else if (preset === 'sat') {
      setSeqLen(5);
      setInputs([2.0, 1.8, 1.5, 1.2, 1.0, 0.5]);
      setH0(0.8);
      setWxh(1.4);
      setWhh(1.1);
      setWhy(1.0);
      setActivation('tanh');
      setActiveStep(5);
    } else {
      setSeqLen(5);
      setInputs([1.0, 0.8, 0.8, 0.8, 0.8, 0.8]);
      setH0(0.4);
      setWxh(1.1);
      setWhh(1.3);
      setWhy(1.0);
      setActivation('relu');
      setActiveStep(5);
    }
  };

  return (
    <div className="flex h-full min-h-0 flex-col rounded-lg border border-slate-200 bg-white p-3.5">
      {/* Header: Clean Title + Regime Presets + Step Playback Controls */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2.5 border-b border-slate-100 pb-2 shrink-0">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-sm font-semibold text-slate-800">
            Architectural &amp; Signal Flow Diagram
          </span>
          <div className="hidden xl:flex items-center rounded-md bg-slate-100 p-0.5">
            {([
              ['nominal', 'Nominal'],
              ['osc', 'Oscillatory'],
              ['sat', 'Saturated'],
              ['explode', 'Exploding'],
            ] as const).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => applyPreset(key)}
                className="rounded px-2 py-0.5 text-xs font-medium text-slate-600 transition-colors hover:bg-white hover:text-slate-900 cursor-pointer whitespace-nowrap"
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setActiveStep((s) => Math.max(0, s - 1))}
            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            <span>Back</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveStep((s) => Math.min(seqLen, s + 1))}
            className="inline-flex items-center gap-1 rounded-md bg-blue-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-blue-700 cursor-pointer whitespace-nowrap"
          >
            <span>Step</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setActiveStep(seqLen)}
            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer whitespace-nowrap"
          >
            <Play className="h-3.5 w-3.5" />
            <span>Run All</span>
          </button>
          <button
            type="button"
            onClick={() => applyPreset('nominal')}
            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Main Split: Sliding Bars (Left) + Enlarged Interactive Block Diagram (Right) */}
      <div
        className={`grid flex-1 min-h-0 gap-4 items-stretch ${
          forceDesktopLayout ? 'grid-cols-12' : 'grid-cols-1 lg:grid-cols-12'
        }`}
      >
        {/* Left: Sliding Bars & Sequence Inputs */}
        <div
          className={`flex flex-col justify-between rounded-lg border border-slate-200 bg-slate-50/60 p-3.5 ${
            forceDesktopLayout ? 'col-span-4' : 'lg:col-span-4'
          }`}
        >
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-x-3.5 gap-y-2.5">
              <label className="block text-[13px] text-slate-700">
                <span className="flex justify-between font-medium">
                  <span>
                    Steps (<InlineMath latex="T" />)
                  </span>
                  <span className="font-mono text-slate-900 tabular-nums">{seqLen}</span>
                </span>
                <input
                  type="range"
                  min={2}
                  max={6}
                  step={1}
                  value={seqLen}
                  onChange={(e) => {
                    const next = Number(e.target.value);
                    setSeqLen(next);
                    setActiveStep(next);
                  }}
                  className="mt-1 w-full accent-blue-600 cursor-pointer"
                />
              </label>

              <label className="block text-[13px] text-slate-700">
                <span className="flex justify-between font-medium">
                  <span>
                    Init <InlineMath latex="h_0" />
                  </span>
                  <span className="font-mono text-orange-800 tabular-nums">{h0.toFixed(2)}</span>
                </span>
                <input
                  type="range"
                  min={-1}
                  max={1}
                  step={0.1}
                  value={h0}
                  onChange={(e) => setH0(Number(e.target.value))}
                  className="mt-1 w-full accent-orange-600 cursor-pointer"
                />
              </label>

              <label className="block text-[13px] text-slate-700">
                <span className="flex justify-between font-medium">
                  <InlineMath latex="W_{xh}" />
                  <span className="font-mono text-blue-700 tabular-nums">{wxh.toFixed(2)}</span>
                </span>
                <input
                  type="range"
                  min={-1.5}
                  max={1.5}
                  step={0.1}
                  value={wxh}
                  onChange={(e) => setWxh(Number(e.target.value))}
                  className="mt-1 w-full accent-blue-600 cursor-pointer"
                />
              </label>

              <label className="block text-[13px] text-slate-700">
                <span className="flex justify-between font-medium">
                  <InlineMath latex="W_{hh}" />
                  <span className="font-mono text-cyan-700 tabular-nums">{whh.toFixed(2)}</span>
                </span>
                <input
                  type="range"
                  min={-1.5}
                  max={1.5}
                  step={0.1}
                  value={whh}
                  onChange={(e) => setWhh(Number(e.target.value))}
                  className="mt-1 w-full accent-cyan-600 cursor-pointer"
                />
              </label>

              <label className="block text-[13px] text-slate-700">
                <span className="flex justify-between font-medium">
                  <InlineMath latex="W_{hy}" />
                  <span className="font-mono text-blue-700 tabular-nums">{why.toFixed(2)}</span>
                </span>
                <input
                  type="range"
                  min={-2}
                  max={2}
                  step={0.1}
                  value={why}
                  onChange={(e) => setWhy(Number(e.target.value))}
                  className="mt-1 w-full accent-blue-600 cursor-pointer"
                />
              </label>

              <div className="text-[13px] text-slate-700">
                <span className="block font-medium mb-1">
                  Activation <InlineMath latex="\phi" />
                </span>
                <div className="flex rounded-md bg-slate-200/70 p-0.5">
                  {(['tanh', 'relu', 'sigmoid'] as ActivationType[]).map((fn) => (
                    <button
                      key={fn}
                      type="button"
                      onClick={() => setActivation(fn)}
                      className={`flex-1 rounded px-1.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                        activation === fn
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {fn}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Editable Sequence Inputs (fixed 6 slots so height never shifts) */}
            <div className="border-t border-slate-200/80 pt-2.5">
              <div className="mb-1.5 text-[13px] font-medium text-slate-700">
                Sequence Inputs <InlineMath latex="X = (x_1, \dots, x_T)" />
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {Array.from({ length: 6 }).map((_, idx) => {
                  const enabled = idx < seqLen;
                  return (
                    <label
                      key={idx}
                      className={`flex items-center justify-between gap-1 rounded border border-slate-200 bg-white px-2 py-1 text-xs transition-opacity ${
                        enabled ? '' : 'opacity-40'
                      }`}
                    >
                      <span className="text-blue-700 font-medium">
                        <InlineMath latex={`x_{${idx + 1}}`} />
                      </span>
                      <input
                        type="number"
                        step={0.1}
                        min={-3}
                        max={3}
                        disabled={!enabled}
                        value={inputs[idx]}
                        onChange={(e) => updateInput(idx, Number(e.target.value) || 0)}
                        className="w-12 bg-slate-50 px-1 py-0.5 text-right font-mono text-xs text-slate-900 border border-slate-200 rounded tabular-nums disabled:cursor-not-allowed"
                      />
                    </label>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Live Shared-Weight Equation Summary */}
          <div className="mt-2.5 rounded-md border border-orange-200/80 bg-orange-50/50 px-3 py-2 text-[14px] leading-[1.45] text-slate-800">
            <div className="font-medium text-orange-950">
              <InlineMath
                latex={`h_t = ${actLatex}(${wxh.toFixed(1)} x_t + ${whh.toFixed(1)} h_{t-1})`}
              />
            </div>
            <div className="mt-0.5 text-[13px] text-slate-600">
              <InlineMath latex={`y_t = ${why.toFixed(1)} h_t`} /> · Showing step{' '}
              <span className="font-semibold text-orange-800">
                {clampedStep}/{seqLen}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Enlarged Live Unrolled Block Diagram + Compact Trace Table */}
        <div
          className={`flex flex-col gap-2.5 min-h-0 ${
            forceDesktopLayout ? 'col-span-8' : 'lg:col-span-8'
          }`}
        >
          {/* Enlarged Live SVG Unrolled Computation Graph (fixed viewBox for constant scale) */}
          <div className="flex flex-1 min-h-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50/70 p-2">
            <svg
              viewBox={`0 0 ${svgWidth} 276`}
              preserveAspectRatio="xMinYMid meet"
              className="h-full w-full max-h-full max-w-full"
              role="img"
              aria-label="Interactive unrolled RNN computation graph with shared weights"
            >
              <defs>
                <marker id="rul-arrow-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#2563EB" />
                </marker>
                <marker id="rul-arrow-teal" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#0891B2" />
                </marker>
                <marker id="rul-arrow-rose" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#E11D48" />
                </marker>
              </defs>

              {/* Top-left live regime & activation badge */}
              <rect x="14" y="14" width="66" height="22" rx="6" fill="#EFF6FF" stroke="#BFDBFE" />
              <SvgMath cx={47} cy={25} width={60} height={18} latex={`\\phi=${actLatex}`} color="#1E40AF" fontSize={10.5} />
              <rect x="14" y="42" width="66" height="44" rx="6" fill={regimeInfo.bg} stroke={regimeInfo.stroke} />
              <text x="47" y="60" textAnchor="middle" fontSize="9" fontWeight="700" fill={regimeInfo.color}>
                {regimeInfo.label.split(' ')[0]}
              </text>
              <text x="47" y="75" textAnchor="middle" fontSize="8.5" fontWeight="600" fill={regimeInfo.color}>
                max |h| {maxAbsH.toFixed(2)}
              </text>

              {/* Initial state h_0 */}
              <rect
                x="14"
                y="112"
                width="62"
                height="50"
                rx="7"
                fill="#FFFFFF"
                stroke="#64748B"
                strokeWidth="1.5"
                strokeDasharray="4 3"
              />
              <SvgMath cx={45} cy={128} width={56} height={20} latex="h_0" color="#475569" fontSize={12} />
              <SvgMath
                cx={45}
                cy={147}
                width={56}
                height={18}
                latex={h0.toFixed(2)}
                color="#0F172A"
                fontSize={11}
              />

              {/* Unrolled time-step cells */}
              {trace.map((row, idx) => {
                const cx = startX + 44 + idx * stepPitch;
                const active = row.t <= clampedStep;
                const current = row.t === clampedStep;
                const prevRightX = idx === 0 ? 76 : cx - stepPitch + 43;
                const cellLeftX = cx - 43;
                const midArrowX = (prevRightX + cellLeftX) / 2;
                const hBarMag = clamp(Math.abs(row.h) / (activation === 'relu' ? 2.5 : 1), 0, 1);

                return (
                  <g
                    key={row.t}
                    opacity={active ? 1 : 0.35}
                    className="cursor-pointer"
                    onClick={() => setActiveStep(row.t)}
                  >
                    {/* Temporal link from h_{t-1} -> h_t */}
                    <line
                      x1={prevRightX}
                      y1="137"
                      x2={cellLeftX - 1}
                      y2="137"
                      stroke={whhColor}
                      strokeWidth={whhStroke}
                      strokeOpacity={active ? whhOpacity : 0.4}
                      strokeDasharray={whh < 0 ? '4 2.5' : undefined}
                      markerEnd={whhMarker}
                    />
                    <SvgMath
                      cx={midArrowX}
                      cy={120}
                      width={64}
                      height={20}
                      latex={`W_{hh}=${whh.toFixed(1)}`}
                      color={whhColor}
                      fontSize={9.5}
                    />

                    {/* Output node y_t */}
                    <rect
                      x={cx - 38}
                      y="16"
                      width="76"
                      height="42"
                      rx="6"
                      fill="#EFF6FF"
                      stroke="#2563EB"
                      strokeWidth={current ? 1.8 : 1.3}
                    />
                    <SvgMath
                      cx={cx}
                      cy={29}
                      width={72}
                      height={18}
                      latex={`y_{${row.t}}`}
                      color="#1E40AF"
                      fontSize={11}
                    />
                    <SvgMath
                      cx={cx}
                      cy={47}
                      width={72}
                      height={18}
                      latex={active ? row.y.toFixed(2) : '\\text{—}'}
                      color="#1E3A8A"
                      fontSize={11}
                    />

                    {/* Hidden-to-output arrow W_hy */}
                    <line
                      x1={cx}
                      y1="108"
                      x2={cx}
                      y2="59"
                      stroke="#2563EB"
                      strokeWidth={whyStroke}
                      strokeOpacity={active ? whyOpacity : 0.4}
                      markerEnd="url(#rul-arrow-blue)"
                    />
                    <SvgMath
                      cx={cx + 30}
                      cy={85}
                      width={56}
                      height={18}
                      latex={`W_{hy}=${why.toFixed(1)}`}
                      color="#2563EB"
                      fontSize={9.5}
                    />

                    {/* Hidden state block h_t */}
                    <rect
                      x={cx - 43}
                      y="108"
                      width="86"
                      height="58"
                      rx="8"
                      fill={current ? '#FFEDD5' : '#FFF7ED'}
                      stroke="#EA580C"
                      strokeWidth={current ? 2.5 : 1.7}
                    />
                    <SvgMath
                      cx={cx}
                      cy={124}
                      width={80}
                      height={20}
                      latex={`h_{${row.t}}`}
                      color="#9A3412"
                      fontSize={12.5}
                    />
                    <SvgMath
                      cx={cx}
                      cy={143}
                      width={80}
                      height={18}
                      latex={active ? row.h.toFixed(3) : '\\text{—}'}
                      color="#7C2D12"
                      fontSize={11.5}
                    />
                    {/* Live magnitude bar inside h_t */}
                    <rect x={cx - 30} y="155" width="60" height="5" rx="2.5" fill="#FED7AA" />
                    {active && (
                      <rect
                        x={cx - 30}
                        y="155"
                        width={Math.max(2, hBarMag * 60)}
                        height="5"
                        rx="2.5"
                        fill={row.h >= 0 ? '#EA580C' : '#E11D48'}
                      />
                    )}

                    {/* Input-to-hidden arrow W_xh */}
                    <line
                      x1={cx}
                      y1="212"
                      x2={cx}
                      y2="167"
                      stroke="#2563EB"
                      strokeWidth={wxhStroke}
                      strokeOpacity={active ? wxhOpacity : 0.4}
                      markerEnd="url(#rul-arrow-blue)"
                    />
                    <SvgMath
                      cx={cx + 30}
                      cy={191}
                      width={56}
                      height={18}
                      latex={`W_{xh}=${wxh.toFixed(1)}`}
                      color="#2563EB"
                      fontSize={9.5}
                    />

                    {/* Input node x_t */}
                    <rect
                      x={cx - 38}
                      y="212"
                      width="76"
                      height="40"
                      rx="6"
                      fill="#EFF6FF"
                      stroke="#2563EB"
                      strokeWidth={current ? 1.8 : 1.3}
                    />
                    <SvgMath
                      cx={cx}
                      cy={225}
                      width={72}
                      height={18}
                      latex={`x_{${row.t}}`}
                      color="#1E40AF"
                      fontSize={11}
                    />
                    <SvgMath
                      cx={cx}
                      cy={242}
                      width={72}
                      height={18}
                      latex={row.x.toFixed(2)}
                      color="#1E3A8A"
                      fontSize={11}
                    />

                    {/* Step label */}
                    <SvgMath
                      cx={cx}
                      cy={265}
                      width={52}
                      height={16}
                      latex={`t = ${row.t}`}
                      color={current ? '#9A3412' : '#64748B'}
                      fontSize={10}
                    />
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Fixed-Size Live Numerical Trace Table (always t = 0..6) */}
          <div className="shrink-0 overflow-x-auto rounded-lg border border-slate-200 bg-white px-3 py-1.5">
            <table className="w-full table-fixed text-left text-xs tabular-nums">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="w-10 py-1 pr-2"><InlineMath latex="t" /></th>
                  <th className="w-20 py-1 pr-2"><InlineMath latex="x_t" /></th>
                  <th className="w-20 py-1 pr-2"><InlineMath latex="h_{t-1}" /></th>
                  <th className="py-1 pr-2"><InlineMath latex="a_t = W_{xh}x_t + W_{hh}h_{t-1}" /></th>
                  <th className="w-36 py-1 pr-2 text-orange-700"><InlineMath latex={`h_t = ${actLatex}(a_t)`} /></th>
                  <th className="w-28 py-1 text-blue-700"><InlineMath latex="y_t = W_{hy}h_t" /></th>
                </tr>
              </thead>
              <tbody>
                {/* t = 0 Initial State Row */}
                <tr
                  className={`border-b border-slate-100 ${
                    clampedStep === 0 ? 'bg-orange-50/60 text-slate-900' : 'text-slate-600'
                  }`}
                >
                  <td className="py-[3px] pr-2 font-semibold">0</td>
                  <td className="py-[3px] pr-2 font-mono text-slate-400">—</td>
                  <td className="py-[3px] pr-2 font-mono text-slate-400">—</td>
                  <td className="py-[3px] pr-2 font-mono text-slate-400">—</td>
                  <td className="py-[3px] pr-2 font-mono font-semibold text-orange-800">{h0.toFixed(4)}</td>
                  <td className="py-[3px] font-mono text-slate-400">—</td>
                </tr>

                {/* t = 1..6 Fixed Step Rows */}
                {[1, 2, 3, 4, 5, 6].map((t) => {
                  const row = trace[t - 1];
                  const inSeq = Boolean(row);
                  const active = inSeq && t <= clampedStep;
                  const current = inSeq && t === clampedStep;
                  return (
                    <tr
                      key={t}
                      className={`border-b border-slate-100 last:border-b-0 ${
                        current
                          ? 'bg-orange-50/60 text-slate-900'
                          : active
                          ? 'text-slate-800'
                          : 'text-slate-300'
                      }`}
                    >
                      <td className="py-[3px] pr-2 font-semibold">{t}</td>
                      <td className="py-[3px] pr-2 font-mono">{inSeq ? row.x.toFixed(3) : '—'}</td>
                      <td className="py-[3px] pr-2 font-mono">{active ? row.hPrev.toFixed(3) : '—'}</td>
                      <td className="py-[3px] pr-2 font-mono">{active ? row.a.toFixed(4) : '—'}</td>
                      <td
                        className={`py-[3px] pr-2 font-mono font-semibold ${
                          active ? 'text-orange-800' : 'text-slate-300'
                        }`}
                      >
                        {active ? row.h.toFixed(4) : '—'}
                      </td>
                      <td
                        className={`py-[3px] font-mono font-semibold ${
                          active ? 'text-blue-800' : 'text-slate-300'
                        }`}
                      >
                        {active ? row.y.toFixed(4) : '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
