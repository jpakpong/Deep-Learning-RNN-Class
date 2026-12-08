import { RotateCcw } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { InlineMath } from '../EquationRenderer';
import { SvgMath } from '../diagrams/FoundationsDiagrams';

const sig = (x: number) => 1 / (1 + Math.exp(-x));

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function fmtSigned(n: number, digits = 2): string {
  const fixed = n.toFixed(digits);
  return n >= 0 && Number(fixed) > 0 ? `+${fixed}` : fixed;
}

interface LstmCellLabProps {
  forceDesktopLayout?: boolean;
}

export const LstmCellLab: React.FC<LstmCellLabProps> = ({
  forceDesktopLayout = false,
}) => {
  const [xVal, setXVal] = useState(1.2);
  const [hPrev, setHPrev] = useState(0.4);
  const [cPrev, setCPrev] = useState(1.5);
  const [manualGates, setManualGates] = useState(true);

  const [fManual, setFManual] = useState(0.85);
  const [iManual, setIManual] = useState(0.7);
  const [cCandManual, setCCandManual] = useState(0.6);
  const [oManual, setOManual] = useState(0.8);

  const state = useMemo(() => {
    const f = manualGates ? fManual : sig(0.8 * xVal + 0.9 * hPrev + 0.5);
    const i = manualGates ? iManual : sig(1.1 * xVal + 0.5 * hPrev - 0.2);
    const cCand = manualGates ? cCandManual : Math.tanh(0.9 * xVal + 0.6 * hPrev);
    const o = manualGates ? oManual : sig(0.7 * xVal + 0.8 * hPrev + 0.1);

    const retainTerm = f * cPrev;
    const writeTerm = i * cCand;
    const cNew = retainTerm + writeTerm;
    const tanhC = Math.tanh(cNew);
    const hNew = o * tanhC;

    return { f, i, cCand, o, retainTerm, writeTerm, cNew, tanhC, hNew };
  }, [manualGates, fManual, iManual, cCandManual, oManual, xVal, hPrev, cPrev]);

  const handleReset = () => {
    setManualGates(true);
    setXVal(1.2);
    setHPrev(0.4);
    setCPrev(1.5);
    setFManual(0.85);
    setIManual(0.7);
    setCCandManual(0.6);
    setOManual(0.8);
  };

  // Proportional stroke widths reactive to live scalar signals
  const cPrevW = 1.6 + clamp(Math.abs(cPrev) / 3, 0, 1) * 2.4;
  const fGateW = 1.3 + state.f * 2.4;
  const iGateW = 1.3 + state.i * 2.2;
  const cCandW = 1.3 + Math.abs(state.cCand) * 2.2;
  const writeW = 1.4 + clamp(Math.abs(state.writeTerm) / 1.2, 0, 1) * 2.2;
  const cNewW = 1.8 + clamp(Math.abs(state.cNew) / 3.5, 0, 1) * 2.6;
  const oGateW = 1.3 + state.o * 2.2;
  const hOutW = 1.6 + clamp(Math.abs(state.hNew), 0, 1) * 2.6;

  return (
    <div className="flex h-full min-h-0 flex-col rounded-lg border border-slate-200 bg-white p-3.5">
      {/* Header: Legend + Mode Switcher + Reset */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2.5 border-b border-slate-100 pb-2 shrink-0">
        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
          <span className="text-sm font-semibold text-slate-800">
            Architectural &amp; Signal Flow Diagram
          </span>
          <div className="hidden xl:flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-xs bg-blue-600" aria-hidden="true" />
              <span>Inputs &amp; Gate Control</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-xs bg-cyan-600" aria-hidden="true" />
              <span>Candidate &amp; Hidden State</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-xs bg-orange-600" aria-hidden="true" />
              <span>Cell Memory Highway</span>
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-md bg-slate-100 p-0.5">
            <button
              type="button"
              onClick={() => setManualGates(true)}
              className={`rounded px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                manualGates
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Direct Gate Control
            </button>
            <button
              type="button"
              onClick={() => setManualGates(false)}
              className={`rounded px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                !manualGates
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Compute from <InlineMath latex="x_t, h_{t-1}" />
            </button>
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

      {/* Main Split: Sliders + Equations (Left) & Reactive LSTM Flow Diagram (Right) */}
      <div
        className={`grid flex-1 min-h-0 gap-4 items-stretch ${
          forceDesktopLayout ? 'grid-cols-12' : 'grid-cols-1 lg:grid-cols-12'
        }`}
      >
        {/* Left: Sliding Bars + Complete 6 LSTM Equations Reference */}
        <div
          className={`flex flex-col justify-between rounded-lg border border-slate-200 bg-slate-50/60 p-3 ${
            forceDesktopLayout ? 'col-span-4' : 'lg:col-span-4'
          }`}
        >
          <div className="space-y-2.5">
            {/* Prior State & Input Sliders */}
            <div className="grid grid-cols-3 gap-2.5">
              <label className="block text-[13px] text-slate-700">
                <span className="flex items-center justify-between font-medium">
                  <InlineMath latex="c_{t-1}" />
                  <span className="font-mono font-semibold text-orange-700 tabular-nums">
                    {cPrev.toFixed(1)}
                  </span>
                </span>
                <input
                  type="range"
                  min={-3}
                  max={3}
                  step={0.1}
                  value={cPrev}
                  onChange={(e) => setCPrev(Number(e.target.value))}
                  className="mt-1 w-full accent-orange-600 cursor-pointer"
                />
              </label>

              <label className="block text-[13px] text-slate-700">
                <span className="flex items-center justify-between font-medium">
                  <InlineMath latex="h_{t-1}" />
                  <span className="font-mono font-semibold text-cyan-700 tabular-nums">
                    {hPrev.toFixed(1)}
                  </span>
                </span>
                <input
                  type="range"
                  min={-1}
                  max={1}
                  step={0.1}
                  value={hPrev}
                  onChange={(e) => setHPrev(Number(e.target.value))}
                  className="mt-1 w-full accent-cyan-600 cursor-pointer"
                />
              </label>

              <label className="block text-[13px] text-slate-700">
                <span className="flex items-center justify-between font-medium">
                  <InlineMath latex="x_t" />
                  <span className="font-mono font-semibold text-blue-700 tabular-nums">
                    {xVal.toFixed(1)}
                  </span>
                </span>
                <input
                  type="range"
                  min={-2}
                  max={2}
                  step={0.1}
                  value={xVal}
                  onChange={(e) => setXVal(Number(e.target.value))}
                  className="mt-1 w-full accent-blue-600 cursor-pointer"
                />
              </label>
            </div>

            {/* Gate Sliders (interactive in manual mode, live meters in computed mode) */}
            <div className="grid grid-cols-2 gap-x-3 gap-y-2 rounded-md border border-slate-200 bg-white/80 p-2.5">
              {[
                {
                  name: 'Forget',
                  latex: 'f_t',
                  val: state.f,
                  manualVal: fManual,
                  set: setFManual,
                  min: 0,
                  max: 1,
                  step: 0.02,
                  accent: 'accent-orange-600',
                  barBg: 'bg-orange-600',
                  valColor: 'text-orange-700',
                },
                {
                  name: 'Input',
                  latex: 'i_t',
                  val: state.i,
                  manualVal: iManual,
                  set: setIManual,
                  min: 0,
                  max: 1,
                  step: 0.02,
                  accent: 'accent-blue-600',
                  barBg: 'bg-blue-600',
                  valColor: 'text-blue-700',
                },
                {
                  name: 'Cand',
                  latex: '\\tilde{c}_t',
                  val: state.cCand,
                  manualVal: cCandManual,
                  set: setCCandManual,
                  min: -1,
                  max: 1,
                  step: 0.05,
                  accent: 'accent-cyan-600',
                  barBg: 'bg-cyan-600',
                  valColor: 'text-cyan-700',
                },
                {
                  name: 'Output',
                  latex: 'o_t',
                  val: state.o,
                  manualVal: oManual,
                  set: setOManual,
                  min: 0,
                  max: 1,
                  step: 0.02,
                  accent: 'accent-blue-600',
                  barBg: 'bg-blue-600',
                  valColor: 'text-blue-700',
                },
              ].map((g) => (
                <label key={g.name} className="block text-[13px] text-slate-700">
                  <span className="flex items-center justify-between font-medium">
                    <span>
                      {g.name} <InlineMath latex={g.latex} />
                    </span>
                    <span className={`font-mono font-semibold tabular-nums ${g.valColor}`}>
                      {g.val.toFixed(2)}
                    </span>
                  </span>
                  {manualGates ? (
                    <input
                      type="range"
                      min={g.min}
                      max={g.max}
                      step={g.step}
                      value={g.manualVal}
                      onChange={(e) => g.set(Number(e.target.value))}
                      className={`mt-1 w-full cursor-pointer ${g.accent}`}
                    />
                  ) : (
                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                      <div
                        className={`h-full rounded-full transition-all duration-150 ${g.barBg}`}
                        style={{
                          width: `${clamp(
                            g.min < 0 ? Math.abs(g.val) * 100 : g.val * 100,
                            4,
                            100
                          )}%`,
                        }}
                      />
                    </div>
                  )}
                </label>
              ))}
            </div>
          </div>

          {/* Complete LSTM Equations Compact Reference Box */}
          <div className="mt-2.5 rounded-md border border-slate-200 bg-white px-3 py-2 text-[12.5px] leading-[1.45] text-slate-700">
            <div className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Complete LSTM Cell Equations
            </div>
            <div className="space-y-1">
              <div>
                <InlineMath latex="f_t = \sigma(W_f x_t + U_f h_{t-1} + b_f)" />
              </div>
              <div>
                <InlineMath latex="i_t = \sigma(W_i x_t + U_i h_{t-1} + b_i)" />
              </div>
              <div>
                <InlineMath latex="\tilde{c}_t = \tanh(W_c x_t + U_c h_{t-1} + b_c)" />
              </div>
              <div>
                <InlineMath latex="o_t = \sigma(W_o x_t + U_o h_{t-1} + b_o)" />
              </div>
              <div className="border-t border-slate-100 pt-1 text-slate-900 font-medium">
                <InlineMath latex="c_t = f_t \odot c_{t-1} + i_t \odot \tilde{c}_t" className="text-orange-800" />
                <span className="mx-1.5 text-slate-300">|</span>
                <InlineMath latex="h_t = o_t \odot \tanh(c_t)" className="text-cyan-800" />
              </div>
            </div>
          </div>
        </div>

        {/* Right: Enlarged Reactive LSTM Flow Diagram + Live Numerical Strip */}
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
              aria-label="Interactive LSTM Cell Gate and Highway Signal Flow Diagram"
            >
              <defs>
                <marker id="lstm-navy" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#334155" />
                </marker>
                <marker id="lstm-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#2563EB" />
                </marker>
                <marker id="lstm-teal" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#0891B2" />
                </marker>
                <marker id="lstm-orange" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#EA580C" />
                </marker>
              </defs>

              {/* Outer Cell Boundary */}
              <rect x="110" y="16" width="606" height="236" rx="14" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.8" />
              <text x="128" y="36" fontSize="11.5" fontWeight="700" fill="#475569">
                LSTM Cell (Time Step t)
              </text>
              <text x="698" y="36" textAnchor="end" fontSize="11" fontWeight="600" fill="#9A3412">
                Additive Cell-State Highway
              </text>

              {/* Cell-State Highway (c_{t-1} -> Forget x -> Add + -> c_t) */}
              <line x1="22" y1="70" x2="182" y2="70" stroke="#EA580C" strokeWidth={cPrevW} markerEnd="url(#lstm-orange)" />
              <line x1="215" y1="70" x2="378" y2="70" stroke="#EA580C" strokeWidth={Math.max(1.8, (cPrevW + fGateW) * 0.5)} markerEnd="url(#lstm-orange)" />
              <line x1="411" y1="70" x2="808" y2="70" stroke="#EA580C" strokeWidth={cNewW} markerEnd="url(#lstm-orange)" />

              <SvgMath cx={64} cy={50} width={96} height={22} latex={`c_{t-1}=${cPrev.toFixed(1)}`} color="#9A3412" fontSize={12.5} />
              <SvgMath cx={764} cy={50} width={92} height={22} latex={`c_t=${state.cNew.toFixed(2)}`} color="#9A3412" fontSize={12.5} />

              {/* Live Retained Memory Badge on Highway */}
              <rect x="242" y="42" width="112" height="20" rx="5" fill="#FFF7ED" stroke="#FDBA74" />
              <SvgMath cx={298} cy={52} width={108} height={18} latex={`f_t c_{t-1}=${fmtSigned(state.retainTerm)}`} color="#9A3412" fontSize={10.5} />

              {/* Forget Multiply (x) & Write Add (+) */}
              <circle cx="200" cy="70" r="15" fill="#FFF7ED" stroke="#EA580C" strokeWidth="2.2" />
              <SvgMath cx={200} cy={70} width={26} height={26} latex="\times" color="#9A3412" fontSize={15} />

              <circle cx="396" cy="70" r="15" fill="#FFF7ED" stroke="#EA580C" strokeWidth="2.2" />
              <SvgMath cx={396} cy={70} width={26} height={26} latex="+" color="#9A3412" fontSize={15} />

              {/* Input Gate * Candidate Multiply (x) & Write Arrow up to (+) */}
              <circle cx="396" cy="118" r="13" fill="#EFF6FF" stroke="#2563EB" strokeWidth="1.9" />
              <SvgMath cx={396} cy={118} width={24} height={24} latex="\times" color="#1E40AF" fontSize={14} />
              <line x1="396" y1="105" x2="396" y2="88" stroke="#EA580C" strokeWidth={writeW} markerEnd="url(#lstm-orange)" />

              <rect x="420" y="86" width="112" height="20" rx="5" fill="#EFF6FF" stroke="#93C5FD" />
              <SvgMath cx={476} cy={96} width={108} height={18} latex={`i_t\\tilde{c}_t=${fmtSigned(state.writeTerm)}`} color="#1E40AF" fontSize={10.5} />

              {/* Four Live Gate Blocks */}
              {[
                { cx: 200, w: 88, latex: 'f_t\\;(\\sigma)', sub: `Forget · ${state.f.toFixed(2)}`, ratio: state.f, color: '#EA580C', fill: '#FB923C', track: '#FFEDD5' },
                { cx: 326, w: 88, latex: 'i_t\\;(\\sigma)', sub: `Input · ${state.i.toFixed(2)}`, ratio: state.i, color: '#2563EB', fill: '#3B82F6', track: '#DBEAFE' },
                { cx: 466, w: 94, latex: '\\tilde{c}_t\\;(\\tanh)', sub: `Cand · ${fmtSigned(state.cCand)}`, ratio: Math.abs(state.cCand), color: '#0891B2', fill: '#06B6D4', track: '#CFFAFE' },
                { cx: 584, w: 88, latex: 'o_t\\;(\\sigma)', sub: `Output · ${state.o.toFixed(2)}`, ratio: state.o, color: '#2563EB', fill: '#3B82F6', track: '#DBEAFE' },
              ].map((g) => (
                <g key={g.latex}>
                  <rect
                    x={g.cx - g.w / 2}
                    y="144"
                    width={g.w}
                    height="54"
                    rx="7"
                    fill="#F8FAFC"
                    stroke={g.color}
                    strokeWidth="1.8"
                  />
                  <SvgMath cx={g.cx} cy={157} width={g.w - 4} height={20} latex={g.latex} color="#0F172A" fontSize={12.5} />
                  <text x={g.cx} y="176" textAnchor="middle" fontSize="10" fontWeight="600" fill="#475569">
                    {g.sub}
                  </text>
                  <rect x={g.cx - g.w / 2 + 8} y="185" width={g.w - 16} height="5.5" rx="2.5" fill={g.track} />
                  <rect
                    x={g.cx - g.w / 2 + 8}
                    y="185"
                    width={Math.max(4, (g.w - 16) * clamp(g.ratio, 0, 1))}
                    height="5.5"
                    rx="2.5"
                    fill={g.fill}
                  />
                </g>
              ))}

              {/* Orthogonal Gate Output Wires */}
              <line x1="200" y1="144" x2="200" y2="88" stroke="#EA580C" strokeWidth={fGateW} markerEnd="url(#lstm-orange)" />
              <path
                d="M 326 144 L 326 118 L 380 118"
                fill="none"
                stroke="#2563EB"
                strokeWidth={iGateW}
                strokeLinejoin="round"
                markerEnd="url(#lstm-blue)"
              />
              <path
                d="M 466 144 L 466 118 L 412 118"
                fill="none"
                stroke="#0891B2"
                strokeWidth={cCandW}
                strokeLinejoin="round"
                markerEnd="url(#lstm-teal)"
              />

              {/* Output Branch: c_t -> tanh(c_t) -> Output Multiply (x) <- o_t -> h_t */}
              <circle cx="674" cy="70" r="4.5" fill="#EA580C" />
              <line x1="674" y1="70" x2="674" y2="92" stroke="#EA580C" strokeWidth="2.1" markerEnd="url(#lstm-orange)" />
              <rect x="636" y="94" width="76" height="34" rx="6" fill="#FFF7ED" stroke="#EA580C" strokeWidth="1.8" />
              <SvgMath cx={674} cy={106} width={72} height={18} latex="\tanh(c_t)" color="#9A3412" fontSize={11} />
              <text x="674" y="123" textAnchor="middle" fontSize="10" fontWeight="700" fill="#9A3412" fontFamily="IBM Plex Mono">
                {fmtSigned(state.tanhC)}
              </text>
              <line x1="674" y1="128" x2="674" y2="154" stroke="#EA580C" strokeWidth="2.1" markerEnd="url(#lstm-orange)" />

              <circle cx="674" cy="171" r="14" fill="#ECFEFF" stroke="#0891B2" strokeWidth="2.1" />
              <SvgMath cx={674} cy={171} width={24} height={24} latex="\times" color="#0E7490" fontSize={14} />
              <line x1="628" y1="171" x2="657" y2="171" stroke="#2563EB" strokeWidth={oGateW} markerEnd="url(#lstm-blue)" />

              {/* h_t Output */}
              <line x1="688" y1="171" x2="808" y2="171" stroke="#0891B2" strokeWidth={hOutW} markerEnd="url(#lstm-teal)" />
              <SvgMath cx={764} cy={151} width={92} height={22} latex={`h_t=${state.hNew.toFixed(2)}`} color="#0E7490" fontSize={12.5} />

              {/* Dual Input Entry (h_{t-1} + x_t) -> Concatenation Bus */}
              <line x1="22" y1="220" x2="130" y2="220" stroke="#0891B2" strokeWidth="2.4" markerEnd="url(#lstm-teal)" />
              <SvgMath cx={64} cy={201} width={92} height={22} latex={`h_{t-1}=${hPrev.toFixed(1)}`} color="#0E7490" fontSize={12.5} />

              <rect x="94" y="260" width="88" height="22" rx="6" fill="#EFF6FF" stroke="#2563EB" strokeWidth="1.6" />
              <SvgMath cx={138} cy={271} width={84} height={18} latex={`x_t=${xVal.toFixed(1)}`} color="#1E40AF" fontSize={12} />
              <line x1="138" y1="260" x2="138" y2="228" stroke="#2563EB" strokeWidth="2.2" markerEnd="url(#lstm-blue)" />

              <line x1="138" y1="220" x2="584" y2="220" stroke="#334155" strokeWidth="2.2" />
              <circle cx="138" cy="220" r="5.5" fill="#0F172A" />

              <rect x="218" y="226" width="88" height="20" rx="5" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.2" />
              <SvgMath cx={262} cy={236} width={84} height={18} latex="[h_{t-1},\; x_t]" color="#334155" fontSize={11} />

              {[200, 326, 466, 584].map((gx) => (
                <line key={gx} x1={gx} y1="220" x2={gx} y2="200" stroke="#334155" strokeWidth="1.8" markerEnd="url(#lstm-navy)" />
              ))}

              {/* Bottom Live Dataflow Strip */}
              <rect x="18" y="292" width="804" height="36" rx="8" fill="#FFFFFF" stroke="#CBD5E1" />
              <SvgMath
                cx={420}
                cy={310}
                width={790}
                height={26}
                latex={`c_t = (${state.f.toFixed(2)})(${cPrev.toFixed(1)}) + (${state.i.toFixed(2)})(${state.cCand.toFixed(2)}) = ${state.cNew.toFixed(3)} \\qquad h_t = (${state.o.toFixed(2)})\\tanh(${state.cNew.toFixed(2)}) = ${state.hNew.toFixed(3)}`}
                color="#0F172A"
                fontSize={13}
              />
            </svg>
          </div>

          {/* Bottom 3 Live Summary Cards (Matching Slide 19 Structure) */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 shrink-0 tabular-nums">
            <div className="rounded-md border border-orange-200 bg-orange-50/60 px-3 py-2">
              <div className="text-xs font-medium text-orange-700">
                Retained Memory (<InlineMath latex="f_t \odot c_{t-1}" />)
              </div>
              <div className="mt-0.5 text-[18px] leading-[1.35] font-semibold text-orange-950">
                <InlineMath
                  latex={`${state.f.toFixed(2)} \\times ${cPrev.toFixed(1)} = ${state.retainTerm.toFixed(3)}`}
                />
              </div>
            </div>

            <div className="rounded-md border border-blue-200 bg-blue-50/60 px-3 py-2">
              <div className="text-xs font-medium text-blue-700">
                Candidate Write (<InlineMath latex="i_t \odot \tilde{c}_t" />)
              </div>
              <div className="mt-0.5 text-[18px] leading-[1.35] font-semibold text-blue-950">
                <InlineMath
                  latex={`${state.i.toFixed(2)} \\times (${state.cCand.toFixed(2)}) = ${fmtSigned(state.writeTerm, 3)}`}
                />
              </div>
            </div>

            <div className="rounded-md border border-cyan-200 bg-cyan-50/60 px-3 py-2">
              <div className="text-xs font-medium text-cyan-700">
                Updated Cell &amp; Hidden State
              </div>
              <div className="mt-0.5 text-[18px] leading-[1.35] font-semibold text-cyan-950">
                <InlineMath
                  latex={`c_t = ${state.cNew.toFixed(3)}, \\;\\; h_t = ${state.hNew.toFixed(3)}`}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
