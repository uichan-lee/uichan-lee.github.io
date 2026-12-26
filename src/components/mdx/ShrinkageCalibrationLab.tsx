import { useMemo, useState } from 'react';
import '@/components/lab/lab.css';

type RegimeKey = 'shock' | 'calm' | 'chop';

interface RegimeConfig {
  id: RegimeKey;
  label: string;
  description: string;
  defaultLambda: number;
  defaultTau: number;
  // 24 trading sessions: latent drift (trueMu), raw factor noise (eps), raw LLM sentiment spike (sent)
  trueMu: number[];
  eps: number[];
  sent: number[];
}

const REGIMES: RegimeConfig[] = [
  {
    id: 'shock',
    label: 'Headline Shock',
    description:
      'Single-session geopolitical or earnings headline injects a +1.15 sentiment outlier while latent macro drift barely moves.',
    defaultLambda: 0.65,
    defaultTau: 0.35,
    trueMu: [
      0.12, 0.16, 0.21, 0.24, 0.28, 0.31, 0.33, 0.35, 0.34, 0.32, 0.3, 0.29,
      0.27, 0.26, 0.24, 0.21, 0.18, 0.16, 0.15, 0.17, 0.2, 0.22, 0.25, 0.27,
    ],
    eps: [
      0.18, -0.14, 0.11, -0.19, 0.15, -0.09, 0.22, -0.16, 0.14, -0.21, 0.17,
      -0.12, 0.08, -0.18, 0.21, -0.13, 0.16, -0.11, 0.09, -0.15, 0.12, -0.08,
      0.14, -0.1,
    ],
    sent: [
      0.04, 0.02, -0.05, 0.06, 0.03, 0.08, 0.12, 1.15, 0.92, -0.78, -0.34, 0.05,
      0.02, -0.04, 0.06, 0.01, -0.03, 0.05, 0.02, -0.02, 0.04, 0.03, 0.01, 0.02,
    ],
  },
  {
    id: 'calm',
    label: 'Calm Drift',
    description:
      'Low-noise trending regime where excessive shrinkage (high λ) introduces noticeable bias lag against persistent drift.',
    defaultLambda: 0.25,
    defaultTau: 0.45,
    trueMu: [
      -0.15, -0.1, -0.04, 0.02, 0.09, 0.16, 0.23, 0.3, 0.36, 0.43, 0.49, 0.54,
      0.58, 0.62, 0.65, 0.68, 0.7, 0.72, 0.73, 0.74, 0.75, 0.74, 0.73, 0.71,
    ],
    eps: [
      0.07, -0.06, 0.08, -0.05, 0.06, -0.08, 0.05, -0.04, 0.07, -0.06, 0.04,
      -0.05, 0.06, -0.07, 0.05, -0.04, 0.06, -0.05, 0.04, -0.06, 0.05, -0.04,
      0.03, -0.05,
    ],
    sent: [
      -0.04, -0.02, 0.01, 0.04, 0.06, 0.09, 0.11, 0.12, 0.14, 0.15, 0.13, 0.12,
      0.1, 0.11, 0.09, 0.08, 0.07, 0.06, 0.05, 0.06, 0.04, 0.03, 0.02, 0.03,
    ],
  },
  {
    id: 'chop',
    label: 'High-Vol Chop',
    description:
      'Whipsaw cross-asset dispersion where raw unshrunk signals oscillate violently around a flat latent drift.',
    defaultLambda: 1.35,
    defaultTau: 0.25,
    trueMu: [
      0.05, 0.07, 0.04, 0.01, -0.03, -0.05, -0.04, -0.01, 0.03, 0.05, 0.04, 0.0,
      -0.04, -0.06, -0.05, -0.02, 0.01, 0.04, 0.03, 0.0, -0.03, -0.04, -0.02,
      0.01,
    ],
    eps: [
      0.42, -0.51, 0.48, -0.39, 0.55, -0.47, 0.44, -0.58, 0.52, -0.41, 0.49,
      -0.53, 0.38, -0.46, 0.51, -0.44, 0.47, -0.5, 0.43, -0.48, 0.54, -0.42,
      0.39, -0.45,
    ],
    sent: [
      0.32, -0.48, 0.41, -0.55, 0.62, -0.39, 0.28, -0.64, 0.58, -0.42, 0.35,
      -0.51, 0.47, -0.38, 0.53, -0.46, 0.39, -0.57, 0.44, -0.36, 0.49, -0.41,
      0.33, -0.44,
    ],
  },
];

function clip(val: number, tau: number): number {
  return Math.max(-tau, Math.min(tau, val));
}

function buildPolyline(
  values: number[],
  width: number,
  height: number,
  padX: number,
  padY: number,
  yMin: number,
  yMax: number,
): string {
  const plotW = width - padX * 2;
  const plotH = height - padY * 2;
  return values
    .map((v, i) => {
      const x = padX + (i / (values.length - 1)) * plotW;
      const clamped = Math.max(yMin, Math.min(yMax, v));
      const y = padY + ((yMax - clamped) / (yMax - yMin)) * plotH;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
}

export default function ShrinkageCalibrationLab() {
  const [regimeId, setRegimeId] = useState<RegimeKey>('shock');
  const [lambda, setLambda] = useState<number>(0.65);
  const [tau, setTau] = useState<number>(0.35);

  const regime = useMemo(
    () => REGIMES.find((r) => r.id === regimeId) ?? REGIMES[0],
    [regimeId],
  );

  const handleSelectRegime = (next: RegimeConfig) => {
    setRegimeId(next.id);
    setLambda(next.defaultLambda);
    setTau(next.defaultTau);
  };

  const sim = useMemo(() => {
    const n = regime.trueMu.length;
    const shrink = 1 / (1 + lambda);

    const rawSignal: number[] = [];
    const calibrated: number[] = [];
    const expectedMean: number[] = [];

    for (let i = 0; i < n; i++) {
      const mu = regime.trueMu[i];
      const noise = regime.eps[i];
      const sent = regime.sent[i];
      const boundedSent = clip(sent, tau);

      const raw = mu + noise + sent;
      // Ridge shrinkage scales the composite toward 0 while bounded sentiment caps tail impact
      const cal = shrink * (mu + noise + boundedSent);
      // Deterministic expectation (zero-mean noise dropped) to decompose Bias^2 vs Variance
      const expEst = shrink * (mu + boundedSent * 0.25);

      rawSignal.push(raw);
      calibrated.push(cal);
      expectedMean.push(expEst);
    }

    let rawMse = 0;
    let calMse = 0;
    let biasSq = 0;
    let variance = 0;
    let maxAbsErr = 0;
    let maxErrIdx = 0;

    for (let i = 0; i < n; i++) {
      const rErr = rawSignal[i] - regime.trueMu[i];
      const cErr = calibrated[i] - regime.trueMu[i];
      const bErr = expectedMean[i] - regime.trueMu[i];
      const vErr = calibrated[i] - expectedMean[i];

      rawMse += rErr * rErr;
      calMse += cErr * cErr;
      biasSq += bErr * bErr;
      variance += vErr * vErr;

      if (Math.abs(rErr) > maxAbsErr) {
        maxAbsErr = Math.abs(rErr);
        maxErrIdx = i;
      }
    }

    rawMse /= n;
    calMse /= n;
    biasSq /= n;
    variance /= n;

    const peakCalErr = Math.abs(calibrated[maxErrIdx] - regime.trueMu[maxErrIdx]);
    const mseReductionPct = rawMse > 0 ? ((rawMse - calMse) / rawMse) * 100 : 0;

    return {
      rawSignal,
      calibrated,
      rawMse,
      calMse,
      biasSq,
      variance,
      peakRawErr: maxAbsErr,
      peakCalErr,
      maxErrIdx,
      mseReductionPct,
      shrink,
    };
  }, [regime, lambda, tau]);

  const W = 560;
  const H = 220;
  const padX = 36;
  const padY = 20;
  const yMin = -1.25;
  const yMax = 1.65;
  const plotW = W - padX * 2;
  const plotH = H - padY * 2;

  const yToPx = (val: number) =>
    padY + ((yMax - Math.max(yMin, Math.min(yMax, val))) / (yMax - yMin)) * plotH;
  const idxToX = (idx: number) => padX + (idx / (regime.trueMu.length - 1)) * plotW;

  const rawPoints = buildPolyline(sim.rawSignal, W, H, padX, padY, yMin, yMax);
  const truePoints = buildPolyline(regime.trueMu, W, H, padX, padY, yMin, yMax);
  const calPoints = buildPolyline(sim.calibrated, W, H, padX, padY, yMin, yMax);

  const yTicks = [-1.0, -0.5, 0.0, 0.5, 1.0, 1.5];
  const peakX = idxToX(sim.maxErrIdx);
  const peakCalY = yToPx(sim.calibrated[sim.maxErrIdx]);
  const peakRawY = yToPx(sim.rawSignal[sim.maxErrIdx]);

  return (
    <div className="lab-frame" data-lab="shrinkage-calibration">
      <div className="lab-header">
        <div className="lab-header__left">
          <span className="lab-header__eyebrow">INTERACTIVE FIGURE // BIAS–VARIANCE &amp; CLIPPING</span>
          <span className="lab-header__title">
            Ridge Shrinkage (λ) &amp; Bounded Sentiment (τ) Calibration
          </span>
        </div>

        <div className="lab-presets" role="group" aria-label="Market regime presets">
          {REGIMES.map((item) => (
            <button
              key={item.id}
              type="button"
              className="lab-pill"
              aria-pressed={regime.id === item.id}
              onClick={() => handleSelectRegime(item)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="lab-body lab-body--split">
        {/* Left: Signal Trajectory SVG */}
        <div className="lab-pane lab-pane--paper">
          <div className="lab-svg-wrap">
            <svg
              className="lab-svg"
              viewBox={`0 0 ${W} ${H}`}
              role="img"
              aria-label={`Comparison of raw unclipped signal, latent true drift, and calibrated shrunk signal under ${regime.label}`}
            >
              {/* Horizontal gridlines */}
              {yTicks.map((tick) => {
                const y = yToPx(tick);
                const isZero = tick === 0;
                return (
                  <g key={tick}>
                    <line
                      x1={padX}
                      y1={y}
                      x2={W - padX}
                      y2={y}
                      stroke={isZero ? 'var(--color-rule-strong)' : 'var(--chart-grid)'}
                      strokeWidth={isZero ? 1.1 : 1}
                      strokeDasharray={isZero ? undefined : '2 3'}
                    />
                    <text
                      x={padX - 6}
                      y={y + 3}
                      textAnchor="end"
                      fill="var(--color-ink-tertiary)"
                      fontSize="9"
                      fontFamily="var(--font-mono)"
                    >
                      {tick > 0 ? `+${tick.toFixed(1)}` : tick.toFixed(1)}
                    </text>
                  </g>
                );
              })}

              {/* Highlighted shock/peak error session */}
              <line
                x1={peakX}
                y1={padY}
                x2={peakX}
                y2={H - padY}
                stroke="var(--color-accent-border)"
                strokeWidth="1"
                strokeDasharray="3 3"
              />

              {/* Raw unclipped signal */}
              <polyline
                fill="none"
                stroke="var(--chart-neutral)"
                strokeWidth="1.4"
                strokeDasharray="4 3"
                points={rawPoints}
              />

              {/* Latent true drift */}
              <polyline
                fill="none"
                stroke="var(--chart-2)"
                strokeWidth="1.9"
                points={truePoints}
              />

              {/* Calibrated shrunk + clipped signal */}
              <polyline
                fill="none"
                stroke="var(--chart-1)"
                strokeWidth="2.35"
                points={calPoints}
              />

              {/* Peak session markers */}
              <circle cx={peakX} cy={peakRawY} r="3.2" fill="var(--chart-neutral)" />
              <circle
                cx={peakX}
                cy={peakCalY}
                r="4"
                fill="var(--chart-1)"
                stroke="var(--color-bg)"
                strokeWidth="1.5"
              />

              {/* X-axis session labels */}
              {[0, 6, 12, 18, 23].map((idx) => (
                <text
                  key={idx}
                  x={idxToX(idx)}
                  y={H - 4}
                  textAnchor="middle"
                  fill="var(--color-ink-tertiary)"
                  fontSize="9"
                  fontFamily="var(--font-mono)"
                >
                  t+{idx + 1}
                </text>
              ))}
            </svg>
          </div>

          <div className="lab-legend">
            <span className="lab-legend__item">
              <span className="lab-swatch lab-swatch--c1" />
              Calibrated (λ={lambda.toFixed(2)}, τ=±{tau.toFixed(2)})
            </span>
            <span className="lab-legend__item">
              <span className="lab-swatch lab-swatch--c2" />
              Latent True Drift μₜ
            </span>
            <span className="lab-legend__item">
              <span className="lab-swatch lab-swatch--neutral" />
              Raw Unclipped Signal
            </span>
          </div>
        </div>

        {/* Right: Controls & Error Decomposition */}
        <div className="lab-pane">
          <div className="lab-controls">
            <label className="lab-control-group">
              <span className="lab-control-head">
                <span className="lab-control-label">Ridge Shrinkage (λ)</span>
                <span className="lab-control-val">
                  λ = {lambda.toFixed(2)} · factor {sim.shrink.toFixed(2)}×
                </span>
              </span>
              <input
                type="range"
                className="lab-slider"
                min="0"
                max="2.5"
                step="0.05"
                value={lambda}
                onChange={(e) => setLambda(parseFloat(e.target.value))}
                aria-label="Ridge shrinkage lambda"
              />
            </label>

            <label className="lab-control-group">
              <span className="lab-control-head">
                <span className="lab-control-label">Sentiment Clip Bound (τ)</span>
                <span className="lab-control-val">[-{tau.toFixed(2)}, +{tau.toFixed(2)}]</span>
              </span>
              <input
                type="range"
                className="lab-slider"
                min="0.1"
                max="1.2"
                step="0.05"
                value={tau}
                onChange={(e) => setTau(parseFloat(e.target.value))}
                aria-label="Sentiment clip bound tau"
              />
            </label>
          </div>

          <div className="lab-metrics" style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
            <div className="lab-metric">
              <span className="lab-metric__label">Total MSE</span>
              <span className="lab-metric__value lab-metric__value--accent">
                {sim.calMse.toFixed(3)}
              </span>
              <span className="lab-metric__sub">raw {sim.rawMse.toFixed(3)}</span>
            </div>

            <div className="lab-metric">
              <span className="lab-metric__label">MSE Δ vs Raw</span>
              <span
                className={`lab-metric__value ${
                  sim.mseReductionPct >= 0
                    ? 'lab-metric__value--positive'
                    : 'lab-metric__value--negative'
                }`}
              >
                {sim.mseReductionPct >= 0 ? `-${sim.mseReductionPct.toFixed(1)}%` : `+${Math.abs(sim.mseReductionPct).toFixed(1)}%`}
              </span>
              <span className="lab-metric__sub">
                peak |e| {sim.peakCalErr.toFixed(2)}
              </span>
            </div>

            <div className="lab-metric">
              <span className="lab-metric__label">Bias²</span>
              <span className="lab-metric__value">{sim.biasSq.toFixed(3)}</span>
              <span className="lab-metric__sub">shrinkage drag</span>
            </div>

            <div className="lab-metric">
              <span className="lab-metric__label">Variance</span>
              <span className="lab-metric__value">{sim.variance.toFixed(3)}</span>
              <span className="lab-metric__sub">residual noise</span>
            </div>
          </div>

          <p className="lab-note">{regime.description}</p>
        </div>
      </div>

      <div className="lab-footer">
        <span>24-SESSION SYNTHETIC WALK-FORWARD WINDOW · DETERMINISTIC SEED</span>
        <span>PEAK SESSION t+{sim.maxErrIdx + 1}: RAW |e|={sim.peakRawErr.toFixed(2)} → CAL |e|={sim.peakCalErr.toFixed(2)}</span>
      </div>
    </div>
  );
}
