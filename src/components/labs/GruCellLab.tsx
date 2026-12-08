import { RotateCcw } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { InlineMath } from '../EquationRenderer';
import { SvgMath } from '../diagrams/FoundationsDiagrams';

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function fmtSigned(n: number, digits = 2): string {
  const fixed = n.toFixed(digits);
  return n >= 0 && Number(fixed) > 0 ? `+${fixed}` : fixed;
}

type GruPreset = 'balanced' | 'preserve' | 'overwrite';

interface GruCellLabProps {
  forceDesktopLayout?: boolean;
}

export const GruCellLab: React.FC<GruCellLabProps> = ({
  forceDesktopLayout = false,
}) => {
  const [xVal, setXVal] = useState(1.0);
  const [hPrev, setHPrev] = useState(0.7);
  const [zGate, setZGate] = useState(0.35);
  const [rGate, setRGate] = useState(0.6);
  const [wh, setWh] = useState(0.9);
  const [uh, setUh] = useState(0.8);

  const res = useMemo(() => {
    const gatedPrev = rGate * hPrev;
    const preCand = wh * xVal + uh * gatedPrev;
    const hCand = Math.tanh(preCand);
    const keepPart = (1 - zGate) * hPrev;
    const updatePart = zGate * hCand;
    const hNew = keepPart + updatePart;
    return { gatedPrev, preCand, hCand, keepPart, updatePart, hNew };
  }, [xVal, hPrev, zGate, rGate, wh, uh]);

  const applyPreset = (preset: GruPreset) => {
    if (preset === 'balanced') {
      setXVal(1.0);
      setHPrev(0.7);
      setZGate(0.35);
      setRGate(0.6);
      setWh(0.9);
      setUh(0.8);
    } else if (preset === 'preserve') {
      setZGate(0.08);
      setRGate(0.85);
    } else {
      setZGate(0.92);
      setRGate(0.15);
    }
  };

  const activePreset: GruPreset | null =
    Math.abs(zGate - 0.35) < 0.01 && Math.abs(rGate - 0.6) < 0.01
      ? 'balanced'
      : zGate <= 0.15
      ? 'preserve'
      : zGate >= 0.85
      ? 'overwrite'
      : null;

  // Proportional reactive stroke widths
  const hPrevW = 1.6 + clamp(Math.abs(hPrev), 0, 1) * 2.4;
  const keepW = 1.3 + (1 - zGate) * 2.5;
  const writeW = 1.3 + zGate * 2.5;
  const rGateW = 1.3 + rGate * 2.3;
  const candW = 1.4 + Math.abs(res.hCand) * 2.3;
  const hOutW = 1.6 + clamp(Math.abs(res.hNew), 0, 1.5) * 2.2;

  return (
    <div className="flex h-full min-h-0 flex-col rounded-lg border border-slate-200 bg-white p-3.5">
      {/* Header: Title + Legend + Presets + Reset */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2.5 border-b border-slate-100 pb-2 shrink-0">
        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
          <span className="text-sm font-semibold text-slate-800">
            Architectural &amp; Signal Flow Diagram
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-md bg-slate-100 p-0.5">
            {[
              { id: 'balanced' as const, label: 'Balanced Blend' },
              { id: 'preserve' as const, label: 'Keep Prior (z≈0)' },
              { id: 'overwrite' as const, label: 'Overwrite (z≈1)' },
            ].map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => applyPreset(p.id)}
                className={`rounded px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  activePreset === p.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => applyPreset('balanced')}
            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Main Split: Sliders + Equations (Left) & Enlarged Reactive Block Diagram (Right) */}
      <div
        className={`grid flex-1 min-h-0 gap-4 items-stretch ${
          forceDesktopLayout ? 'grid-cols-12' : 'grid-cols-1 lg:grid-cols-12'
        }`}
      >
        {/* Left: Sliding Bars + Convex Blend Gauge + Complete GRU Equations */}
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
                    Input <InlineMath latex="x_t" />
                  </span>
                  <span className="font-mono font-semibold text-blue-700 tabular-nums">
                    {xVal.toFixed(2)}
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

              <label className="block text-[13px] text-slate-700">
                <span className="flex items-center justify-between font-medium">
                  <span>
                    Prior <InlineMath latex="h_{t-1}" />
                  </span>
                  <span className="font-mono font-semibold text-cyan-700 tabular-nums">
                    {hPrev.toFixed(2)}
                  </span>
                </span>
                <input
                  type="range"
                  min={-1}
                  max={1}
                  step={0.05}
                  value={hPrev}
                  onChange={(e) => setHPrev(Number(e.target.value))}
                  className="mt-1 w-full accent-cyan-600 cursor-pointer"
                />
              </label>

              <label className="block text-[13px] text-slate-700">
                <span className="flex items-center justify-between font-medium">
                  <span>
                    Update <InlineMath latex="z_t" />
                  </span>
                  <span className="font-mono font-semibold text-orange-700 tabular-nums">
                    {zGate.toFixed(2)}
                  </span>
                </span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.02}
                  value={zGate}
                  onChange={(e) => setZGate(Number(e.target.value))}
                  className="mt-1 w-full accent-orange-600 cursor-pointer"
                />
              </label>

              <label className="block text-[13px] text-slate-700">
                <span className="flex items-center justify-between font-medium">
                  <span>
                    Reset <InlineMath latex="r_t" />
                  </span>
                  <span className="font-mono font-semibold text-cyan-700 tabular-nums">
                    {rGate.toFixed(2)}
                  </span>
                </span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.02}
                  value={rGate}
                  onChange={(e) => setRGate(Number(e.target.value))}
                  className="mt-1 w-full accent-cyan-600 cursor-pointer"
                />
              </label>

              <label className="block text-[13px] text-slate-700">
                <span className="flex items-center justify-between font-medium">
                  <span>
                    Weight <InlineMath latex="W_h" />
                  </span>
                  <span className="font-mono font-semibold text-slate-900 tabular-nums">
                    {wh.toFixed(2)}
                  </span>
                </span>
                <input
                  type="range"
                  min={-1.5}
                  max={1.5}
                  step={0.1}
                  value={wh}
                  onChange={(e) => setWh(Number(e.target.value))}
                  className="mt-1 w-full accent-blue-600 cursor-pointer"
                />
              </label>

              <label className="block text-[13px] text-slate-700">
                <span className="flex items-center justify-between font-medium">
                  <span>
                    Weight <InlineMath latex="U_h" />
                  </span>
                  <span className="font-mono font-semibold text-slate-900 tabular-nums">
                    {uh.toFixed(2)}
                  </span>
                </span>
                <input
                  type="range"
                  min={-1.5}
                  max={1.5}
                  step={0.1}
                  value={uh}
                  onChange={(e) => setUh(Number(e.target.value))}
                  className="mt-1 w-full accent-cyan-600 cursor-pointer"
                />
              </label>
            </div>

            {/* Convex Blend Share Gauge */}
            <div className="rounded-md border border-slate-200 bg-white px-2.5 py-2">
              <div className="mb-1.5 flex items-center justify-between text-[12px] font-medium">
                <span className="text-cyan-800">
                  Keep <InlineMath latex={`(1-z_t) = ${((1 - zGate) * 100).toFixed(0)}\\%`} />
                </span>
                <span className="text-orange-800">
                  Write <InlineMath latex={`z_t = ${(zGate * 100).toFixed(0)}\\%`} />
                </span>
              </div>
              <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
                <div className="bg-cyan-600 transition-all duration-150" style={{ width: `${(1 - zGate) * 100}%` }} />
                <div className="bg-orange-500 transition-all duration-150" style={{ width: `${zGate * 100}%` }} />
              </div>
            </div>
          </div>

          {/* Complete GRU Equations Reference Card */}
          <div className="mt-2.5 rounded-md border border-slate-200 bg-white px-3 py-2 text-[12.5px] leading-[1.45] text-slate-700">
            <div className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              PyTorch / Cho et al. GRU Equations
            </div>
            <div className="space-y-1">
              <div>
                <InlineMath latex="z_t = \sigma(W_z x_t + U_z h_{t-1} + b_z)" />
              </div>
              <div>
                <InlineMath latex="r_t = \sigma(W_r x_t + U_r h_{t-1} + b_r)" />
              </div>
              <div>
                <InlineMath latex="\tilde{h}_t = \tanh\!\big(W_h x_t + U_h (r_t \odot h_{t-1}) + b_h\big)" />
              </div>
              <div className="border-t border-slate-100 pt-1 text-slate-900 font-medium">
                <InlineMath latex="h_t = (1 - z_t) \odot h_{t-1} + z_t \odot \tilde{h}_t" className="text-orange-800" />
              </div>
            </div>
          </div>
        </div>

        {/* Right: Enlarged Reactive GRU Flow Diagram + 3 Live Summary Cards */}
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
              aria-label="Interactive GRU Cell Convex Interpolation and Gate Signal Flow Diagram"
            >
              <defs>
                <marker id="gru-navy" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#334155" />
                </marker>
                <marker id="gru-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#2563EB" />
                </marker>
                <marker id="gru-teal" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#0891B2" />
                </marker>
                <marker id="gru-orange" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#EA580C" />
                </marker>
              </defs>

              {/* Outer Cell Container */}
              <rect x="108" y="16" width="612" height="236" rx="14" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.8" />
              <text x="126" y="36" fontSize="11.5" fontWeight="700" fill="#475569">
                Gated Recurrent Unit (GRU — Step t)
              </text>
              <SvgMath
                cx={702}
                cy={32}
                width={250}
                height={22}
                latex="\text{Convex Blend: }(1 - z_t)h_{t-1} + z_t\tilde{h}_t"
                color="#9A3412"
                fontSize={11}
                align="right"
              />

              {/* Top State Highway (h_{t-1} -> Retain x -> Final Add + -> h_t) */}
              <line x1="22" y1="68" x2="188" y2="68" stroke="#0891B2" strokeWidth={hPrevW} markerEnd="url(#gru-teal)" />
              <line x1="221" y1="68" x2="638" y2="68" stroke="#0891B2" strokeWidth={keepW} markerEnd="url(#gru-teal)" />
              <line x1="671" y1="68" x2="808" y2="68" stroke="#0891B2" strokeWidth={hOutW} markerEnd="url(#gru-teal)" />

              <SvgMath cx={64} cy={49} width={92} height={22} latex={`h_{t-1}=${hPrev.toFixed(2)}`} color="#0E7490" fontSize={12.5} />
              <SvgMath cx={764} cy={49} width={92} height={22} latex={`h_t=${res.hNew.toFixed(2)}`} color="#0E7490" fontSize={12.5} />

              {/* Keep Term Pill on Highway */}
              <rect x="358" y="42" width="156" height="20" rx="5" fill="#ECFEFF" stroke="#A5F3FC" />
              <SvgMath cx={436} cy={52} width={150} height={18} latex={`(1-z_t)h_{t-1}=${fmtSigned(res.keepPart)}`} color="#0E7490" fontSize={10.5} />

              {/* Retain Multiply (x) & Final Add (+) */}
              <circle cx="206" cy="68" r="15" fill="#FFF7ED" stroke="#EA580C" strokeWidth="2.2" />
              <SvgMath cx={206} cy={68} width={26} height={26} latex="\times" color="#9A3412" fontSize={15} />

              <circle cx="656" cy="68" r="15" fill="#FFF7ED" stroke="#EA580C" strokeWidth="2.2" />
              <SvgMath cx={656} cy={68} width={26} height={26} latex="+" color="#9A3412" fontSize={15} />

              {/* (1 - z_t) Inversion Node & z_t Branches */}
              <rect x="160" y="98" width="92" height="22" rx="5" fill="#FFF7ED" stroke="#EA580C" strokeWidth="1.5" />
              <SvgMath cx={206} cy={109} width={88} height={18} latex={`1-z_t=${(1 - zGate).toFixed(2)}`} color="#9A3412" fontSize={10.5} />
              <line x1="206" y1="98" x2="206" y2="85" stroke="#EA580C" strokeWidth={keepW} markerEnd="url(#gru-orange)" />
              <line x1="206" y1="148" x2="206" y2="122" stroke="#EA580C" strokeWidth={writeW} markerEnd="url(#gru-orange)" />

              {/* Unobstructed Horizontal Branch of z_t across y=132 -> Write Multiply (x) */}
              <circle cx="206" cy="132" r="3.8" fill="#EA580C" />
              <line x1="206" y1="132" x2="639" y2="132" stroke="#EA580C" strokeWidth={writeW} markerEnd="url(#gru-orange)" />
              <rect x="372" y="121" width="96" height="20" rx="5" fill="#FFF7ED" stroke="#FDBA74" />
              <SvgMath cx={420} cy={131} width={92} height={18} latex={`z_t=${zGate.toFixed(2)}`} color="#9A3412" fontSize={10.5} />

              {/* Write Multiply (x) & Write Arrow up to Final Add (+) */}
              <circle cx="656" cy="132" r="14" fill="#FFF7ED" stroke="#EA580C" strokeWidth="2" />
              <SvgMath cx={656} cy={132} width={24} height={24} latex="\times" color="#9A3412" fontSize={14} />
              <line x1="656" y1="118" x2="656" y2="85" stroke="#EA580C" strokeWidth={writeW} markerEnd="url(#gru-orange)" />

              <rect x="524" y="88" width="122" height="20" rx="5" fill="#FFF7ED" stroke="#FDBA74" />
              <SvgMath cx={585} cy={98} width={118} height={18} latex={`z_t\\tilde{h}_t=${fmtSigned(res.updatePart)}`} color="#9A3412" fontSize={10.5} />

              {/* Gate 1: Update Gate z_t (sigma) */}
              <rect x="158" y="148" width="96" height="54" rx="7" fill="#F8FAFC" stroke="#EA580C" strokeWidth="1.8" />
              <SvgMath cx={206} cy={161} width={92} height={20} latex="z_t\;(\sigma)" color="#0F172A" fontSize={12.5} />
              <text x="206" y="180" textAnchor="middle" fontSize="10" fontWeight="600" fill="#475569">
                Update · {zGate.toFixed(2)}
              </text>
              <rect x="166" y="189" width="80" height="5.5" rx="2.5" fill="#FFEDD5" />
              <rect x="166" y="189" width={Math.max(4, 80 * zGate)} height="5.5" rx="2.5" fill="#FB923C" />

              {/* Gate 2: Reset Gate r_t (sigma) */}
              <rect x="272" y="148" width="94" height="54" rx="7" fill="#F8FAFC" stroke="#0891B2" strokeWidth="1.8" />
              <SvgMath cx={319} cy={161} width={90} height={20} latex="r_t\;(\sigma)" color="#0F172A" fontSize={12.5} />
              <text x="319" y="180" textAnchor="middle" fontSize="10" fontWeight="600" fill="#475569">
                Reset · {rGate.toFixed(2)}
              </text>
              <rect x="280" y="189" width="78" height="5.5" rx="2.5" fill="#CFFAFE" />
              <rect x="280" y="189" width={Math.max(4, 78 * rGate)} height="5.5" rx="2.5" fill="#06B6D4" />

              {/* Reset Multiply (x): r_t * h_{t-1} */}
              <circle cx="406" cy="175" r="14" fill="#ECFEFF" stroke="#0891B2" strokeWidth="1.9" />
              <SvgMath cx={406} cy={175} width={24} height={24} latex="\times" color="#0E7490" fontSize={14} />
              <line x1="366" y1="175" x2="389" y2="175" stroke="#0891B2" strokeWidth={rGateW} markerEnd="url(#gru-teal)" />
              <line x1="420" y1="175" x2="466" y2="175" stroke="#0891B2" strokeWidth={1.6 + Math.abs(res.gatedPrev) * 2} markerEnd="url(#gru-teal)" />
              <SvgMath cx={444} cy={161} width={44} height={16} latex={fmtSigned(res.gatedPrev)} color="#0E7490" fontSize={10} />

              {/* Gate 3: Candidate Hidden State h_tilde (tanh) */}
              <rect x="469" y="148" width="120" height="54" rx="7" fill="#F8FAFC" stroke="#2563EB" strokeWidth="1.8" />
              <SvgMath cx={529} cy={161} width={114} height={20} latex="\tilde{h}_t\;(\tanh)" color="#0F172A" fontSize={12.5} />
              <text x="529" y="180" textAnchor="middle" fontSize="10" fontWeight="600" fill="#475569">
                Candidate · {fmtSigned(res.hCand)}
              </text>
              <rect x="479" y="189" width="100" height="5.5" rx="2.5" fill="#DBEAFE" />
              <rect x="479" y="189" width={Math.max(4, 100 * Math.abs(res.hCand))} height="5.5" rx="2.5" fill="#3B82F6" />

              {/* L-elbow from Candidate -> bottom of Write Multiply (x) */}
              <path
                d="M 589 175 L 656 175 L 656 148"
                fill="none"
                stroke="#2563EB"
                strokeWidth={candW}
                strokeLinejoin="round"
                markerEnd="url(#gru-blue)"
              />

              {/* Dual Input Entry & Concatenation Bus (y=222) */}
              <circle cx="124" cy="68" r="4.5" fill="#0891B2" />
              <path d="M 124 68 L 124 222 L 144 222" fill="none" stroke="#0891B2" strokeWidth="2.2" />

              <rect x="104" y="258" width="90" height="22" rx="6" fill="#EFF6FF" stroke="#2563EB" strokeWidth="1.6" />
              <SvgMath cx={149} cy={269} width={86} height={18} latex={`x_t=${xVal.toFixed(2)}`} color="#1E40AF" fontSize={11.5} />
              <line x1="149" y1="258" x2="149" y2="230" stroke="#2563EB" strokeWidth="2.2" markerEnd="url(#gru-blue)" />

              <line x1="149" y1="222" x2="529" y2="222" stroke="#334155" strokeWidth="2.2" />
              <circle cx="149" cy="222" r="5" fill="#0F172A" />

              <rect x="218" y="226" width="88" height="19" rx="5" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.2" />
              <SvgMath cx={262} cy={235.5} width={84} height={17} latex="[h_{t-1},\; x_t]" color="#334155" fontSize={10.5} />

              {/* Vertical Taps into z_t, r_t, Reset (h_{t-1}), and Candidate */}
              {[206, 319, 529].map((gx) => (
                <line key={gx} x1={gx} y1="222" x2={gx} y2="204" stroke="#334155" strokeWidth="1.8" markerEnd="url(#gru-navy)" />
              ))}
              <line x1="406" y1="222" x2="406" y2="191" stroke="#0891B2" strokeWidth="1.8" markerEnd="url(#gru-teal)" />
              <SvgMath cx={432} cy={210} width={44} height={16} latex="h_{t-1}" color="#0E7490" fontSize={10} />

              {/* Bottom Live Convex Interpolation Equation Bar */}
              <rect x="18" y="290" width="804" height="36" rx="8" fill="#FFFFFF" stroke="#CBD5E1" />
              <SvgMath
                cx={420}
                cy={308}
                width={790}
                height={26}
                latex={`h_t = (1 - ${zGate.toFixed(2)})(${hPrev.toFixed(2)}) + (${zGate.toFixed(2)})(${res.hCand.toFixed(3)}) = ${res.keepPart.toFixed(3)} + (${res.updatePart.toFixed(3)}) = ${res.hNew.toFixed(3)}`}
                color="#0F172A"
                fontSize={12.5}
              />
            </svg>
          </div>

          {/* Bottom 3 Live Summary Cards (Matching Slide 19 Structure) */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 shrink-0 tabular-nums">
            <div className="rounded-md border border-cyan-200 bg-cyan-50/60 px-3 py-2">
              <div className="text-xs font-medium text-cyan-700">
                Reset Filter (<InlineMath latex="r_t \odot h_{t-1}" />)
              </div>
              <div className="mt-0.5 text-[18px] leading-[1.35] font-semibold text-cyan-950">
                <InlineMath latex={`${rGate.toFixed(2)} \\times ${hPrev.toFixed(2)} = ${res.gatedPrev.toFixed(3)}`} />
              </div>
            </div>

            <div className="rounded-md border border-blue-200 bg-blue-50/60 px-3 py-2">
              <div className="text-xs font-medium text-blue-700">
                Candidate Proposal (<InlineMath latex="\tilde{h}_t" />)
              </div>
              <div className="mt-0.5 text-[18px] leading-[1.35] font-semibold text-blue-950">
                <InlineMath latex={`\\tanh(${res.preCand.toFixed(2)}) = ${res.hCand.toFixed(3)}`} />
              </div>
            </div>

            <div className="rounded-md border border-orange-200 bg-orange-50/60 px-3 py-2">
              <div className="text-xs font-medium text-orange-700">
                Interpolated Output (<InlineMath latex="h_t" />)
              </div>
              <div className="mt-0.5 text-[18px] leading-[1.35] font-semibold text-orange-950">
                <InlineMath latex={`${res.keepPart.toFixed(3)} + (${res.updatePart.toFixed(3)}) = ${res.hNew.toFixed(3)}`} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
