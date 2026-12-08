import { AlertTriangle, CheckCircle2, RotateCcw, TrendingDown } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { InlineMath } from '../EquationRenderer';
import { SvgMath } from '../diagrams/FoundationsDiagrams';

interface BpttExplorerLabProps {
  forceDesktopLayout?: boolean;
}

export const BpttExplorerLab: React.FC<BpttExplorerLabProps> = ({
  forceDesktopLayout = false,
}) => {
  const [seqLen, setSeqLen] = useState(14);
  const [weightScale, setWeightScale] = useState(0.85);
  const [derivScale, setDerivScale] = useState(0.72);
  const [clipThreshold, setClipThreshold] = useState(5.0);

  const effectiveFactor = weightScale * derivScale;

  const data = useMemo(() => {
    const points: Array<{
      step: number;
      distance: number;
      rawGrad: number;
      clippedGrad: number;
      logRaw: number;
      logClipped: number;
    }> = [];

    for (let k = seqLen; k >= 1; k--) {
      const distance = seqLen - k;
      const rawGrad = Math.pow(effectiveFactor, distance);
      const clippedGrad = Math.min(rawGrad, clipThreshold);
      points.push({
        step: k,
        distance,
        rawGrad: Number(rawGrad.toPrecision(4)),
        clippedGrad: Number(clippedGrad.toPrecision(4)),
        logRaw: Number(Math.log10(Math.max(rawGrad, 1e-12)).toFixed(3)),
        logClipped: Number(Math.log10(Math.max(clippedGrad, 1e-12)).toFixed(3)),
      });
    }
    return points.reverse();
  }, [seqLen, effectiveFactor, clipThreshold]);

  const earliest = data[0];
  const middleIdx = Math.floor(data.length / 2);
  const middlePoint = data[middleIdx] ?? earliest;

  const regime =
    effectiveFactor < 0.92
      ? 'VANISHING'
      : effectiveFactor > 1.08
      ? 'EXPLODING'
      : 'STABLE';

  // Effective memory horizon (lags until gradient shrinks below 1% of terminal step)
  const horizonSteps =
    effectiveFactor >= 0.999
      ? seqLen
      : Math.max(1, Math.min(seqLen, Math.floor(Math.log(0.01) / Math.log(effectiveFactor))));

  // Sample up to 6 representative nodes for the live unrolled Jacobian chain diagram
  const chainNodes = useMemo(() => {
    const count = Math.min(6, seqLen);
    const nodes: Array<{
      step: number;
      grad: number;
      clipped: number;
      intensity: number;
    }> = [];
    for (let i = 0; i < count; i++) {
      const step =
        count === 1 ? 1 : Math.round(1 + (i * (seqLen - 1)) / (count - 1));
      const dist = seqLen - step;
      const grad = Math.pow(effectiveFactor, dist);
      const clipped = Math.min(grad, clipThreshold);
      const intensity =
        regime === 'EXPLODING'
          ? Math.min(1, 0.35 + 0.65 * Math.min(1, Math.log10(1 + clipped) / Math.log10(1 + clipThreshold)))
          : Math.max(0.12, Math.min(1, Math.pow(grad, 0.35)));
      nodes.push({ step, grad, clipped, intensity });
    }
    return nodes;
  }, [seqLen, effectiveFactor, clipThreshold, regime]);

  const applyPreset = (preset: 'vanishing' | 'unitary' | 'exploding') => {
    if (preset === 'vanishing') {
      setWeightScale(0.85);
      setDerivScale(0.72);
      setClipThreshold(5.0);
    } else if (preset === 'unitary') {
      setWeightScale(1.0);
      setDerivScale(1.0);
      setClipThreshold(5.0);
    } else {
      setWeightScale(1.35);
      setDerivScale(0.95);
      setClipThreshold(5.0);
    }
  };

  const handleReset = () => {
    setSeqLen(14);
    setWeightScale(0.85);
    setDerivScale(0.72);
    setClipThreshold(5.0);
  };

  const gaugeRatio = Math.max(0.04, Math.min(0.96, (effectiveFactor - 0.1) / 1.7));

  return (
    <div className="flex h-full min-h-0 flex-col rounded-lg border border-slate-200 bg-white p-3.5">
      {/* Header: Title + Regime Badge + Quick Regime Presets & Reset */}
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2 shrink-0">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-sm font-semibold text-slate-800">
            BPTT Gradient Flow &amp; Jacobian Decay Visualization
          </span>

          <div className="inline-flex items-center gap-1.5 text-xs font-semibold">
            {regime === 'VANISHING' && (
              <span className="inline-flex items-center gap-1 rounded bg-amber-50 px-2 py-0.5 text-amber-800 border border-amber-200">
                <TrendingDown className="h-3.5 w-3.5" />
                <span>VANISHING (<InlineMath latex={`\\gamma_\\phi\\sigma = ${effectiveFactor.toFixed(2)} < 1`} />)</span>
              </span>
            )}
            {regime === 'EXPLODING' && (
              <span className="inline-flex items-center gap-1 rounded bg-rose-50 px-2 py-0.5 text-rose-800 border border-rose-200">
                <AlertTriangle className="h-3.5 w-3.5" />
                <span>EXPLODING (<InlineMath latex={`\\gamma_\\phi\\sigma = ${effectiveFactor.toFixed(2)} > 1`} />)</span>
              </span>
            )}
            {regime === 'STABLE' && (
              <span className="inline-flex items-center gap-1 rounded bg-emerald-50 px-2 py-0.5 text-emerald-800 border border-emerald-200">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>NEAR-UNITARY (<InlineMath latex={`\\gamma_\\phi\\sigma = ${effectiveFactor.toFixed(2)} \\approx 1`} />)</span>
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <div className="flex rounded-md bg-slate-100 p-0.5">
            <button
              type="button"
              onClick={() => applyPreset('vanishing')}
              className="rounded px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-white hover:text-slate-900 cursor-pointer"
            >
              Vanishing
            </button>
            <button
              type="button"
              onClick={() => applyPreset('unitary')}
              className="rounded px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-white hover:text-slate-900 cursor-pointer"
            >
              Unitary
            </button>
            <button
              type="button"
              onClick={() => applyPreset('exploding')}
              className="rounded px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-white hover:text-slate-900 cursor-pointer"
            >
              Exploding
            </button>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Main Split: Left Sliding Bars + Right Plots & Unrolled Jacobian Visualization */}
      <div
        className={`grid flex-1 min-h-0 gap-4 items-stretch ${
          forceDesktopLayout ? 'grid-cols-12' : 'grid-cols-1 lg:grid-cols-12'
        }`}
      >
        {/* Left: Sliding Bars & Numerical Readouts */}
        <div
          className={`flex flex-col justify-between rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 ${
            forceDesktopLayout ? 'col-span-4' : 'lg:col-span-4'
          }`}
        >
          <div className="space-y-3">
            <label className="block text-[14px] text-slate-700">
              <span className="flex items-center justify-between font-medium">
                <span>Sequence Length <InlineMath latex="T" /></span>
                <span className="font-mono font-semibold text-blue-700 tabular-nums">{seqLen} steps</span>
              </span>
              <input
                type="range"
                min={4}
                max={30}
                step={1}
                value={seqLen}
                onChange={(e) => setSeqLen(Number(e.target.value))}
                className="mt-1 w-full cursor-pointer accent-blue-600"
              />
            </label>

            <label className="block text-[14px] text-slate-700">
              <span className="flex items-center justify-between font-medium">
                <span>Weight Spectral Norm <InlineMath latex="\sigma_{\max}(W_{hh})" /></span>
                <span className="font-mono font-semibold text-cyan-700 tabular-nums">{weightScale.toFixed(2)}</span>
              </span>
              <input
                type="range"
                min={0.3}
                max={1.8}
                step={0.05}
                value={weightScale}
                onChange={(e) => setWeightScale(Number(e.target.value))}
                className="mt-1 w-full cursor-pointer accent-cyan-600"
              />
            </label>

            <label className="block text-[14px] text-slate-700">
              <span className="flex items-center justify-between font-medium">
                <span>Mean Slope <InlineMath latex="|\phi'(a_t)|" /></span>
                <span className="font-mono font-semibold text-orange-700 tabular-nums">{derivScale.toFixed(2)}</span>
              </span>
              <input
                type="range"
                min={0.25}
                max={1.0}
                step={0.05}
                value={derivScale}
                onChange={(e) => setDerivScale(Number(e.target.value))}
                className="mt-1 w-full cursor-pointer accent-orange-600"
              />
            </label>

            <label className="block text-[14px] text-slate-700">
              <span className="flex items-center justify-between font-medium">
                <span>Clip Norm Threshold <InlineMath latex="\theta" /></span>
                <span className="font-mono font-semibold text-rose-700 tabular-nums">{clipThreshold.toFixed(1)}</span>
              </span>
              <input
                type="range"
                min={0.5}
                max={10.0}
                step={0.5}
                value={clipThreshold}
                onChange={(e) => setClipThreshold(Number(e.target.value))}
                className="mt-1 w-full cursor-pointer accent-rose-600"
              />
            </label>
          </div>

          {/* Live Readout Box */}
          <div className="mt-3 rounded-md border border-slate-200 bg-white p-3 text-[14px] leading-[1.42]">
            <div className="font-semibold text-slate-900">
              Earliest Step (<InlineMath latex="k = 1" />, lag {seqLen - 1})
            </div>
            <div className="mt-1.5 space-y-1 text-slate-700 tabular-nums">
              <div className="flex items-center justify-between">
                <span>Step Multiplier <InlineMath latex="\gamma_\phi \sigma_{\max}" /></span>
                <span className="font-mono font-semibold text-slate-900">{effectiveFactor.toFixed(3)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Raw <InlineMath latex="\|\partial h_T / \partial h_1\|_2" /></span>
                <span className="font-mono font-semibold text-cyan-800">{earliest?.rawGrad.toExponential(2)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Clipped Norm (cap <InlineMath latex="\theta" />)</span>
                <span className="font-mono font-semibold text-rose-700">{earliest?.clippedGrad.toExponential(2)}</span>
              </div>
              <div className="flex items-center justify-between border-t border-slate-100 pt-1">
                <span>1% Credit Horizon</span>
                <span className="font-mono font-semibold text-orange-800">
                  {horizonSteps >= seqLen ? `Full (${seqLen} steps)` : `${horizonSteps} steps`}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Dual Interactive Plots + Unrolled Temporal Jacobian Chain SVG */}
        <div
          className={`flex flex-col justify-between gap-2.5 min-h-0 ${
            forceDesktopLayout ? 'col-span-8' : 'lg:col-span-8'
          }`}
        >
          {/* Top Row: Two Synchronized Charts */}
          <div className="grid flex-1 min-h-[200px] grid-cols-1 gap-3 md:grid-cols-2">
            {/* Plot 1: Log10 Gradient Decay / Growth */}
            <div className="flex flex-col rounded-lg border border-slate-200 bg-slate-50/50 p-2.5 min-h-0">
              <div className="mb-1 flex items-center justify-between px-1 text-xs font-semibold text-slate-700 shrink-0">
                <span>Log₁₀ Gradient Decay (<InlineMath latex="\log_{10}\|\partial h_T/\partial h_k\|_2" />)</span>
                <span className="font-mono text-[11px] text-cyan-700">k = 1..{seqLen}</span>
              </div>
              <div className="flex-1 min-h-0">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data} margin={{ top: 6, right: 12, left: -4, bottom: 2 }}>
                    <defs>
                      <linearGradient id="logGradFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={regime === 'EXPLODING' ? '#E11D48' : '#0891B2'} stopOpacity={0.28} />
                        <stop offset="95%" stopColor={regime === 'EXPLODING' ? '#E11D48' : '#0891B2'} stopOpacity={0.03} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="step" tick={{ fontSize: 11, fill: '#475569' }} />
                    <YAxis tick={{ fontSize: 11, fill: '#475569' }} />
                    <Tooltip
                      formatter={(val, name) => [
                        typeof val === 'number' ? val.toFixed(2) : String(val ?? ''),
                        name === 'logRaw' ? 'log₁₀ Raw' : 'log₁₀ Clipped',
                      ]}
                      labelFormatter={(k) => `Time step k = ${k}`}
                    />
                    <ReferenceLine y={Math.log10(clipThreshold)} stroke="#E11D48" strokeDasharray="4 3" label={{ value: `θ=${clipThreshold}`, position: 'right', fontSize: 10, fill: '#BE123C' }} />
                    <ReferenceLine y={0} stroke="#64748B" strokeDasharray="2 2" />
                    <Area
                      type="monotone"
                      dataKey="logRaw"
                      stroke={regime === 'EXPLODING' ? '#E11D48' : '#0891B2'}
                      strokeWidth={2.4}
                      fill="url(#logGradFill)"
                      dot={{ r: 2.3, fill: '#EA580C' }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Plot 2: Linear Gradient Norm (Raw vs Clipped) */}
            <div className="flex flex-col rounded-lg border border-slate-200 bg-slate-50/50 p-2.5 min-h-0">
              <div className="mb-1 flex items-center justify-between px-1 text-xs font-semibold text-slate-700 shrink-0">
                <span>Linear Gradient Norm (Clipped at <InlineMath latex={`\\theta=${clipThreshold.toFixed(1)}`} />)</span>
                <span className="font-mono text-[11px] text-orange-700">Mid k={middlePoint?.step}: {middlePoint?.clippedGrad.toFixed(2)}</span>
              </div>
              <div className="flex-1 min-h-0">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data} margin={{ top: 6, right: 12, left: -4, bottom: 2 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="step" tick={{ fontSize: 11, fill: '#475569' }} />
                    <YAxis tick={{ fontSize: 11, fill: '#475569' }} />
                    <Tooltip
                      formatter={(val, _name, item) => {
                        const raw = item?.payload?.rawGrad;
                        return [`${Number(val).toFixed(3)} (raw: ${Number(raw).toExponential(2)})`, 'Clipped Norm'];
                      }}
                      labelFormatter={(k) => `Step k = ${k}`}
                    />
                    <ReferenceLine y={clipThreshold} stroke="#E11D48" strokeWidth={1.6} strokeDasharray="4 3" />
                    <ReferenceLine y={1} stroke="#94A3B8" strokeDasharray="2 2" />
                    <Bar dataKey="clippedGrad" radius={[3, 3, 0, 0]}>
                      {data.map((entry) => (
                        <Cell
                          key={entry.step}
                          fill={
                            entry.rawGrad > clipThreshold
                              ? '#E11D48'
                              : entry.rawGrad < 0.05
                              ? '#F59E0B'
                              : '#2563EB'
                          }
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Bottom Visualization: Live Unrolled Temporal Jacobian Chain + Spectral Gauge */}
          <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-2.5 shrink-0">
            <svg
              viewBox="0 0 840 132"
              className="w-full h-auto max-h-[145px]"
              role="img"
              aria-label="Live unrolled Jacobian signal attenuation or explosion diagram"
            >
              <defs>
                <marker id="bptt-rose" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#E11D48" />
                </marker>
                <marker id="bptt-teal" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#0891B2" />
                </marker>
                <marker id="bptt-amber" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#D97706" />
                </marker>
              </defs>

              <text x="14" y="18" fontSize="11.5" fontWeight="700" fill="#0F172A">
                Unrolled Backward Jacobian Chain (h_T → h_1)
              </text>

              {/* Left Panel: Unrolled Backward Nodes */}
              {chainNodes.map((node, idx) => {
                const cx = 50 + idx * 102;
                const isLast = idx === chainNodes.length - 1;
                const strokeColor =
                  regime === 'EXPLODING'
                    ? '#E11D48'
                    : regime === 'STABLE'
                    ? '#0891B2'
                    : '#D97706';
                const fillColor =
                  regime === 'EXPLODING'
                    ? '#FFE4E6'
                    : regime === 'STABLE'
                    ? '#ECFEFF'
                    : '#FEF3C7';

                return (
                  <g key={node.step}>
                    {/* Backward arrow from node i+1 to node i */}
                    {idx > 0 && (
                      <>
                        <line
                          x1={cx - 34}
                          y1="62"
                          x2={cx - 70}
                          y2="62"
                          stroke={strokeColor}
                          strokeWidth={1.4 + node.intensity * 2.4}
                          strokeDasharray={node.grad < 0.05 ? '4 3' : undefined}
                          opacity={Math.max(0.35, node.intensity)}
                          markerEnd={
                            regime === 'EXPLODING'
                              ? 'url(#bptt-rose)'
                              : regime === 'STABLE'
                              ? 'url(#bptt-teal)'
                              : 'url(#bptt-amber)'
                          }
                        />
                        <text
                          x={cx - 52}
                          y="49"
                          textAnchor="middle"
                          fontSize="9.5"
                          fontWeight="600"
                          fill={strokeColor}
                        >
                          ×{effectiveFactor.toFixed(2)}
                        </text>
                      </>
                    )}

                    {/* Outer glow ring scaled by gradient intensity */}
                    <rect
                      x={cx - 30}
                      y="40"
                      width="60"
                      height="44"
                      rx="9"
                      fill={fillColor}
                      stroke={strokeColor}
                      strokeWidth={isLast ? 2.2 : 1.3 + node.intensity * 1.2}
                      opacity={Math.max(0.28, node.intensity)}
                    />
                    <SvgMath
                      cx={cx}
                      cy={58}
                      width={52}
                      height={22}
                      latex={`h_{${node.step}}`}
                      color="#0F172A"
                      fontSize={13}
                    />
                    <text
                      x={cx}
                      y="77"
                      textAnchor="middle"
                      fontSize="9.5"
                      fontWeight="600"
                      fill="#334155"
                      fontFamily="IBM Plex Mono"
                    >
                      {node.clipped < 0.01 ? node.grad.toExponential(1) : node.clipped.toFixed(2)}
                    </text>
                    {node.grad > clipThreshold && (
                      <text x={cx} y="97" textAnchor="middle" fontSize="9" fontWeight="700" fill="#BE123C">
                        CLIPPED
                      </text>
                    )}
                  </g>
                );
              })}

              {/* Bottom caption under chain */}
              <text x="14" y="118" fontSize="11" fill="#475569">
                {regime === 'VANISHING'
                  ? `Arrows thin leftward: signal at k=1 drops to ${earliest?.rawGrad.toExponential(1)} (distant memory lost).`
                  : regime === 'EXPLODING'
                  ? `Exponential growth exceeds θ=${clipThreshold.toFixed(1)}: global norm clipping rescales oversized steps safely.`
                  : 'Spectral factor ≈ 1 preserves backward error magnitude evenly across the entire sequence.'}
              </text>

              {/* Right Panel: Spectral Stability Spectrum Gauge */}
              <rect x="618" y="14" width="210" height="108" rx="8" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.3" />
              <text x="723" y="34" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0F172A">
                Spectral Product Gauge
              </text>

              {/* Color Spectrum Bar: Vanishing (<1) | Unitary (~1) | Exploding (>1) */}
              <rect x="634" y="48" width="84" height="12" rx="3" fill="#FDE68A" />
              <rect x="718" y="48" width="16" height="12" fill="#A7F3D0" />
              <rect x="734" y="48" width="78" height="12" rx="3" fill="#FECDD3" />
              <line x1="726" y1="43" x2="726" y2="65" stroke="#059669" strokeWidth="2" />

              {/* Live Indicator Needle */}
              <polygon
                points={`${634 + gaugeRatio * 178 - 5},68 ${634 + gaugeRatio * 178 + 5},68 ${634 + gaugeRatio * 178},60`}
                fill="#0F172A"
              />
              <text x="634" y="84" fontSize="9.5" fontWeight="600" fill="#B45309">Vanish (&lt;1)</text>
              <text x="726" y="84" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#047857">1.0</text>
              <text x="812" y="84" textAnchor="end" fontSize="9.5" fontWeight="600" fill="#BE123C">Explode (&gt;1)</text>

              <SvgMath
                cx={723}
                cy={106}
                width={196}
                height={24}
                latex={`\\gamma_\\phi \\sigma_{\\max} = ${effectiveFactor.toFixed(2)}`}
                color="#0F172A"
                fontSize={13}
              />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
};
