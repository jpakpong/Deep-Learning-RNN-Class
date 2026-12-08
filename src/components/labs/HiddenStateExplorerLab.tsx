import React, { useMemo, useState } from 'react';
import { InlineMath } from '../EquationRenderer';
import { SvgMath } from '../diagrams/FoundationsDiagrams';

type ActFn = 'tanh' | 'sigmoid' | 'relu';

function applyAct(v: number, fn: ActFn): number {
  if (fn === 'tanh') return Math.tanh(v);
  if (fn === 'sigmoid') return 1 / (1 + Math.exp(-v));
  return Math.max(0, v);
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function signedBarRect(
  val: number,
  maxAbs: number,
  trackX: number,
  trackWidth: number
): { x: number; width: number } {
  const ratio = clamp(val / maxAbs, -1, 1);
  const half = trackWidth / 2;
  if (ratio >= 0) {
    return { x: trackX + half, width: Math.max(1.5, ratio * half) };
  }
  const w = Math.max(1.5, Math.abs(ratio) * half);
  return { x: trackX + half - w, width: w };
}

interface HiddenStateExplorerLabProps {
  forceDesktopLayout?: boolean;
}

export const HiddenStateExplorerLab: React.FC<HiddenStateExplorerLabProps> = ({
  forceDesktopLayout = false,
}) => {
  const [x1, setX1] = useState(0.8);
  const [x2, setX2] = useState(-0.4);
  const [hPrev1, setHPrev1] = useState(0.5);
  const [hPrev2, setHPrev2] = useState(-0.2);
  const [wxhScale, setWxhScale] = useState(0.9);
  const [whhScale, setWhhScale] = useState(0.7);
  const [bias, setBias] = useState(0.1);
  const [act, setAct] = useState<ActFn>('tanh');

  // Fixed structured 2x2 matrices scaled by user controls for clear intuition
  const calc = useMemo(() => {
    const Wxh = [
      [wxhScale, 0.3 * wxhScale],
      [-0.4 * wxhScale, wxhScale],
    ];
    const Whh = [
      [whhScale, -0.25 * whhScale],
      [0.35 * whhScale, whhScale],
    ];

    const inTerm1 = Wxh[0][0] * x1 + Wxh[0][1] * x2;
    const inTerm2 = Wxh[1][0] * x1 + Wxh[1][1] * x2;

    const recTerm1 = Whh[0][0] * hPrev1 + Whh[0][1] * hPrev2;
    const recTerm2 = Whh[1][0] * hPrev1 + Whh[1][1] * hPrev2;

    const a1 = inTerm1 + recTerm1 + bias;
    const a2 = inTerm2 + recTerm2 + bias;

    const h1 = applyAct(a1, act);
    const h2 = applyAct(a2, act);

    const inMag = Math.hypot(inTerm1, inTerm2);
    const recMag = Math.hypot(recTerm1, recTerm2);
    const hMag = Math.hypot(h1, h2);

    return {
      Wxh,
      Whh,
      inTerm: [inTerm1, inTerm2],
      recTerm: [recTerm1, recTerm2],
      a: [a1, a2],
      h: [h1, h2],
      inMag,
      recMag,
      hMag,
    };
  }, [x1, x2, hPrev1, hPrev2, wxhScale, whhScale, bias, act]);

  const inStroke = 1.4 + clamp(calc.inMag / 2.2, 0, 1) * 2.4;
  const inOpacity = 0.35 + clamp(calc.inMag / 1.5, 0, 1) * 0.65;
  const recStroke = 1.4 + clamp(calc.recMag / 1.6, 0, 1) * 2.4;
  const recOpacity = 0.35 + clamp(calc.recMag / 1.2, 0, 1) * 0.65;
  const biasStroke = 1.2 + clamp(Math.abs(bias), 0, 1) * 1.8;
  const biasOpacity = 0.35 + clamp(Math.abs(bias) / 0.6, 0, 1) * 0.65;
  const outStroke = 1.6 + clamp(calc.hMag / 1.4, 0, 1) * 2.2;

  const actLatex =
    act === 'tanh' ? '\\tanh' : act === 'sigmoid' ? '\\sigma' : '\\operatorname{ReLU}';
  const rangeLatex =
    act === 'tanh' ? '(-1, +1)' : act === 'sigmoid' ? '(0, 1)' : '[0, \\infty)';

  return (
    <div className="flex h-full min-h-0 flex-col rounded-lg border border-slate-200 bg-white p-3.5">
      {/* Diagram Header + Legend + Activation Switcher */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-2 shrink-0">
        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
          <span className="text-sm font-semibold text-slate-800">
            Architectural &amp; Signal Flow Diagram
          </span>
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-xs bg-blue-600" aria-hidden="true" />
              <span>Inputs / Projections</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-xs bg-cyan-600" aria-hidden="true" />
              <span>Temporal State</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-xs bg-orange-600" aria-hidden="true" />
              <span>Sum / Activation / Output</span>
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-slate-500">
            Activation <InlineMath latex="\phi" />:
          </span>
          <div className="flex rounded-md bg-slate-100 p-0.5">
            {(['tanh', 'sigmoid', 'relu'] as ActFn[]).map((fn) => (
              <button
                key={fn}
                type="button"
                onClick={() => setAct(fn)}
                className={`rounded px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  act === fn ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {fn}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Split: Sliders (left) + Enlarged Interactive Block Diagram (right) */}
      <div
        className={`grid flex-1 min-h-0 gap-4 items-stretch ${
          forceDesktopLayout ? 'grid-cols-12' : 'grid-cols-1 lg:grid-cols-12'
        }`}
      >
        {/* Left: Sliding Bars */}
        <div
          className={`flex flex-col justify-between rounded-lg border border-slate-200 bg-slate-50/60 p-3.5 ${
            forceDesktopLayout ? 'col-span-4' : 'lg:col-span-4'
          }`}
        >
          <div className="grid grid-cols-2 gap-x-3.5 gap-y-3">
            <label className="block text-[13px] text-slate-700">
              <span className="flex justify-between font-medium">
                <InlineMath latex="x_t[0]" />
                <span className="font-mono text-blue-700 tabular-nums">{x1.toFixed(2)}</span>
              </span>
              <input
                type="range"
                min={-2}
                max={2}
                step={0.1}
                value={x1}
                onChange={(e) => setX1(Number(e.target.value))}
                className="mt-1.5 w-full accent-blue-600 cursor-pointer"
              />
            </label>
            <label className="block text-[13px] text-slate-700">
              <span className="flex justify-between font-medium">
                <InlineMath latex="x_t[1]" />
                <span className="font-mono text-blue-700 tabular-nums">{x2.toFixed(2)}</span>
              </span>
              <input
                type="range"
                min={-2}
                max={2}
                step={0.1}
                value={x2}
                onChange={(e) => setX2(Number(e.target.value))}
                className="mt-1.5 w-full accent-blue-600 cursor-pointer"
              />
            </label>
            <label className="block text-[13px] text-slate-700">
              <span className="flex justify-between font-medium">
                <InlineMath latex="h_{t-1}[0]" />
                <span className="font-mono text-cyan-700 tabular-nums">{hPrev1.toFixed(2)}</span>
              </span>
              <input
                type="range"
                min={-1}
                max={1}
                step={0.1}
                value={hPrev1}
                onChange={(e) => setHPrev1(Number(e.target.value))}
                className="mt-1.5 w-full accent-cyan-600 cursor-pointer"
              />
            </label>
            <label className="block text-[13px] text-slate-700">
              <span className="flex justify-between font-medium">
                <InlineMath latex="h_{t-1}[1]" />
                <span className="font-mono text-cyan-700 tabular-nums">{hPrev2.toFixed(2)}</span>
              </span>
              <input
                type="range"
                min={-1}
                max={1}
                step={0.1}
                value={hPrev2}
                onChange={(e) => setHPrev2(Number(e.target.value))}
                className="mt-1.5 w-full accent-cyan-600 cursor-pointer"
              />
            </label>
            <label className="block text-[13px] text-slate-700">
              <span className="flex justify-between font-medium">
                <span>
                  Scale <InlineMath latex="W_{xh}" />
                </span>
                <span className="font-mono text-slate-900 tabular-nums">{wxhScale.toFixed(2)}</span>
              </span>
              <input
                type="range"
                min={-1.5}
                max={1.5}
                step={0.1}
                value={wxhScale}
                onChange={(e) => setWxhScale(Number(e.target.value))}
                className="mt-1.5 w-full accent-blue-600 cursor-pointer"
              />
            </label>
            <label className="block text-[13px] text-slate-700">
              <span className="flex justify-between font-medium">
                <span>
                  Scale <InlineMath latex="W_{hh}" />
                </span>
                <span className="font-mono text-slate-900 tabular-nums">{whhScale.toFixed(2)}</span>
              </span>
              <input
                type="range"
                min={-1.5}
                max={1.5}
                step={0.1}
                value={whhScale}
                onChange={(e) => setWhhScale(Number(e.target.value))}
                className="mt-1.5 w-full accent-cyan-600 cursor-pointer"
              />
            </label>
          </div>

          <label className="mt-2 block text-[13px] text-slate-700">
            <span className="flex justify-between font-medium">
              <span>
                Bias <InlineMath latex="b_h" /> (uniform)
              </span>
              <span className="font-mono text-orange-800 tabular-nums">{bias.toFixed(2)}</span>
            </span>
            <input
              type="range"
              min={-1}
              max={1}
              step={0.05}
              value={bias}
              onChange={(e) => setBias(Number(e.target.value))}
              className="mt-1.5 w-full accent-orange-600 cursor-pointer"
            />
          </label>

          {/* Compact Output Summary inside Left Panel */}
          <div className="mt-3 rounded-md border border-orange-200/80 bg-orange-50/50 px-3 py-2 text-[16px] leading-[1.4] text-slate-800">
            <div className="font-medium text-orange-950">
              <InlineMath latex={`h_t = [${calc.h[0].toFixed(3)},\\; ${calc.h[1].toFixed(3)}]^\\top`} />
            </div>
            <div className="mt-0.5 text-[14px] text-slate-600">
              <InlineMath latex={`\\|h_t\\|_2 = ${calc.hMag.toFixed(4)}`} /> · Range{' '}
              <InlineMath latex={rangeLatex} />
            </div>
          </div>
        </div>

        {/* Right: Enlarged Live Block Diagram */}
        <div
          className={`flex flex-col min-h-0 ${
            forceDesktopLayout ? 'col-span-8' : 'lg:col-span-8'
          }`}
        >
          <div className="flex flex-1 min-h-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50/70 p-2.5">
            <svg
              viewBox="0 0 720 268"
              className="h-full w-full max-h-full max-w-full"
              role="img"
              aria-label="Interactive hidden state vector computation block diagram"
            >
              <defs>
                <marker id="hse-arrow-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#2563EB" />
                </marker>
                <marker id="hse-arrow-teal" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#0891B2" />
                </marker>
                <marker id="hse-arrow-orange" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#EA580C" />
                </marker>
              </defs>

              {/* Previous hidden state h_{t-1} */}
              <rect x="14" y="20" width="114" height="80" rx="8" fill="#ECFEFF" stroke="#0891B2" strokeWidth="1.8" />
              <SvgMath cx={71} cy={38} width={108} height={22} latex="h_{t-1}" color="#0E7490" fontSize={13} />
              <SvgMath
                cx={71}
                cy={58}
                width={108}
                height={20}
                latex={`[${hPrev1.toFixed(1)},\\; ${hPrev2.toFixed(1)}]^\\top`}
                color="#0E7490"
                fontSize={11}
              />
              {[hPrev1, hPrev2].map((v, i) => {
                const r = signedBarRect(v, 1, 26, 90);
                const y = 72 + i * 10;
                return (
                  <g key={`hp-${i}`}>
                    <rect x="26" y={y} width="90" height="5" rx="2.5" fill="#CFFAFE" />
                    <line x1="71" y1={y - 1} x2="71" y2={y + 6} stroke="#0E7490" strokeWidth="1" opacity="0.5" />
                    <rect x={r.x} y={y} width={r.width} height="5" rx="2.5" fill="#0891B2" />
                  </g>
                );
              })}

              {/* Current input x_t */}
              <rect x="14" y="150" width="114" height="80" rx="8" fill="#EFF6FF" stroke="#2563EB" strokeWidth="1.8" />
              <SvgMath cx={71} cy={168} width={108} height={22} latex="x_t" color="#1E40AF" fontSize={13} />
              <SvgMath
                cx={71}
                cy={188}
                width={108}
                height={20}
                latex={`[${x1.toFixed(1)},\\; ${x2.toFixed(1)}]^\\top`}
                color="#1E40AF"
                fontSize={11}
              />
              {[x1, x2].map((v, i) => {
                const r = signedBarRect(v, 2, 26, 90);
                const y = 202 + i * 10;
                return (
                  <g key={`xt-${i}`}>
                    <rect x="26" y={y} width="90" height="5" rx="2.5" fill="#DBEAFE" />
                    <line x1="71" y1={y - 1} x2="71" y2={y + 6} stroke="#1E40AF" strokeWidth="1" opacity="0.5" />
                    <rect x={r.x} y={y} width={r.width} height="5" rx="2.5" fill="#2563EB" />
                  </g>
                );
              })}

              {/* Arrows into W_hh and W_xh */}
              <line
                x1="128"
                y1="60"
                x2="162"
                y2="60"
                stroke="#0891B2"
                strokeWidth={recStroke}
                strokeOpacity={recOpacity}
                markerEnd="url(#hse-arrow-teal)"
              />
              <line
                x1="128"
                y1="190"
                x2="162"
                y2="190"
                stroke="#2563EB"
                strokeWidth={inStroke}
                strokeOpacity={inOpacity}
                markerEnd="url(#hse-arrow-blue)"
              />

              {/* W_hh projection block */}
              <rect x="166" y="20" width="128" height="80" rx="8" fill="#FFFFFF" stroke="#0891B2" strokeWidth="1.6" />
              <SvgMath
                cx={230}
                cy={40}
                width={122}
                height={22}
                latex={`W_{hh}\\;(\\times ${whhScale.toFixed(2)})`}
                color="#0F172A"
                fontSize={11.5}
              />
              <SvgMath cx={230} cy={61} width={122} height={20} latex="W_{hh} h_{t-1}" color="#0E7490" fontSize={11} />
              <SvgMath
                cx={230}
                cy={82}
                width={122}
                height={20}
                latex={`[${calc.recTerm[0].toFixed(2)},\\; ${calc.recTerm[1].toFixed(2)}]`}
                color="#334155"
                fontSize={10.5}
              />

              {/* W_xh projection block */}
              <rect x="166" y="150" width="128" height="80" rx="8" fill="#FFFFFF" stroke="#2563EB" strokeWidth="1.6" />
              <SvgMath
                cx={230}
                cy={170}
                width={122}
                height={22}
                latex={`W_{xh}\\;(\\times ${wxhScale.toFixed(2)})`}
                color="#0F172A"
                fontSize={11.5}
              />
              <SvgMath cx={230} cy={191} width={122} height={20} latex="W_{xh} x_t" color="#1E40AF" fontSize={11} />
              <SvgMath
                cx={230}
                cy={212}
                width={122}
                height={20}
                latex={`[${calc.inTerm[0].toFixed(2)},\\; ${calc.inTerm[1].toFixed(2)}]`}
                color="#334155"
                fontSize={10.5}
              />

              {/* Summation Node + Bias */}
              <line
                x1="294"
                y1="60"
                x2="333"
                y2="112"
                stroke="#0891B2"
                strokeWidth={recStroke}
                strokeOpacity={recOpacity}
                markerEnd="url(#hse-arrow-teal)"
              />
              <line
                x1="294"
                y1="190"
                x2="333"
                y2="138"
                stroke="#2563EB"
                strokeWidth={inStroke}
                strokeOpacity={inOpacity}
                markerEnd="url(#hse-arrow-blue)"
              />
              <circle cx="350" cy="125" r="21" fill="#FFF7ED" stroke="#EA580C" strokeWidth="2" />
              <SvgMath cx={350} cy={125} width={28} height={28} latex="+" color="#9A3412" fontSize={17} />

              <line
                x1="350"
                y1="205"
                x2="350"
                y2="150"
                stroke="#EA580C"
                strokeWidth={biasStroke}
                strokeOpacity={biasOpacity}
                markerEnd="url(#hse-arrow-orange)"
              />
              <rect x="308" y="208" width="84" height="28" rx="6" fill="#FFF7ED" stroke="#FDBA74" />
              <SvgMath
                cx={350}
                cy={222}
                width={80}
                height={22}
                latex={`b_h = ${bias.toFixed(2)}`}
                color="#9A3412"
                fontSize={11}
              />

              {/* Pre-activation arrow */}
              <line
                x1="371"
                y1="125"
                x2="412"
                y2="125"
                stroke="#EA580C"
                strokeWidth="2.2"
                markerEnd="url(#hse-arrow-orange)"
              />
              <SvgMath cx={392} cy={106} width={36} height={20} latex="a_t" color="#9A3412" fontSize={12} />

              {/* Activation Block phi(a_t) */}
              <rect x="416" y="72" width="114" height="106" rx="8" fill="#FFF7ED" stroke="#EA580C" strokeWidth="2" />
              <SvgMath
                cx={473}
                cy={94}
                width={108}
                height={24}
                latex={`\\phi = ${actLatex}`}
                color="#9A3412"
                fontSize={12.5}
              />
              <SvgMath cx={473} cy={118} width={108} height={20} latex="a_t =" color="#64748B" fontSize={10.5} />
              <SvgMath
                cx={473}
                cy={137}
                width={108}
                height={20}
                latex={`[${calc.a[0].toFixed(2)},\\; ${calc.a[1].toFixed(2)}]`}
                color="#0F172A"
                fontSize={11}
              />
              <SvgMath
                cx={473}
                cy={160}
                width={108}
                height={20}
                latex={`\\text{Range } ${rangeLatex}`}
                color="#64748B"
                fontSize={10}
              />

              {/* Output Arrow & Final Hidden State h_t */}
              <line
                x1="530"
                y1="125"
                x2="558"
                y2="125"
                stroke="#EA580C"
                strokeWidth={outStroke}
                markerEnd="url(#hse-arrow-orange)"
              />
              <rect x="562" y="64" width="120" height="122" rx="8" fill="#FFF7ED" stroke="#EA580C" strokeWidth="2.2" />
              <SvgMath cx={622} cy={83} width={114} height={22} latex="h_t" color="#9A3412" fontSize={13.5} />
              <SvgMath
                cx={622}
                cy={105}
                width={114}
                height={22}
                latex={`[${calc.h[0].toFixed(2)},\\; ${calc.h[1].toFixed(2)}]^\\top`}
                color="#9A3412"
                fontSize={11.5}
              />
              {calc.h.map((v, i) => {
                const maxScale = act === 'relu' ? 2.5 : 1;
                const r = signedBarRect(v, maxScale, 574, 96);
                const y = 126 + i * 16;
                return (
                  <g key={`ht-${i}`}>
                    <rect x="574" y={y} width="96" height="8" rx="4" fill="#FFEDD5" stroke="#FED7AA" strokeWidth="0.8" />
                    <line x1="622" y1={y - 1} x2="622" y2={y + 9} stroke="#9A3412" strokeWidth="1" opacity="0.45" />
                    <rect
                      x={r.x}
                      y={y}
                      width={r.width}
                      height="8"
                      rx="4"
                      fill={v >= 0 ? '#EA580C' : '#0891B2'}
                    />
                  </g>
                );
              })}
              <SvgMath
                cx={622}
                cy={170}
                width={114}
                height={20}
                latex={`\\|h_t\\|_2 = ${calc.hMag.toFixed(2)}`}
                color="#7C2D12"
                fontSize={10.5}
              />

              {/* Forward to t+1 */}
              <line
                x1="682"
                y1="125"
                x2="712"
                y2="125"
                stroke="#0891B2"
                strokeWidth={outStroke}
                markerEnd="url(#hse-arrow-teal)"
              />
              <SvgMath cx={698} cy={106} width={38} height={20} latex="t+1" color="#0E7490" fontSize={10.5} />

              {/* Bottom legend note inside SVG */}
              <SvgMath
                cx={360}
                cy={253}
                width={680}
                height={22}
                latex="\text{Adjust any slider on the left to update projections, signal thickness, pre-activations } a_t, \text{ and } h_t \text{ live.}"
                color="#475569"
                fontSize={11}
              />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
};
