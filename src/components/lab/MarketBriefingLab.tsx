import { useMemo, useState, type PointerEvent } from 'react';
import type { Locale } from '@/i18n';
import '@/components/lab/lab.css';

interface Props {
  lang: Locale;
}

type PresetId = 'baseline' | 'breakout' | 'shock' | 'divergence';

interface FactorSpec {
  key: 'momentum' | 'breadth' | 'macro' | 'news';
  label: string;
  baseZ: number;
}

interface PresetConfig {
  id: PresetId;
  label: string;
  labelKo: string;
  note: string;
  noteKo: string;
  factors: Record<FactorSpec['key'], number>;
  weights: Record<FactorSpec['key'], number>;
}

const THRESHOLD = 0.6;

const PRESETS: PresetConfig[] = [
  {
    id: 'baseline',
    label: 'Baseline',
    labelKo: '기본 국면',
    note: 'Balanced KRX/US trend and macro inputs with bounded LLM article sentiment.',
    noteKo: 'KRX/미국 추세·거시 지표와 제한된 LLM 뉴스 감성이 균형을 이루는 기본 상태입니다.',
    factors: { momentum: 0.72, breadth: 0.45, macro: 0.18, news: 0.55 },
    weights: { momentum: 35, breadth: 25, macro: 25, news: 15 },
  },
  {
    id: 'breakout',
    label: 'Momentum',
    labelKo: '추세 돌파',
    note: 'Broad price leadership and positive breadth push composite Z cleanly above +0.60σ.',
    noteKo: '가격 모멘텀과 시장 폭이 동반 확대되며 복합 Z-점수가 +0.60σ를 상회합니다.',
    factors: { momentum: 1.48, breadth: 1.12, macro: 0.34, news: 0.9 },
    weights: { momentum: 35, breadth: 25, macro: 25, news: 15 },
  },
  {
    id: 'shock',
    label: 'Macro Shock',
    labelKo: '거시 충격',
    note: 'FX volatility and macro tightening pull composite Z below −0.60σ into Bearish regime.',
    noteKo: '환율 변동성과 거시 지표 악화가 복합 Z-점수를 −0.60σ 이하(Bearish)로 끌어내립니다.',
    factors: { momentum: -0.92, breadth: -1.15, macro: -1.42, news: -0.8 },
    weights: { momentum: 35, breadth: 25, macro: 25, news: 15 },
  },
  {
    id: 'divergence',
    label: 'News Divergence',
    labelKo: '뉴스 괴리',
    note: 'Extreme bullish headlines (+1.9σ) cannot override weak numerical tape when news weight is bounded.',
    noteKo: 'LLM 뉴스 감성이 극단적(+1.9σ)이어도 수치 지표가 약하면 가중치 제약으로 과잉 반응이 억제됩니다.',
    factors: { momentum: -0.68, breadth: -0.54, macro: -0.42, news: 1.9 },
    weights: { momentum: 35, breadth: 25, macro: 25, news: 15 },
  },
];

// Deterministic 20-session illustrative path shaped around the active regime
const SESSION_OFFSETS = [
  -0.42, -0.35, -0.28, -0.15, -0.22, -0.08, 0.04, 0.12, 0.05, 0.19,
  0.26, 0.14, 0.08, 0.22, 0.31, 0.28, 0.18, 0.24, 0.11, 0.0,
];

const KODEX_SERIES = [
  -0.55, -0.48, -0.31, -0.25, -0.36, -0.18, -0.05, 0.08, 0.02, 0.14,
  0.21, 0.11, 0.18, 0.32, 0.44, 0.39, 0.29, 0.36, 0.41, 0.35,
];

export default function MarketBriefingLab({ lang: _lang }: Props) {
  const isKo = false;
  const [presetId, setPresetId] = useState<PresetId>('baseline');
  const [edited, setEdited] = useState(false);
  const [weights, setWeights] = useState(PRESETS[0].weights);
  const [newsOverride, setNewsOverride] = useState<number>(PRESETS[0].factors.news);
  const [selectedIdx, setSelectedIdx] = useState<number>(SESSION_OFFSETS.length - 1);

  const activePreset = PRESETS.find((p) => p.id === presetId) ?? PRESETS[0];

  const handlePresetChange = (preset: PresetConfig) => {
    setPresetId(preset.id);
    setEdited(false);
    setWeights({ ...preset.weights });
    setNewsOverride(preset.factors.news);
    setSelectedIdx(SESSION_OFFSETS.length - 1);
  };

  const { normalizedWeights, factors, compositeZ, rating, series } = useMemo(() => {
    const rawSum = weights.momentum + weights.breadth + weights.macro + weights.news;
    const safeSum = rawSum > 0 ? rawSum : 1;
    const norm = {
      momentum: weights.momentum / safeSum,
      breadth: weights.breadth / safeSum,
      macro: weights.macro / safeSum,
      news: weights.news / safeSum,
    };

    const list: FactorSpec[] = [
      { key: 'momentum', label: 'Trend / Mom.', baseZ: activePreset.factors.momentum },
      { key: 'breadth', label: 'Breadth / Vol', baseZ: activePreset.factors.breadth },
      { key: 'macro', label: 'Macro / FX', baseZ: activePreset.factors.macro },
      { key: 'news', label: 'LLM News', baseZ: newsOverride },
    ];

    const z = list.reduce((acc, f) => acc + norm[f.key] * f.baseZ, 0);
    const label = rawSum === 0 ? 'NO WEIGHTS' : z >= THRESHOLD ? 'BULLISH' : z <= -THRESHOLD ? 'BEARISH' : 'NEUTRAL';

    const pts = SESSION_OFFSETS.map((offset, i) => {
      const progress = (i + 1) / SESSION_OFFSETS.length;
      const value = Math.max(-2.1, Math.min(2.1, z * (0.45 + 0.55 * progress) + offset * 0.55));
      return {
        day: `T-${SESSION_OFFSETS.length - 1 - i}`,
        z: i === SESSION_OFFSETS.length - 1 ? z : value,
        kodex: KODEX_SERIES[i],
      };
    });

    return {
      normalizedWeights: norm,
      factors: list,
      compositeZ: z,
      rating: label,
      series: pts,
    };
  }, [activePreset, weights, newsOverride]);

  // SVG chart geometry
  const width = 460;
  const height = 196;
  const pad = { top: 18, right: 16, bottom: 26, left: 36 };
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;

  const xScale = (idx: number) =>
    pad.left + (idx / (series.length - 1)) * innerW;
  const yScale = (val: number) => {
    const clamped = Math.max(-2.2, Math.min(2.2, val));
    return pad.top + ((2.2 - clamped) / 4.4) * innerH;
  };

  const zPath = series
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${xScale(i).toFixed(1)} ${yScale(pt.z).toFixed(1)}`)
    .join(' ');

  const kodexPath = series
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${xScale(i).toFixed(1)} ${yScale(pt.kodex).toFixed(1)}`)
    .join(' ');

  const selectNearestSession = (e: PointerEvent<SVGRectElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - box.left) / box.width));
    setSelectedIdx(Math.round(ratio * (series.length - 1)));
  };

  const inspected = series[selectedIdx] ?? series[series.length - 1];
  const ratingClass =
    rating === 'BULLISH'
      ? 'lab-metric__value--positive'
      : rating === 'BEARISH'
        ? 'lab-metric__value--negative'
        : 'lab-metric__value--accent';

  return (
    <div className="lab-frame" role="region" aria-label="Market Briefing z-score interactive sandbox">
      <div className="lab-header">
        <div className="lab-header__left">
          <span className="lab-header__eyebrow">LAB // Z-SCORE SIGNAL ARCHITECTURE</span>
          <span className="lab-header__title">
            {isKo
              ? '가중 Z-점수 방향성 스코어링 & LLM 뉴스 경계 탐색기'
              : 'Weighted Feature Z-Score Scoring & Bounded LLM Sentiment'}
          </span>
        </div>

        <div className="lab-presets" role="group" aria-label={isKo ? '시장 국면 프리셋' : 'Market regime presets'}>
          {PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className="lab-pill"
              aria-pressed={!edited && presetId === preset.id}
              onClick={() => handlePresetChange(preset)}
            >
              {isKo ? preset.labelKo : preset.label}
            </button>
          ))}
        </div>
      </div>

      <div className="lab-body lab-body--split">
        {/* Left: SVG Rolling Signal & Attribution */}
        <div className="lab-pane lab-pane--paper">
          <div className="lab-metrics" aria-live="polite">
            <div className="lab-metric">
              <span className="lab-metric__label">{isKo ? '복합 Z-점수' : 'Composite Z'}</span>
              <span className={`lab-metric__value ${ratingClass}`}>
                {compositeZ >= 0 ? `+${compositeZ.toFixed(2)}σ` : `${compositeZ.toFixed(2)}σ`}
              </span>
            </div>
            <div className="lab-metric">
              <span className="lab-metric__label">{isKo ? '결정론적 등급' : 'Deterministic Call'}</span>
              <span className={`lab-metric__value ${ratingClass}`}>{rating}</span>
            </div>
            <div className="lab-metric">
              <span className="lab-metric__label">{inspected.day} ({isKo ? '선택 시점' : 'Selected'})</span>
              <span className="lab-metric__value">
                {inspected.z >= 0 ? `+${inspected.z.toFixed(2)}σ` : `${inspected.z.toFixed(2)}σ`}
              </span>
            </div>
          </div>

          <div className="lab-svg-wrap">
            <svg
              className="lab-svg"
              viewBox={`0 0 ${width} ${height}`}
              role="img"
              aria-label="20-session composite z-score versus KODEX 200 normalized reference"
            >
              {/* Neutral band [-0.6, +0.6] */}
              <rect
                x={pad.left}
                y={yScale(THRESHOLD)}
                width={innerW}
                height={yScale(-THRESHOLD) - yScale(THRESHOLD)}
                fill="var(--chart-1-fill)"
                opacity="0.45"
              />

              {/* Horizontal grid hairlines */}
              {[-1.5, -0.6, 0, 0.6, 1.5].map((tick) => (
                <g key={tick}>
                  <line
                    x1={pad.left}
                    x2={width - pad.right}
                    y1={yScale(tick)}
                    y2={yScale(tick)}
                    stroke={Math.abs(tick) === THRESHOLD ? 'var(--color-accent-border)' : 'var(--chart-grid)'}
                    strokeDasharray={Math.abs(tick) === THRESHOLD ? '3 3' : undefined}
                    strokeWidth={tick === 0 ? 1.2 : 1}
                  />
                  <text
                    x={pad.left - 6}
                    y={yScale(tick) + 3}
                    textAnchor="end"
                    fill="var(--color-ink-tertiary)"
                    fontSize="11"
                    fontFamily="var(--font-mono)"
                  >
                    {tick > 0 ? `+${tick}` : tick}
                  </text>
                </g>
              ))}

              {/* KODEX 200 reference series */}
              <path
                d={kodexPath}
                fill="none"
                stroke="var(--chart-2)"
                strokeWidth="1.5"
                strokeDasharray="4 3"
              />

              {/* Composite Z series */}
              <path
                d={zPath}
                fill="none"
                stroke="var(--chart-1)"
                strokeWidth="2.1"
              />

              {/* Session markers */}
              {series.map((pt, i) => {
                const isSelected = i === selectedIdx;
                return (
                  <circle
                    key={pt.day}
                    cx={xScale(i)}
                    cy={yScale(pt.z)}
                    r={isSelected ? 4.5 : 2.5}
                    fill={isSelected ? 'var(--chart-1)' : 'var(--color-bg)'}
                    stroke="var(--chart-1)"
                    strokeWidth="1.5"
                  />
                );
              })}

              {/* Pointer target: picks the nearest session. Keyboard users have the slider below. */}
              <rect
                x={pad.left}
                y={pad.top}
                width={innerW}
                height={innerH}
                fill="transparent"
                style={{ cursor: 'crosshair' }}
                onPointerMove={selectNearestSession}
                onPointerDown={selectNearestSession}
              />

              {/* X-axis endpoints */}
              <text
                x={pad.left}
                y={height - 6}
                fill="var(--color-ink-tertiary)"
                fontSize="11"
                fontFamily="var(--font-mono)"
              >
                T-19
              </text>
              <text
                x={width - pad.right}
                y={height - 6}
                textAnchor="end"
                fill="var(--color-ink-tertiary)"
                fontSize="11"
                fontFamily="var(--font-mono)"
              >
                T-0 (Now)
              </text>
            </svg>
          </div>

          <div className="lab-control-group">
            <div className="lab-control-head">
              <label className="lab-control-label" htmlFor="mb-session">
                Session
              </label>
              <span className="lab-control-val">{inspected.day}</span>
            </div>
            <input
              id="mb-session"
              type="range"
              min={0}
              max={series.length - 1}
              step={1}
              value={selectedIdx}
              aria-valuetext={`${inspected.day}, composite z ${inspected.z.toFixed(2)} sigma`}
              onChange={(e) => setSelectedIdx(parseInt(e.target.value, 10))}
              className="lab-slider"
            />
          </div>

          <div className="lab-legend">
            <span className="lab-legend__item">
              <span className="lab-swatch lab-swatch--c1" />
              Composite Z-Score (weighted)
            </span>
            <span className="lab-legend__item">
              <span className="lab-swatch lab-swatch--c2" />
              KODEX 200 norm. ref (illustrative)
            </span>
          </div>

          {/* Per-factor weighted attribution */}
          <div className="lab-bars" aria-label="Factor contributions">
            {factors.map((f) => {
              const contrib = normalizedWeights[f.key] * f.baseZ;
              const pct = Math.min(50, (Math.abs(contrib) / 1.2) * 50);
              const left = contrib >= 0 ? 50 : 50 - pct;
              return (
                <div className="lab-bar-row" key={f.key}>
                  <span className="lab-bar-name">{f.label}</span>
                  <div className="lab-bar-track">
                    <span className="lab-bar-zero" aria-hidden="true" />
                    <span
                      className="lab-bar-fill"
                      style={{
                        left: `${left}%`,
                        width: `${pct}%`,
                        backgroundColor: contrib >= 0 ? 'var(--chart-1)' : 'var(--chart-2)',
                      }}
                    />
                  </div>
                  <span className="lab-bar-val">
                    {contrib >= 0 ? `+${contrib.toFixed(2)}` : contrib.toFixed(2)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Factor Weights & LLM News Shock Sandbox */}
        <div className="lab-pane">
          <p className="lab-note">
            {edited
              ? 'Custom inputs. The call depends only on the weighted z-score and the ±0.60σ threshold.'
              : activePreset.note}
          </p>

          <div className="lab-controls">
            <div className="lab-control-group">
              <div className="lab-control-head">
                <label className="lab-control-label" htmlFor="mb-news-shock">
                  {isKo ? 'LLM 뉴스 감성 입력 (z_news)' : 'LLM Article Sentiment (z_news)'}
                </label>
                <span className="lab-control-val">
                  {newsOverride >= 0 ? `+${newsOverride.toFixed(2)}σ` : `${newsOverride.toFixed(2)}σ`}
                </span>
              </div>
              <input
                id="mb-news-shock"
                type="range"
                min={-2}
                max={2}
                step={0.05}
                value={newsOverride}
                aria-valuetext={`${newsOverride.toFixed(2)} sigma`}
                onChange={(e) => {
                  setNewsOverride(parseFloat(e.target.value));
                  setEdited(true);
                }}
                className="lab-slider"
              />
            </div>

            {factors.map((f) => {
              const normPct = Math.round(normalizedWeights[f.key] * 100);
              const sliderId = `mb-weight-${f.key}`;
              return (
                <div className="lab-control-group" key={f.key}>
                  <div className="lab-control-head">
                    <label className="lab-control-label" htmlFor={sliderId}>
                      Weight · {f.label}
                    </label>
                    <span className="lab-control-val">
                      {normPct}% (z={f.baseZ >= 0 ? `+${f.baseZ.toFixed(2)}` : f.baseZ.toFixed(2)})
                    </span>
                  </div>
                  <input
                    id={sliderId}
                    type="range"
                    min={0}
                    max={60}
                    step={5}
                    value={weights[f.key]}
                    aria-valuetext={`${normPct}% of total weight`}
                    onChange={(e) => {
                      const next = parseInt(e.target.value, 10);
                      setWeights((prev) => ({ ...prev, [f.key]: next }));
                      setEdited(true);
                    }}
                    className="lab-slider"
                  />
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="lab-footer">
        <span>VERIFIED: 719 automated tests · 2×/day GitHub Actions · 3-mo pre-registered eval</span>
        <span>
          {isKo
            ? 'INTERACTIVE SANDBOX · 예시 시계열 기반 모델 탐색'
            : 'INTERACTIVE MODEL SANDBOX · ILLUSTRATIVE SERIES'}
        </span>
      </div>
    </div>
  );
}
