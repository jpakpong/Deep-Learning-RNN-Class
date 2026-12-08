import { RotateCcw } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { InlineMath } from '../EquationRenderer';
import { SvgMath } from '../diagrams/FoundationsDiagrams';

type DatasetKey = 'grid-load' | 'sine-trend' | 'vibration';
type ModelKey = 'vanilla-rnn' | 'gru' | 'lstm';

interface ForecastingLabProps {
  forceDesktopLayout?: boolean;
}

export const ForecastingLab: React.FC<ForecastingLabProps> = ({
  forceDesktopLayout = false,
}) => {
  const [dataset, setDataset] = useState<DatasetKey>('grid-load');
  const [windowSize, setWindowSize] = useState(14);
  const [horizon, setHorizon] = useState(10);
  const [noiseLevel, setNoiseLevel] = useState(0.5);
  const [model, setModel] = useState<ModelKey>('lstm');

  const handleReset = () => {
    setDataset('grid-load');
    setWindowSize(14);
    setHorizon(10);
    setNoiseLevel(0.5);
    setModel('lstm');
  };

  const { chartData, historyValues, forecastValues, mae, rmse } = useMemo(() => {
    const total = windowSize + horizon;
    const points: Array<{
      t: number;
      history: number | null;
      reference: number | null;
      simulated: number | null;
    }> = [];
    const histVals: number[] = [];
    const fcVals: number[] = [];

    const trueVal = (t: number) => {
      if (dataset === 'grid-load') {
        return 52 + 16 * Math.sin((t * Math.PI) / 6) + 0.55 * t + 4 * Math.cos(t * 1.1);
      }
      if (dataset === 'sine-trend') {
        return 20 + 12 * Math.sin(t * 0.48) + 0.7 * t;
      }
      return 35 + 14 * Math.sin(t * 0.9) * Math.exp(-0.012 * t) + 5 * Math.cos(t * 0.35);
    };

    let absErr = 0;
    let sqErr = 0;

    for (let t = 1; t <= total; t++) {
      const ripple = noiseLevel * 2.1 * Math.sin(t * 2.3 + 0.4);
      const actual = trueVal(t) + ripple;

      if (t <= windowSize) {
        const val = Number(actual.toFixed(2));
        histVals.push(val);
        points.push({
          t,
          history: val,
          reference: null,
          simulated: t === windowSize ? val : null,
        });
      } else {
        const stepAhead = t - windowSize;
        const windowBonus = Math.max(0.75, 1.25 - (windowSize - 8) * 0.025);
        let drift = 0;
        if (model === 'vanilla-rnn') {
          drift = (0.48 * stepAhead * Math.sin(stepAhead * 0.45) - 0.35 * stepAhead) * windowBonus;
        } else if (model === 'gru') {
          drift = (0.16 * stepAhead * Math.cos(stepAhead * 0.5) + 0.35) * windowBonus;
        } else {
          drift = (0.11 * stepAhead * Math.sin(stepAhead * 0.4) + 0.2) * windowBonus;
        }
        const pred = actual + drift + noiseLevel * 1.4 * Math.cos(stepAhead * 1.7);
        const err = Math.abs(pred - actual);
        absErr += err;
        sqErr += err * err;

        const predVal = Number(pred.toFixed(2));
        fcVals.push(predVal);
        points.push({
          t,
          history: null,
          reference: Number(actual.toFixed(2)),
          simulated: predVal,
        });
      }
    }

    return {
      chartData: points,
      historyValues: histVals,
      forecastValues: fcVals,
      mae: absErr / horizon,
      rmse: Math.sqrt(sqErr / horizon),
    };
  }, [dataset, windowSize, horizon, noiseLevel, model]);

  const modelLabel =
    model === 'vanilla-rnn' ? 'Vanilla RNN' : model === 'gru' ? 'GRU' : 'LSTM';
  const modelMult = model === 'vanilla-rnn' ? '1\\times' : model === 'gru' ? '3\\times' : '4\\times';

  // Normalize sparklines cleanly inside Block 1 and Block 4 SVG boxes
  const allVals = [...historyValues, ...forecastValues];
  const minVal = Math.min(...allVals);
  const maxVal = Math.max(...allVals);
  const valSpan = Math.max(1, maxVal - minVal);

  const histSparkPath = historyValues
    .map((v, i) => {
      const x = 28 + (historyValues.length > 1 ? (i / (historyValues.length - 1)) * 158 : 79);
      const y = 96 - ((v - minVal) / valSpan) * 44;
      return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');

  const fcSparkPath = forecastValues
    .map((v, i) => {
      const x = 648 + (forecastValues.length > 1 ? (i / (forecastValues.length - 1)) * 164 : 82);
      const y = 96 - ((v - minVal) / valSpan) * 44;
      return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');

  const totalHorizonRatio = (windowSize / (windowSize + horizon)) * 100;

  return (
    <div className="flex h-full min-h-0 flex-col rounded-lg border border-slate-200 bg-white p-3.5">
      {/* Header: Clean Title + Dataset Selector + Recurrent Model Switcher + Reset */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2.5 border-b border-slate-100 pb-2 shrink-0">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-sm font-semibold text-slate-800">
            Architectural &amp; Signal Flow Diagram
          </span>

          <div className="hidden sm:flex items-center gap-1 rounded-md bg-slate-100 p-0.5">
            {([
              ['grid-load', 'Grid Load'],
              ['sine-trend', 'Sine + Trend'],
              ['vibration', 'Vibration'],
            ] as Array<[DatasetKey, string]>).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setDataset(k)}
                className={`rounded px-2.5 py-0.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  dataset === k
                    ? 'bg-white text-blue-800 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-md bg-slate-100 p-0.5">
            {([
              ['vanilla-rnn', 'RNN'],
              ['gru', 'GRU'],
              ['lstm', 'LSTM'],
            ] as Array<[ModelKey, string]>).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setModel(k)}
                className={`rounded px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  model === k
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {lbl}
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

      {/* Main Split: Sliders + Equations (Left) & Enlarged Reactive Block Diagram + Horizon Curve (Right) */}
      <div
        className={`grid flex-1 min-h-0 gap-4 items-stretch ${
          forceDesktopLayout ? 'grid-cols-12' : 'grid-cols-1 lg:grid-cols-12'
        }`}
      >
        {/* Left: Sliding Bars + Ratio Gauge + Forecasting Equations */}
        <div
          className={`flex flex-col justify-between rounded-lg border border-slate-200 bg-slate-50/60 p-3 ${
            forceDesktopLayout ? 'col-span-4' : 'lg:col-span-4'
          }`}
        >
          <div className="space-y-2.5">
            <label className="block text-[13px] text-slate-700">
              <span className="flex items-center justify-between font-medium">
                <span>
                  Lookback Window <InlineMath latex="W" />
                </span>
                <span className="font-mono font-semibold text-blue-700 tabular-nums">
                  {windowSize} steps
                </span>
              </span>
              <input
                type="range"
                min={8}
                max={24}
                step={2}
                value={windowSize}
                onChange={(e) => setWindowSize(Number(e.target.value))}
                className="mt-1 w-full accent-blue-600 cursor-pointer"
              />
            </label>

            <label className="block text-[13px] text-slate-700">
              <span className="flex items-center justify-between font-medium">
                <span>
                  Forecast Horizon <InlineMath latex="H" />
                </span>
                <span className="font-mono font-semibold text-orange-700 tabular-nums">
                  {horizon} steps
                </span>
              </span>
              <input
                type="range"
                min={4}
                max={16}
                step={2}
                value={horizon}
                onChange={(e) => setHorizon(Number(e.target.value))}
                className="mt-1 w-full accent-orange-600 cursor-pointer"
              />
            </label>

            <label className="block text-[13px] text-slate-700">
              <span className="flex items-center justify-between font-medium">
                <span>
                  Residual Noise <InlineMath latex="\sigma" />
                </span>
                <span className="font-mono font-semibold text-cyan-700 tabular-nums">
                  {noiseLevel.toFixed(1)}
                </span>
              </span>
              <input
                type="range"
                min={0}
                max={2}
                step={0.1}
                value={noiseLevel}
                onChange={(e) => setNoiseLevel(Number(e.target.value))}
                className="mt-1 w-full accent-cyan-600 cursor-pointer"
              />
            </label>

            {/* Live Window vs Horizon Span Gauge */}
            <div className="rounded-md border border-slate-200 bg-white px-2.5 py-2">
              <div className="mb-1.5 flex items-center justify-between text-[12px] font-medium">
                <span className="text-blue-800">Window: {windowSize}t</span>
                <span className="text-orange-800">Horizon: {horizon}t</span>
              </div>
              <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-orange-200">
                <div
                  className="bg-blue-600 transition-all duration-150"
                  style={{ width: `${totalHorizonRatio}%` }}
                />
                <div
                  className="bg-orange-500 transition-all duration-150"
                  style={{ width: `${100 - totalHorizonRatio}%` }}
                />
              </div>
            </div>
          </div>

          {/* Forecasting Equations Reference Box */}
          <div className="mt-2.5 rounded-md border border-slate-200 bg-white px-3 py-2 text-[12.5px] leading-[1.45] text-slate-700">
            <div className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Sliding-Window &amp; Horizon Objective
            </div>
            <div className="space-y-1.5">
              <div className="font-medium text-blue-900">
                <InlineMath latex="\hat{Y}_{t+1:t+H} = W_{hy} h_t + b_y" />
              </div>
              <div className="border-t border-slate-100 pt-1 text-orange-800">
                <InlineMath latex="\text{RMSE} = \sqrt{\frac{1}{NH}\sum_{n=1}^{N}\sum_{k=1}^{H}(y_{n,k}-\hat{y}_{n,k})^2}" />
              </div>
            </div>
          </div>
        </div>

        {/* Right: Reactive Block Diagram + Live Forecast Plot + 3 Summary Cards */}
        <div
          className={`flex flex-col justify-between space-y-2.5 min-h-0 ${
            forceDesktopLayout ? 'col-span-8' : 'lg:col-span-8'
          }`}
        >
          {/* Reactive Sliding-Window -> Encoder -> Head -> Horizon Block Diagram */}
          <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-2 shrink-0">
            <svg
              viewBox="0 0 840 156"
              className="w-full h-auto"
              role="img"
              aria-label="Reactive Sliding-Window Time-Series Forecasting Pipeline Block Diagram"
            >
              <defs>
                <marker id="fc-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#2563EB" />
                </marker>
                <marker id="fc-teal" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#0891B2" />
                </marker>
                <marker id="fc-orange" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#EA580C" />
                </marker>
              </defs>

              {/* Block 1: Historical Lookback Window (W steps) */}
              <rect x="14" y="12" width="186" height="114" rx="9" fill="#EFF6FF" stroke="#2563EB" strokeWidth="1.9" />
              <text x="107" y="31" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#1E40AF">
                Lookback Window (W={windowSize})
              </text>
              <rect x="24" y="40" width="166" height="62" rx="6" fill="#FFFFFF" stroke="#BFDBFE" />
              {histSparkPath && (
                <path d={histSparkPath} fill="none" stroke="#2563EB" strokeWidth="2.1" strokeLinejoin="round" />
              )}
              <SvgMath
                cx={107}
                cy={115}
                width={176}
                height={18}
                latex={`X_{\\text{in}} \\in \\mathbb{R}^{B \\times ${windowSize} \\times 1}`}
                color="#1E3A8A"
                fontSize={10.5}
              />

              {/* Arrow 1 -> 2 */}
              <line x1="200" y1="69" x2="235" y2="69" stroke="#2563EB" strokeWidth="2.2" markerEnd="url(#fc-blue)" />

              {/* Block 2: Recurrent Encoder Core (RNN / GRU / LSTM) */}
              <rect
                x="236"
                y="12"
                width="170"
                height="114"
                rx="9"
                fill={model === 'lstm' ? '#FFF7ED' : model === 'gru' ? '#ECFEFF' : '#F8FAFC'}
                stroke={model === 'lstm' ? '#EA580C' : model === 'gru' ? '#0891B2' : '#475569'}
                strokeWidth="2"
              />
              <text
                x="321"
                y="31"
                textAnchor="middle"
                fontSize="11.5"
                fontWeight="700"
                fill={model === 'lstm' ? '#9A3412' : model === 'gru' ? '#0E7490' : '#334155'}
              >
                {modelLabel} Encoder
              </text>
              <rect x="248" y="41" width="146" height="36" rx="6" fill="#FFFFFF" stroke="#CBD5E1" />
              <SvgMath
                cx={321}
                cy={59}
                width={140}
                height={24}
                latex={`h_t = f_{\\text{${modelLabel}}}(h_{t-1}, x_t)`}
                color="#0F172A"
                fontSize={10.5}
              />
              <SvgMath
                cx={321}
                cy={94}
                width={156}
                height={18}
                latex={`\\text{Capacity: } ${modelMult} \\text{ params}`}
                color="#475569"
                fontSize={10}
              />
              <SvgMath
                cx={321}
                cy={115}
                width={156}
                height={18}
                latex={`h_{${windowSize}} \\in \\mathbb{R}^{B \\times d_h}`}
                color="#0E7490"
                fontSize={10.5}
              />

              {/* Arrow 2 -> 3 */}
              <line x1="406" y1="69" x2="443" y2="69" stroke="#0891B2" strokeWidth="2.2" markerEnd="url(#fc-teal)" />

              {/* Block 3: Linear / Direct Multi-Horizon Head */}
              <rect x="444" y="20" width="152" height="98" rx="9" fill="#FFFFFF" stroke="#0891B2" strokeWidth="1.9" />
              <text x="520" y="39" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0E7490">
                Horizon Head
              </text>
              <SvgMath
                cx={520}
                cy={65}
                width={144}
                height={24}
                latex={`W_{hy} h_{${windowSize}} + b_y`}
                color="#0F172A"
                fontSize={11}
              />
              <SvgMath
                cx={520}
                cy={96}
                width={144}
                height={20}
                latex={`\\sigma=${noiseLevel.toFixed(1)} \\cdot \\text{MAE } ${mae.toFixed(2)}`}
                color="#EA580C"
                fontSize={10}
              />

              {/* Arrow 3 -> 4 */}
              <line x1="596" y1="69" x2="633" y2="69" stroke="#EA580C" strokeWidth="2.2" markerEnd="url(#fc-orange)" />

              {/* Block 4: Multi-Step Forecast Horizon (H steps) */}
              <rect x="634" y="12" width="192" height="114" rx="9" fill="#FFF7ED" stroke="#EA580C" strokeWidth="1.9" />
              <text x="730" y="31" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#9A3412">
                Forecast Horizon (H={horizon})
              </text>
              <rect x="644" y="40" width="172" height="62" rx="6" fill="#FFFFFF" stroke="#FED7AA" />
              {fcSparkPath && (
                <path d={fcSparkPath} fill="none" stroke="#EA580C" strokeWidth="2.2" strokeLinejoin="round" />
              )}
              <SvgMath
                cx={730}
                cy={115}
                width={182}
                height={18}
                latex={`\\hat{Y}_{\\text{out}} \\in \\mathbb{R}^{B \\times ${horizon} \\times 1}`}
                color="#9A3412"
                fontSize={10.5}
              />

              {/* Live Sequence Span Summary */}
              <SvgMath
                cx={420}
                cy={143}
                width={800}
                height={18}
                latex={`x_{1..${windowSize}} \\;(W=${windowSize}) \\longrightarrow h_{${windowSize}} \\xrightarrow{\\text{${modelLabel}}} \\hat{y}_{${windowSize + 1}..${windowSize + horizon}} \\;(H=${horizon})`}
                color="#334155"
                fontSize={11}
              />
            </svg>
          </div>

          {/* Live Horizon Rollout Curve */}
          <div className="flex-1 min-h-[155px] rounded-lg border border-slate-200 bg-white p-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 6, right: 14, left: -12, bottom: 2 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="t" tick={{ fontSize: 10.5, fill: '#475569' }} />
                <YAxis tick={{ fontSize: 10.5, fill: '#475569' }} domain={['auto', 'auto']} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <ReferenceLine x={windowSize} stroke="#64748B" strokeDasharray="4 4" />
                <Line
                  type="monotone"
                  dataKey="history"
                  name={`Observed Window (W=${windowSize})`}
                  stroke="#2563EB"
                  strokeWidth={2.2}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="reference"
                  name="Ground Truth"
                  stroke="#0891B2"
                  strokeWidth={1.9}
                  strokeDasharray="4 3"
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="simulated"
                  name={`${modelLabel} Rollout (H=${horizon})`}
                  stroke="#EA580C"
                  strokeWidth={2.3}
                  dot={{ r: 2.3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Bottom 3 Live Summary Cards */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 shrink-0 tabular-nums">
            <div className="rounded-md border border-blue-200 bg-blue-50/60 px-3 py-2">
              <div className="text-xs font-medium text-blue-700">Window → Horizon Shape</div>
              <div className="mt-0.5 text-[17px] leading-[1.35] font-semibold text-blue-950">
                <InlineMath latex={`(B,${windowSize},1) \\to (B,${horizon},1)`} />
              </div>
            </div>

            <div className="rounded-md border border-cyan-200 bg-cyan-50/60 px-3 py-2">
              <div className="text-xs font-medium text-cyan-700">Horizon MAE</div>
              <div className="mt-0.5 text-[17px] leading-[1.35] font-semibold text-cyan-950">
                {mae.toFixed(2)} units
              </div>
            </div>

            <div className="rounded-md border border-orange-200 bg-orange-50/60 px-3 py-2">
              <div className="text-xs font-medium text-orange-700">Horizon RMSE</div>
              <div className="mt-0.5 text-[17px] leading-[1.35] font-semibold text-orange-950">
                {rmse.toFixed(2)} units
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
