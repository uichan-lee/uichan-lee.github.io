import { useMemo, useRef, useState } from 'react';
import type { Locale } from '@/i18n';
import { useKeepInView } from '@/components/lab/useKeepInView';
import '@/components/lab/lab.css';

interface Props {
  lang: Locale;
}

type PresetId = 'baseline' | 'breakout' | 'shock' | 'divergence';

interface FactorSpec {
  key: 'foreign' | 'inst' | 'strength' | 'short' | 'value' | 'news';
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

// Cut points, weights and signs mirror config/rating.yaml in the market-briefing repository
const CUTS = { weak: 0.4, moderate: 1, strong: 2 } as const;

// Weight magnitudes in hundredths. News polarity is computed but deferred there, so it starts at 0.
const CONFIG_WEIGHTS: Record<FactorSpec['key'], number> = {
  foreign: 30,
  inst: 15,
  strength: 15,
  short: 10,
  value: 5,
  news: 0,
};

// A rising short-sale balance counts against the ticker
const SIGNS: Record<FactorSpec['key'], 1 | -1> = {
  foreign: 1,
  inst: 1,
  strength: 1,
  short: -1,
  value: 1,
  news: 1,
};

const callFor = (score: number): string => {
  const size = Math.abs(score);
  if (size < CUTS.weak) return 'HOLD';
  const side = score > 0 ? 'BUY' : 'SELL';
  if (size >= CUTS.strong) return `STRONG ${side}`;
  return size >= CUTS.moderate ? side : `WEAK ${side}`;
};

const PRESETS: PresetConfig[] = [
  {
    id: 'baseline',
    label: 'Baseline',
    labelKo: '기본',
    note: 'Mixed, mild inputs for one ticker. The weighted sum stays inside ±0.40, so the call is HOLD.',
    noteKo: '한 종목의 입력이 엇갈리고 약해 가중합이 ±0.40 안에 머물며 관망으로 판정됩니다.',
    factors: { foreign: 0.72, inst: 0.45, strength: 0.3, short: 0.18, value: 0.1, news: 0.55 },
    weights: CONFIG_WEIGHTS,
  },
  {
    id: 'breakout',
    label: 'Foreign Buying',
    labelKo: '외국인 순매수',
    note: 'Foreign and institutional net buying with sector-relative strength push the score past +1.00, the BUY cut point.',
    noteKo: '외국인·기관 순매수와 섹터 상대강도가 점수를 매수 기준인 +1.00 위로 끌어올립니다.',
    factors: { foreign: 2.2, inst: 1.4, strength: 1.6, short: -0.7, value: -0.4, news: 0.9 },
    weights: CONFIG_WEIGHTS,
  },
  {
    id: 'shock',
    label: 'Foreign Selling',
    labelKo: '외국인 순매도',
    note: 'Foreign net selling and a rising short balance pull the score below −0.40, into WEAK SELL.',
    noteKo: '외국인 순매도와 공매도 잔고 증가가 점수를 −0.40 아래(약한 매도)로 끌어내립니다.',
    factors: { foreign: -1.5, inst: -0.9, strength: -1.2, short: 1.1, value: 0.4, news: -0.8 },
    weights: CONFIG_WEIGHTS,
  },
  {
    id: 'divergence',
    label: 'News Divergence',
    labelKo: '뉴스 괴리',
    note: 'News polarity at +1.9σ does not move the call: the pipeline computes it but holds its weight at 0. Raise the weight to 0.20, its design value, to see the difference.',
    noteKo: '뉴스 극성이 +1.9σ여도 가중치가 0이라 판정은 바뀌지 않습니다. 설계값 0.20으로 올려 차이를 확인해 보세요.',
    factors: { foreign: -0.68, inst: -0.54, strength: -0.62, short: 0.5, value: 0.2, news: 1.9 },
    weights: CONFIG_WEIGHTS,
  },
];

// Deterministic 20-session illustrative path shaped around the active preset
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

  const { signedWeights, factors, compositeZ, rating, series } = useMemo(() => {
    const list: FactorSpec[] = [
      { key: 'foreign', label: 'Foreign 5d', baseZ: activePreset.factors.foreign },
      { key: 'inst', label: 'Inst. 5d', baseZ: activePreset.factors.inst },
      { key: 'strength', label: 'Rel. Str. 20d', baseZ: activePreset.factors.strength },
      { key: 'short', label: 'Short Bal.', baseZ: activePreset.factors.short },
      { key: 'value', label: 'PBR Band', baseZ: activePreset.factors.value },
      { key: 'news', label: 'LLM News', baseZ: newsOverride },
    ];
    const signed = Object.fromEntries(
      list.map((f) => [f.key, (SIGNS[f.key] * weights[f.key]) / 100]),
    ) as Record<FactorSpec['key'], number>;

    // Plain weighted sum: with every active input present, the pipeline does not rescale it
    const z = list.reduce((acc, f) => acc + signed[f.key] * f.baseZ, 0);
    // Compare the displayed (2-decimal) value, so "+0.40σ" is never labelled HOLD
    const label = callFor(Number(z.toFixed(2)));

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
      signedWeights: signed,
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

  // Phones: the chart scrolls sideways, so keep the selected point inside the visible part
  const wrapRef = useRef<HTMLDivElement>(null);
  useKeepInView(wrapRef, xScale(selectedIdx) / width);

  const inspected = series[selectedIdx] ?? series[series.length - 1];
  const ratingClass =
    rating.endsWith('BUY')
      ? 'lab-metric__value--positive'
      : rating.endsWith('SELL')
        ? 'lab-metric__value--negative'
        : 'lab-metric__value--accent';

  return (
    <div className="lab-frame" role="region" aria-label="Market Briefing z-score interactive sandbox">
      <div className="lab-header">
        <div className="lab-header__left">
          <span className="lab-header__eyebrow">LAB // Z-SCORE SIGNAL ARCHITECTURE</span>
          <span className="lab-header__title">
            {isKo
              ? '가중 Z-점수 방향성 스코어링 & 가중치 0의 LLM 뉴스'
              : 'Weighted Feature Z-Score Scoring & Zero-Weight LLM News'}
          </span>
        </div>

        <div className="lab-presets" role="group" aria-label={isKo ? '예시 종목 프리셋' : 'Example ticker presets'}>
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

          <div className="lab-svg-wrap" ref={wrapRef}>
            <svg
              className="lab-svg"
              viewBox={`0 0 ${width} ${height}`}
              role="img"
              aria-label="20-session illustrative composite score versus an illustrative KODEX 200 reference"
            >
              {/* HOLD band (-0.4, +0.4) */}
              <rect
                x={pad.left}
                y={yScale(CUTS.weak)}
                width={innerW}
                height={yScale(-CUTS.weak) - yScale(CUTS.weak)}
                fill="var(--chart-1-fill)"
                opacity="0.45"
              />

              {/* Horizontal grid hairlines */}
              {[-2, -1, -0.4, 0, 0.4, 1, 2].map((tick) => (
                <g key={tick}>
                  <line
                    x1={pad.left}
                    x2={width - pad.right}
                    y1={yScale(tick)}
                    y2={yScale(tick)}
                    stroke={tick !== 0 ? 'var(--color-accent-border)' : 'var(--chart-grid)'}
                    strokeDasharray={tick !== 0 ? '3 3' : undefined}
                    strokeWidth={tick === 0 ? 1.2 : 1}
                  />
                  <text
                    x={pad.left - 6}
                    y={yScale(tick) + 3}
                    textAnchor="end"
                    fill="var(--color-ink-tertiary)"
                    fontSize="9.5"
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

              {/* Interactive session markers */}
              {series.map((pt, i) => {
                const isSelected = i === selectedIdx;
                return (
                  <g
                    key={pt.day}
                    onMouseEnter={() => setSelectedIdx(i)}
                    onClick={() => setSelectedIdx(i)}
                    style={{ cursor: 'pointer' }}
                  >
                    <circle
                      cx={xScale(i)}
                      cy={yScale(pt.z)}
                      r={isSelected ? 4.5 : 2.5}
                      fill={isSelected ? 'var(--chart-1)' : 'var(--color-bg)'}
                      stroke="var(--chart-1)"
                      strokeWidth="1.5"
                    />
                    <circle cx={xScale(i)} cy={yScale(pt.z)} r="10" fill="transparent" />
                  </g>
                );
              })}

              {/* X-axis endpoints */}
              <text
                x={pad.left}
                y={height - 6}
                fill="var(--color-ink-tertiary)"
                fontSize="9.5"
                fontFamily="var(--font-mono)"
              >
                T-19
              </text>
              <text
                x={pad.left + innerW / 2}
                y={height - 6}
                textAnchor="middle"
                fill="var(--color-ink-tertiary)"
                fontSize="9.5"
                fontFamily="var(--font-mono)"
              >
                HOLD inside ±0.40
              </text>
              <text
                x={width - pad.right}
                y={height - 6}
                textAnchor="end"
                fill="var(--color-ink-tertiary)"
                fontSize="9.5"
                fontFamily="var(--font-mono)"
              >
                T-0 (Now)
              </text>
            </svg>
          </div>

          <div className="lab-control-group">
            <div className="lab-control-head">
              <label className="lab-control-label" htmlFor="mb-session">
                Inspect session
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
              aria-valuetext={`${inspected.day}, Z ${inspected.z.toFixed(2)} sigma`}
              onChange={(e) => setSelectedIdx(parseInt(e.target.value, 10))}
              className="lab-slider"
            />
          </div>

          <div className="lab-legend">
            <span className="lab-legend__item">
              <span className="lab-swatch lab-swatch--c1" />
              Composite score (illustrative path)
            </span>
            <span className="lab-legend__item">
              <span className="lab-swatch lab-swatch--c2" />
              KODEX 200 norm. ref (illustrative)
            </span>
          </div>

          {/* Per-factor weighted attribution */}
          <div className="lab-bars" role="group" aria-label="Factor contributions">
            {factors.map((f) => {
              const contrib = signedWeights[f.key] * f.baseZ;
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

        {/* Right: Factor Weights & LLM News Input */}
        <div className="lab-pane">
          <p className="lab-note">
            {edited
              ? 'Custom inputs. The call depends only on the weighted score and the fixed cut points.'
              : activePreset.note}
          </p>

          <div className="lab-controls">
            <div className="lab-control-group">
              <div className="lab-control-head">
                <label className="lab-control-label" htmlFor="mb-news-shock">
                  {isKo ? 'LLM 뉴스 극성 입력 (z_news)' : 'LLM News Polarity (z_news)'}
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
              const weightText = signedWeights[f.key].toFixed(2);
              const sliderId = `mb-weight-${f.key}`;
              return (
                <div className="lab-control-group" key={f.key}>
                  <div className="lab-control-head">
                    <label className="lab-control-label" htmlFor={sliderId}>
                      Weight · {f.label}
                    </label>
                    <span className="lab-control-val">
                      {weightText} (z={f.baseZ >= 0 ? `+${f.baseZ.toFixed(2)}` : f.baseZ.toFixed(2)})
                    </span>
                  </div>
                  <input
                    id={sliderId}
                    type="range"
                    min={0}
                    max={60}
                    step={5}
                    value={weights[f.key]}
                    aria-valuetext={`Weight ${weightText}`}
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
        <span>WEIGHTS & CUT POINTS: config/rating.yaml · news_polarity deferred (weight 0)</span>
        <span>
          {isKo
            ? 'INTERACTIVE SANDBOX · 예시 입력값과 시계열'
            : 'INTERACTIVE MODEL SANDBOX · ILLUSTRATIVE INPUTS & SERIES'}
        </span>
      </div>
    </div>
  );
}
