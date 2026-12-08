import { RotateCcw } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { InlineMath, RichMathText } from '../EquationRenderer';
import { SvgMath } from '../diagrams/FoundationsDiagrams';

type ArchKey = 'rnn' | 'gru' | 'lstm' | 'bilstm' | 'seq2seq';

interface ArchitectureExplorerLabProps {
  forceDesktopLayout?: boolean;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function formatParamsShort(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}k`;
  return String(n);
}

export const ArchitectureExplorerLab: React.FC<ArchitectureExplorerLabProps> = ({
  forceDesktopLayout = false,
}) => {
  const [arch, setArch] = useState<ArchKey>('lstm');
  const [batch, setBatch] = useState(32);
  const [seqLen, setSeqLen] = useState(50);
  const [inputDim, setInputDim] = useState(64);
  const [hiddenDim, setHiddenDim] = useState(128);
  const [layers, setLayers] = useState(2);

  const metrics = useMemo(() => {
    const computeParams = (gateMult: number, bidir: boolean, isSeq2Seq: boolean) => {
      const dirs = bidir ? 2 : 1;
      let total = 0;
      for (let l = 0; l < layers; l++) {
        const layerIn = l === 0 ? inputDim : hiddenDim * dirs;
        // PyTorch includes both b_ih and b_hh (2 * hiddenDim per gate)
        const perDir = gateMult * (hiddenDim * layerIn + hiddenDim * hiddenDim + 2 * hiddenDim);
        total += dirs * perDir;
      }
      if (isSeq2Seq) {
        total *= 2;
      }
      return total;
    };

    const specs: Record<
      ArchKey,
      {
        label: string;
        shortLabel: string;
        gates: string;
        gatesLatex: string;
        gateMult: number;
        dirs: number;
        hasCell: boolean;
        isSeq2Seq: boolean;
        params: number;
        outShape: string;
        outShapeLatex: string;
        stateShape: string;
        stateShapeLatex: string;
        complexity: string;
      }
    > = {
      rnn: {
        label: 'Vanilla RNN',
        shortLabel: 'RNN',
        gates: '0 gates ($\\tanh$)',
        gatesLatex: '1\\times\\tanh',
        gateMult: 1,
        dirs: 1,
        hasCell: false,
        isSeq2Seq: false,
        params: computeParams(1, false, false),
        outShape: `$(${batch}, ${seqLen}, ${hiddenDim})$`,
        outShapeLatex: `(${batch}, ${seqLen}, ${hiddenDim})`,
        stateShape: `$h_n: (${layers}, ${batch}, ${hiddenDim})$`,
        stateShapeLatex: `h_n: (${layers}, ${batch}, ${hiddenDim})`,
        complexity: '$O(T \\cdot d_h^2)$',
      },
      gru: {
        label: 'GRU',
        shortLabel: 'GRU',
        gates: '2 gates ($z_t, r_t$)',
        gatesLatex: '3\\times\\text{gates}',
        gateMult: 3,
        dirs: 1,
        hasCell: false,
        isSeq2Seq: false,
        params: computeParams(3, false, false),
        outShape: `$(${batch}, ${seqLen}, ${hiddenDim})$`,
        outShapeLatex: `(${batch}, ${seqLen}, ${hiddenDim})`,
        stateShape: `$h_n: (${layers}, ${batch}, ${hiddenDim})$`,
        stateShapeLatex: `h_n: (${layers}, ${batch}, ${hiddenDim})`,
        complexity: '$O(3T \\cdot d_h^2)$',
      },
      lstm: {
        label: 'LSTM',
        shortLabel: 'LSTM',
        gates: '3 gates + cell $c_t$',
        gatesLatex: '4\\times\\text{gates} + c_t',
        gateMult: 4,
        dirs: 1,
        hasCell: true,
        isSeq2Seq: false,
        params: computeParams(4, false, false),
        outShape: `$(${batch}, ${seqLen}, ${hiddenDim})$`,
        outShapeLatex: `(${batch}, ${seqLen}, ${hiddenDim})`,
        stateShape: `$h_n, c_n: (${layers}, ${batch}, ${hiddenDim})$`,
        stateShapeLatex: `h_n, c_n: (${layers}, ${batch}, ${hiddenDim})`,
        complexity: '$O(4T \\cdot d_h^2)$',
      },
      bilstm: {
        label: 'Bidirectional LSTM',
        shortLabel: 'Bi-LSTM',
        gates: '3 gates × 2 dirs',
        gatesLatex: '2\\text{ dir} \\times 4\\text{ gates}',
        gateMult: 4,
        dirs: 2,
        hasCell: true,
        isSeq2Seq: false,
        params: computeParams(4, true, false),
        outShape: `$(${batch}, ${seqLen}, ${hiddenDim * 2})$`,
        outShapeLatex: `(${batch}, ${seqLen}, ${hiddenDim * 2})`,
        stateShape: `$h_n, c_n: (${layers * 2}, ${batch}, ${hiddenDim})$`,
        stateShapeLatex: `h_n, c_n: (${layers * 2}, ${batch}, ${hiddenDim})`,
        complexity: '$O(8T \\cdot d_h^2)$',
      },
      seq2seq: {
        label: 'Seq2Seq LSTM',
        shortLabel: 'Seq2Seq',
        gates: 'Encoder + Decoder',
        gatesLatex: '\\text{Enc} + \\text{Dec (4\\times)}',
        gateMult: 4,
        dirs: 1,
        hasCell: true,
        isSeq2Seq: true,
        params: computeParams(4, false, true),
        outShape: `$(${batch}, T_{\\text{dec}}, ${hiddenDim})$`,
        outShapeLatex: `(${batch}, T_{\\text{dec}}, ${hiddenDim})`,
        stateShape: `$\\text{ctx}: (${layers}, ${batch}, ${hiddenDim})$`,
        stateShapeLatex: `\\text{ctx}: (${layers}, ${batch}, ${hiddenDim})`,
        complexity: '$O(4(T_{\\text{enc}} + T_{\\text{dec}}) \\cdot d_h^2)$',
      },
    };

    return specs;
  }, [batch, seqLen, inputDim, hiddenDim, layers]);

  const active = metrics[arch];
  const fp32Mb = (active.params * 4) / (1024 * 1024);

  // Live proportional visual indicators for the block diagram
  const inputFeatureRatio = clamp(inputDim / 512, 0.12, 1);
  const hiddenWidthRatio = clamp(hiddenDim / 512, 0.14, 1);
  const seqTicksCount = Math.max(3, Math.min(12, Math.round(seqLen / 16)));
  const batchShadows = batch >= 64 ? 3 : batch >= 16 ? 2 : batch > 1 ? 1 : 0;
  const paramRatio = clamp(Math.log10(Math.max(1000, active.params)) / Math.log10(35_000_000), 0.12, 1);
  const computeOpsRatio = clamp(
    (seqLen * layers * active.gateMult * active.dirs * (hiddenDim / 128)) / 1800,
    0.08,
    1
  );
  const inArrowWidth = 1.6 + inputFeatureRatio * 2.2;
  const coreArrowWidth = 1.6 + hiddenWidthRatio * 2.4;

  // Dynamic stacked layer geometry inside Stage 2 (y = 60..210 => 150px height)
  const layerGap = layers > 2 ? 6 : 10;
  const availLayerH = 148 - layerGap * (layers - 1);
  const layerBoxH = Math.floor(availLayerH / layers);

  const handleReset = () => {
    setArch('lstm');
    setBatch(32);
    setSeqLen(50);
    setInputDim(64);
    setHiddenDim(128);
    setLayers(2);
  };

  return (
    <div className="flex h-full min-h-0 flex-col rounded-lg border border-slate-200 bg-white p-3.5">
      {/* Header: Clean Title + Architecture Variant Switcher + Reset (matching Slide 19) */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2.5 border-b border-slate-100 pb-2 shrink-0">
        <span className="text-sm font-semibold text-slate-800">
          Architectural &amp; Signal Flow Diagram
        </span>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap rounded-md bg-slate-100 p-0.5">
            {(['rnn', 'gru', 'lstm', 'bilstm', 'seq2seq'] as ArchKey[]).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setArch(k)}
                className={`rounded px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  arch === k
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {metrics[k].label}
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

      {/* Main Split: Sliding Bars + Formula Card (Left) & Enlarged Live Block Diagram (Right) */}
      <div
        className={`grid flex-1 min-h-0 gap-4 items-stretch ${
          forceDesktopLayout ? 'grid-cols-12' : 'grid-cols-1 lg:grid-cols-12'
        }`}
      >
        {/* Left: Sliding Bars controlling tensor dimensions & layer depth */}
        <div
          className={`flex flex-col justify-between rounded-lg border border-slate-200 bg-slate-50/60 p-3 ${
            forceDesktopLayout ? 'col-span-4' : 'lg:col-span-4'
          }`}
        >
          <div className="space-y-2.5">
            {[
              {
                label: 'Batch Size $B$',
                val: batch,
                set: setBatch,
                min: 1,
                max: 128,
                step: 1,
                accent: 'accent-blue-600',
                valColor: 'text-blue-700',
              },
              {
                label: 'Sequence Length $T$',
                val: seqLen,
                set: setSeqLen,
                min: 5,
                max: 200,
                step: 5,
                accent: 'accent-blue-600',
                valColor: 'text-blue-700',
              },
              {
                label: 'Input Features $d_x$',
                val: inputDim,
                set: setInputDim,
                min: 8,
                max: 512,
                step: 8,
                accent: 'accent-cyan-600',
                valColor: 'text-cyan-700',
              },
              {
                label: 'Hidden Width $d_h$',
                val: hiddenDim,
                set: setHiddenDim,
                min: 16,
                max: 512,
                step: 16,
                accent: 'accent-orange-600',
                valColor: 'text-orange-800',
              },
              {
                label: 'Stacked Layers $L$',
                val: layers,
                set: setLayers,
                min: 1,
                max: 4,
                step: 1,
                accent: 'accent-orange-600',
                valColor: 'text-orange-800',
              },
            ].map((ctrl) => (
              <label key={ctrl.label} className="block text-[13.5px] text-slate-700">
                <span className="flex items-center justify-between font-medium">
                  <RichMathText text={ctrl.label} />
                  <span className={`font-mono font-semibold tabular-nums ${ctrl.valColor}`}>
                    {ctrl.val}
                  </span>
                </span>
                <input
                  type="range"
                  min={ctrl.min}
                  max={ctrl.max}
                  step={ctrl.step}
                  value={ctrl.val}
                  onChange={(e) => ctrl.set(Number(e.target.value))}
                  className={`mt-1 w-full cursor-pointer ${ctrl.accent}`}
                />
              </label>
            ))}
          </div>

          <div className="mt-2.5 rounded-md border border-slate-200 bg-white px-3 py-2 text-[12.5px] leading-[1.4] text-slate-700">
            <div className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Capacity &amp; Complexity Budget
            </div>
            <div className="font-medium text-blue-900">
              <InlineMath
                latex={`P_{\\text{layer}} = ${active.gateMult}\\cdot d_h(d_{\\text{in}} + d_h + 2)${
                  active.dirs === 2 ? '\\times 2' : active.isSeq2Seq ? '\\times 2' : ''
                }`}
              />
            </div>
            <div className="mt-1 flex items-center justify-between border-t border-slate-100 pt-1">
              <span className="font-medium text-slate-600">
                <RichMathText text={active.gates} />
              </span>
              <span className="font-semibold text-cyan-800">
                <RichMathText text={active.complexity} />
              </span>
            </div>
          </div>
        </div>

        {/* Right: Enlarged Reactive SVG Pipeline Diagram + 3 Live Summary Cards */}
        <div
          className={`flex flex-col justify-between space-y-2.5 min-h-0 ${
            forceDesktopLayout ? 'col-span-8' : 'lg:col-span-8'
          }`}
        >
          <div className="flex flex-1 min-h-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50/60 p-2">
            <svg
              viewBox="0 0 880 310"
              className="h-full w-full max-h-full max-w-full"
              role="img"
              aria-label="Interactive End-to-End Sequence Pipeline Diagram"
            >
              <defs>
                <marker id="pipe-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#2563EB" />
                </marker>
                <marker id="pipe-orange" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#EA580C" />
                </marker>
                <marker id="pipe-teal" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#0891B2" />
                </marker>
              </defs>

              {/* STAGE 1: Sequence Input Tensor (Batch shadows + T steps + d_x bar) */}
              {Array.from({ length: batchShadows }).map((_, sIdx) => {
                const offset = (batchShadows - sIdx) * 4;
                return (
                  <rect
                    key={sIdx}
                    x={16 + offset}
                    y={24 - offset}
                    width="174"
                    height="226"
                    rx="10"
                    fill="#DBEAFE"
                    stroke="#93C5FD"
                    strokeWidth="1"
                    opacity={0.45 + sIdx * 0.18}
                  />
                );
              })}
              <rect x="16" y="24" width="174" height="226" rx="10" fill="#EFF6FF" stroke="#2563EB" strokeWidth="1.9" />
              <text x="103" y="47" textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#0F172A">
                1. Sequence Input
              </text>

              {/* Time steps visualization grid scaling with T */}
              <rect x="30" y="62" width="146" height="62" rx="6" fill="#FFFFFF" stroke="#BFDBFE" />
              <text x="38" y="77" fontSize="10" fontWeight="600" fill="#1E40AF">
                Time Steps (T = {seqLen})
              </text>
              {Array.from({ length: seqTicksCount }).map((_, idx) => {
                const boxW = Math.min(11, 126 / seqTicksCount - 2.5);
                const bx = 38 + idx * ((130 - boxW) / Math.max(1, seqTicksCount - 1));
                return (
                  <rect
                    key={idx}
                    x={bx}
                    y="85"
                    width={boxW}
                    height="28"
                    rx="2"
                    fill="#3B82F6"
                    opacity={0.45 + 0.55 * (idx / Math.max(1, seqTicksCount - 1))}
                  />
                );
              })}

              {/* Feature width meter scaling with d_x */}
              <rect x="30" y="136" width="146" height="44" rx="6" fill="#FFFFFF" stroke="#BFDBFE" />
              <text x="38" y="151" fontSize="10" fontWeight="600" fill="#1E40AF">
                Features (dₓ = {inputDim})
              </text>
              <rect x="38" y="160" width="130" height="10" rx="4" fill="#DBEAFE" />
              <rect x="38" y="160" width={Math.max(12, 130 * inputFeatureRatio)} height="10" rx="4" fill="#2563EB" />

              <rect x="30" y="192" width="146" height="44" rx="6" fill="#DBEAFE" fillOpacity="0.65" stroke="#93C5FD" />
              <SvgMath cx={103} cy={207} width={140} height={20} latex={`(${batch},\\;${seqLen},\\;${inputDim})`} color="#1E3A8A" fontSize={12.5} />
              <text x="103" y="228" textAnchor="middle" fontSize="10" fill="#1E40AF">
                Batch B = {batch} · FP32
              </text>

              {/* Arrow 1 -> 2 */}
              <line
                x1="190"
                y1="137"
                x2="229"
                y2="137"
                stroke="#2563EB"
                strokeWidth={inArrowWidth}
                markerEnd="url(#pipe-blue)"
              />
              <SvgMath cx={208} cy={120} width={38} height={20} latex="W_{ih}" color="#1E40AF" fontSize={11} />

              {/* STAGE 2: Recurrent Core (Dynamic L Stacked Layers & Architecture) */}
              <rect x="230" y="24" width="268" height="226" rx="10" fill="#FFF7ED" stroke="#EA580C" strokeWidth="2" />
              <text x="364" y="47" textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#9A3412">
                2. Recurrent Core ({active.shortLabel})
              </text>

              {/* Stacked layer boxes from bottom (Layer 1) to top (Layer L) */}
              {Array.from({ length: layers }).map((_, lIdx) => {
                // lIdx 0 = bottom Layer 1, lIdx = layers - 1 = top Layer L
                const yBottom = 208 - lIdx * (layerBoxH + layerGap);
                const yTop = yBottom - layerBoxH;
                const innerMaxW = 240;
                const activeLayerBarW = Math.max(46, innerMaxW * hiddenWidthRatio);

                return (
                  <g key={lIdx}>
                    <rect
                      x="244"
                      y={yTop}
                      width={innerMaxW}
                      height={layerBoxH}
                      rx="7"
                      fill="#FFFFFF"
                      stroke="#EA580C"
                      strokeWidth="1.6"
                    />
                    {/* Proportional hidden width fill strip along bottom */}
                    <rect
                      x="248"
                      y={yBottom - 6}
                      width={activeLayerBarW - 8}
                      height="3.5"
                      rx="1.5"
                      fill="#FB923C"
                    />
                    <text
                      x="254"
                      y={yTop + layerBoxH / 2 + 3}
                      fontSize={layers >= 4 ? '10.5' : '11.5'}
                      fontWeight="700"
                      fill="#9A3412"
                    >
                      Layer {lIdx + 1}
                    </text>

                    <SvgMath
                      cx={384}
                      cy={yTop + layerBoxH / 2 - (layers >= 4 ? 1 : 0)}
                      width={168}
                      height={22}
                      latex={
                        active.isSeq2Seq
                          ? `\\text{Enc} \\to \\text{Dec}\\;(d_h=${hiddenDim})`
                          : active.dirs === 2
                          ? `\\rightleftarrows\\;d_h=${hiddenDim}\\;(\\times 2)`
                          : `${active.gatesLatex},\\;d_h=${hiddenDim}`
                      }
                      color="#334155"
                      fontSize={layers >= 4 ? 10 : 11}
                    />

                    {/* Vertical arrow to upper layer */}
                    {lIdx < layers - 1 && (
                      <line
                        x1="364"
                        y1={yTop}
                        x2="364"
                        y2={yTop - layerGap + 1}
                        stroke="#EA580C"
                        strokeWidth="1.7"
                        markerEnd="url(#pipe-orange)"
                      />
                    )}
                  </g>
                );
              })}

              <text x="364" y="232" textAnchor="middle" fontSize="11" fontWeight="600" fill="#9A3412">
                {layers} {layers === 1 ? 'layer' : 'layers'} · {active.dirs === 2 ? 'Bidirectional (2×)' : active.isSeq2Seq ? 'Enc + Dec' : 'Unidirectional'} · dₕ = {hiddenDim}
              </text>

              {/* Arrow 2 -> 3 */}
              <line
                x1="498"
                y1="137"
                x2="537"
                y2="137"
                stroke="#0891B2"
                strokeWidth={coreArrowWidth}
                markerEnd="url(#pipe-teal)"
              />
              <SvgMath cx={516} cy={120} width={44} height={20} latex={"h_{\\text{seq}}"} color="#0E7490" fontSize={11} />

              {/* STAGE 3: Aggregation & Readout Head */}
              <rect x="538" y="24" width="174" height="226" rx="10" fill="#ECFEFF" stroke="#0891B2" strokeWidth="1.9" />
              <text x="625" y="47" textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#0F172A">
                3. Output &amp; State
              </text>

              <rect x="550" y="64" width="150" height="72" rx="7" fill="#FFFFFF" stroke="#A5F3FC" />
              <text x="625" y="83" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#0E7490">
                Sequence Output Tensor
              </text>
              <SvgMath cx={625} cy={106} width={142} height={24} latex={active.outShapeLatex} color="#0F172A" fontSize={12} />
              <text x="625" y="127" textAnchor="middle" fontSize="9.5" fill="#64748B">
                {active.dirs === 2 ? 'Concatenated fwd ⊕ bwd' : 'Stepwise hidden outputs'}
              </text>

              <rect x="550" y="150" width="150" height="84" rx="7" fill="#FFFFFF" stroke="#A5F3FC" />
              <text x="625" y="169" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#0E7490">
                Final State Tensor{active.hasCell ? 's' : ''}
              </text>
              <SvgMath cx={625} cy={193} width={142} height={24} latex={active.stateShapeLatex} color="#0F172A" fontSize={11.5} />
              <text x="625" y="218" textAnchor="middle" fontSize="9.5" fill="#64748B">
                {active.hasCell ? 'Hidden hₙ & cell memory cₙ' : 'Terminal hidden vector hₙ'}
              </text>

              {/* Arrow 3 -> 4 */}
              <line x1="712" y1="137" x2="739" y2="137" stroke="#334155" strokeWidth="1.8" markerEnd="url(#pipe-teal)" />

              {/* STAGE 4: Memory & Compute Footprint */}
              <rect x="740" y="24" width="126" height="226" rx="10" fill="#F8FAFC" stroke="#334155" strokeWidth="1.6" />
              <text x="803" y="47" textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#0F172A">
                4. Footprint
              </text>

              <rect x="750" y="64" width="106" height="72" rx="7" fill="#FFFFFF" stroke="#CBD5E1" />
              <text x="803" y="83" textAnchor="middle" fontSize="10" fontWeight="600" fill="#475569">
                Parameters
              </text>
              <text x="803" y="104" textAnchor="middle" fontSize="14.5" fontWeight="700" fill="#EA580C" fontFamily="IBM Plex Mono">
                {formatParamsShort(active.params)}
              </text>
              <rect x="760" y="116" width="86" height="8" rx="4" fill="#FED7AA" />
              <rect x="760" y="116" width={Math.max(8, 86 * paramRatio)} height="8" rx="4" fill="#EA580C" />

              <rect x="750" y="150" width="106" height="84" rx="7" fill="#FFFFFF" stroke="#CBD5E1" />
              <text x="803" y="169" textAnchor="middle" fontSize="10" fontWeight="600" fill="#475569">
                FP32 &amp; Compute
              </text>
              <text x="803" y="189" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#0E7490" fontFamily="IBM Plex Mono">
                {fp32Mb.toFixed(2)} MB
              </text>
              <rect x="760" y="202" width="86" height="8" rx="4" fill="#CFFAFE" />
              <rect x="760" y="202" width={Math.max(8, 86 * computeOpsRatio)} height="8" rx="4" fill="#0891B2" />
              <text x="803" y="224" textAnchor="middle" fontSize="9.5" fill="#64748B">
                Relative step load
              </text>

              {/* Bottom Live Pipeline Dataflow Bar */}
              <rect x="16" y="262" width="850" height="40" rx="8" fill="#FFFFFF" stroke="#CBD5E1" />
              <SvgMath
                cx={441}
                cy={282}
                width={830}
                height={28}
                latex={`\\mathbf{X}:\\;(${batch}, ${seqLen}, ${inputDim}) \\;\\xrightarrow{\\;${layers}\\text{-layer }\\text{${active.shortLabel}}\\;(d_h=${hiddenDim})\\;}\\; \\mathbf{Y}:\\;${active.outShapeLatex} \\qquad\\text{Weights: } ${active.params.toLocaleString()}\\;(${fp32Mb.toFixed(2)}\\text{ MB})`}
                color="#0F172A"
                fontSize={12.5}
              />
            </svg>
          </div>

          {/* Bottom Exact Tensor Shapes & Parameter Count Badges */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 shrink-0 tabular-nums">
            <div className="rounded-md border border-blue-200 bg-blue-50/60 px-3 py-2">
              <div className="text-xs font-medium text-blue-700">Input → Output Tensor</div>
              <div className="mt-0.5 text-[18px] leading-[1.35] font-semibold text-blue-950">
                <InlineMath latex={`(${batch}, ${seqLen}, ${inputDim}) \\to`} />{' '}
                <RichMathText text={active.outShape} />
              </div>
            </div>
            <div className="rounded-md border border-cyan-200 bg-cyan-50/60 px-3 py-2">
              <div className="text-xs font-medium text-cyan-700">Final State Tensor(s)</div>
              <div className="mt-0.5 text-[18px] leading-[1.35] font-semibold text-cyan-950">
                <RichMathText text={active.stateShape} />
              </div>
            </div>
            <div className="rounded-md border border-orange-200 bg-orange-50/60 px-3 py-2">
              <div className="text-xs font-medium text-orange-700">Trainable Parameters</div>
              <div className="mt-0.5 font-mono text-[18px] leading-[1.35] font-semibold text-orange-950">
                {active.params.toLocaleString()} ({fp32Mb.toFixed(2)} MB)
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
