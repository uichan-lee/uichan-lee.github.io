import { useMemo, useRef, useState } from 'react';
import type { Locale } from '@/i18n';
import { useKeepInView } from '@/components/lab/useKeepInView';
import '@/components/lab/lab.css';

interface Props {
  lang: Locale;
}

interface DistrictDomain {
  id: string;
  name: string;
  nameKo: string;
  beta: number;
  ame: number;
  baselineEta: number;
  note: string;
  noteKo: string;
}

// Source: dd-staffing, Staffing/scripts/report.ipynb. The study fits one ordered probit
// (statsmodels OrderedModel) per outcome on 937 districts, 17 of which have a coordinator.
// beta: Whole-System Coordinator coefficient (cell 100). ame: its average marginal effect (cell 105).
// baselineEta: mean district index without a coordinator, relative to the cutpoint where the upper
// half of observed score levels starts. It comes from a refit of the committed data, rounded to the
// slider step; the notebook does not print it.
const DOMAINS: DistrictDomain[] = [
  {
    id: 'overall',
    name: 'Overall',
    nameKo: '종합',
    beta: 2.124,
    ame: 0.595,
    baselineEta: -0.55,
    note: '20-point indicator score. Upper half of levels: 7.25 or higher.',
    noteKo: '20점 만점 종합 지표. 상위 절반 구간: 7.25점 이상.',
  },
  {
    id: 'campus',
    name: 'Campus',
    nameKo: '캠퍼스',
    beta: 1.208,
    ame: 0.425,
    baselineEta: -0.6,
    note: 'Campus sustainability subtotal. Upper half of levels: 3.0 or higher.',
    noteKo: '캠퍼스 지속가능성 소계. 상위 절반 구간: 3.0점 이상.',
  },
  {
    id: 'curriculum',
    name: 'Curriculum',
    nameKo: '커리큘럼',
    beta: 0.74,
    ame: 0.243,
    baselineEta: -0.9,
    note: 'Environmental or climate literacy subtotal. Upper half of levels: 1.5 or higher.',
    noteKo: '환경·기후 리터러시 교육과정 소계. 상위 절반 구간: 1.5점 이상.',
  },
  {
    id: 'community',
    name: 'Community & Culture',
    nameKo: '커뮤니티·문화',
    beta: 1.077,
    ame: 0.269,
    baselineEta: -1.45,
    note: 'Environmental community and culture subtotal. Upper half of levels: 1.5 or higher.',
    noteKo: '환경 커뮤니티·문화 소계. 상위 절반 구간: 1.5점 이상.',
  },
];

// Standard normal CDF (Abramowitz & Stegun 7.1.26, absolute error below 1e-6).
function normalCdf(x: number): number {
  const z = Math.abs(x) / Math.SQRT2;
  const t = 1 / (1 + 0.3275911 * z);
  const poly =
    t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429))));
  const erf = 1 - poly * Math.exp(-z * z);
  return x >= 0 ? 0.5 * (1 + erf) : 0.5 * (1 - erf);
}

export default function StaffingAmeLab({ lang: _lang }: Props) {
  const isKo = false;
  const [hasCoordinator, setHasCoordinator] = useState<boolean>(true);
  const [baselineEta, setBaselineEta] = useState<number>(DOMAINS[0].baselineEta);
  const [activeDomainId, setActiveDomainId] = useState<string>(DOMAINS[0].id);

  const activeDomain = DOMAINS.find((d) => d.id === activeDomainId) ?? DOMAINS[0];
  const { beta } = activeDomain;
  const amePp = `+${(activeDomain.ame * 100).toFixed(1)}pp`;

  const handleDomainSelect = (domain: DistrictDomain) => {
    setActiveDomainId(domain.id);
    setBaselineEta(domain.baselineEta);
  };

  const { pWithout, pWith, deltaPp, curvePoints, shiftedCurvePoints } = useMemo(() => {
    const p0 = normalCdf(baselineEta);
    const p1 = normalCdf(baselineEta + beta);
    const delta = (p1 - p0) * 100;

    const xs: number[] = [];
    for (let x = -3.5; x <= 1.5; x += 0.2) {
      xs.push(Number(x.toFixed(2)));
    }

    return {
      pWithout: p0,
      pWith: p1,
      deltaPp: delta,
      curvePoints: xs.map((x) => ({ x, y: normalCdf(x) })),
      shiftedCurvePoints: xs.map((x) => ({ x, y: normalCdf(x + beta) })),
    };
  }, [baselineEta, beta]);

  // SVG geometry
  const width = 460;
  const height = 200;
  const pad = { top: 18, right: 20, bottom: 28, left: 42 };
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;

  const xScale = (eta: number) => pad.left + ((eta - -3.5) / 5.0) * innerW;
  const yScale = (prob: number) => pad.top + (1 - prob) * innerH;

  const basePath = curvePoints
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${xScale(pt.x).toFixed(1)} ${yScale(pt.y).toFixed(1)}`)
    .join(' ');
  const shiftPath = shiftedCurvePoints
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${xScale(pt.x).toFixed(1)} ${yScale(pt.y).toFixed(1)}`)
    .join(' ');

  const curX = xScale(baselineEta);
  const y0 = yScale(pWithout);
  const y1 = yScale(pWith);
  const midY = (y0 + y1) / 2;

  const wrapRef = useRef<HTMLDivElement>(null);
  // +84 leaves room for the gap label drawn to the right of the selected point
  useKeepInView(wrapRef, Math.min(1, (curX + 84) / width));

  return (
    <div className="lab-frame" role="region" aria-label="UC Berkeley Ten Strands Average Marginal Effects explorer">
      <div className="lab-header">
        <div className="lab-header__left">
          <span className="lab-header__eyebrow">LAB 02 // AVERAGE MARGINAL EFFECTS (N = 937)</span>
          <span className="lab-header__title">
            {isKo
              ? 'Whole-System Coordinator 유무와 상위 점수 구간 예측 확률의 연관성'
              : 'Whole-System Coordinators and Probability of an Upper-Half Score'}
          </span>
        </div>

        <div className="lab-presets" role="group" aria-label={isKo ? '코디네이터 배치 토글' : 'Coordinator staffing toggle'}>
          <button
            type="button"
            className="lab-pill"
            aria-pressed={!hasCoordinator}
            onClick={() => setHasCoordinator(false)}
          >
            {isKo ? '전담 인력 없음 (X=0)' : 'No Coordinator (X=0)'}
          </button>
          <button
            type="button"
            className="lab-pill"
            aria-pressed={hasCoordinator}
            onClick={() => setHasCoordinator(true)}
          >
            {isKo ? '전담 코디네이터 (X=1)' : 'Whole-System Coord. (X=1)'}
          </button>
        </div>
      </div>

      <div className="lab-body lab-body--split">
        {/* Left: Ordered probit curves at one cutpoint */}
        <div className="lab-pane lab-pane--paper">
          <div className="lab-metrics" aria-live="polite">
            <div className="lab-metric">
              <span className="lab-metric__label">{isKo ? '연구 AME' : 'Study AME'}</span>
              <span className="lab-metric__value lab-metric__value--accent">{amePp}</span>
              <span className="lab-metric__sub">17 of 937 districts have one</span>
            </div>
            <div className="lab-metric">
              <span className="lab-metric__label">{isKo ? '선택 상태 예측 확률' : 'P(Upper-Half Score)'}</span>
              <span className="lab-metric__value">
                {((hasCoordinator ? pWith : pWithout) * 100).toFixed(1)}%
              </span>
              <span className="lab-metric__sub">
                {hasCoordinator ? 'With Coordinator' : 'No Coordinator'}
              </span>
            </div>
            <div className="lab-metric">
              <span className="lab-metric__label">
                {isKo ? '해당 ' : 'Difference at This '}
                {/* The label style is uppercase, which would turn η into a Latin-looking H */}
                <span style={{ textTransform: 'none' }}>η</span>
                {isKo ? '에서의 차이' : ''}
              </span>
              <span className="lab-metric__value lab-metric__value--positive">
                +{deltaPp.toFixed(1)}pp
              </span>
              <span className="lab-metric__sub">
                {(pWithout * 100).toFixed(0)}% → {(pWith * 100).toFixed(0)}%
              </span>
            </div>
          </div>

          <div className="lab-svg-wrap" ref={wrapRef}>
            <svg
              className="lab-svg"
              viewBox={`0 0 ${width} ${height}`}
              role="img"
              aria-label="Model-predicted probability curves for districts with and without a Whole-System Coordinator"
            >
              {/* Horizontal probability grid */}
              {[0, 0.25, 0.5, 0.75, 1].map((p) => (
                <g key={p}>
                  <line
                    x1={pad.left}
                    x2={width - pad.right}
                    y1={yScale(p)}
                    y2={yScale(p)}
                    stroke="var(--chart-grid)"
                    strokeWidth="1"
                  />
                  <text
                    x={pad.left - 6}
                    y={yScale(p) + 3}
                    textAnchor="end"
                    fill="var(--color-ink-tertiary)"
                    fontSize="9.5"
                    fontFamily="var(--font-mono)"
                  >
                    {Math.round(p * 100)}%
                  </text>
                </g>
              ))}

              {/* Baseline (X = 0) curve */}
              <path
                d={basePath}
                fill="none"
                stroke="var(--chart-2)"
                strokeWidth={hasCoordinator ? 1.6 : 2.3}
                strokeDasharray={hasCoordinator ? '4 3' : undefined}
              />

              {/* Coordinator (X = 1) shifted curve */}
              <path
                d={shiftPath}
                fill="none"
                stroke="var(--chart-1)"
                strokeWidth={hasCoordinator ? 2.3 : 1.5}
                opacity={hasCoordinator ? 1 : 0.55}
              />

              {/* Vertical difference bracket at active baselineEta */}
              <line
                x1={curX}
                x2={curX}
                y1={y0}
                y2={y1}
                stroke="var(--chart-1)"
                strokeWidth="2"
                strokeDasharray="2 2"
              />
              <circle
                cx={curX}
                cy={y0}
                r={hasCoordinator ? 3.5 : 5}
                fill="var(--color-bg)"
                stroke="var(--chart-2)"
                strokeWidth="2"
              />
              <circle
                cx={curX}
                cy={y1}
                r={hasCoordinator ? 5 : 3.5}
                fill={hasCoordinator ? 'var(--chart-1)' : 'var(--color-bg)'}
                stroke="var(--chart-1)"
                strokeWidth="2"
              />

              {/* Delta label */}
              <rect
                x={curX + 8}
                y={midY - 10}
                width="64"
                height="19"
                fill="var(--color-bg)"
                stroke="var(--color-accent-border)"
                strokeWidth="1"
              />
              <text
                x={curX + 40}
                y={midY + 3}
                textAnchor="middle"
                fill="var(--color-accent)"
                fontSize="10"
                fontWeight="500"
                fontFamily="var(--font-mono)"
              >
                +{deltaPp.toFixed(1)}pp
              </text>

              {/* X-axis caption */}
              <text
                x={pad.left}
                y={height - 7}
                fill="var(--color-ink-tertiary)"
                fontSize="9.5"
                fontFamily="var(--font-mono)"
              >
                Lower Baseline Index
              </text>
              <text
                x={width - pad.right}
                y={height - 7}
                textAnchor="end"
                fill="var(--color-ink-tertiary)"
                fontSize="9.5"
                fontFamily="var(--font-mono)"
              >
                Higher Baseline Index
              </text>
            </svg>
          </div>

          <div className="lab-legend">
            <span className="lab-legend__item">
              <span className="lab-swatch lab-swatch--c1" />
              With Whole-System Coordinator (X = 1)
            </span>
            <span className="lab-legend__item">
              <span className="lab-swatch lab-swatch--c2" />
              Without Coordinator (X = 0)
            </span>
          </div>
        </div>

        {/* Right: District Baseline Slider & 4 Outcomes */}
        <div className="lab-pane">
          <div className="lab-control-group">
            <div className="lab-control-head">
              <label className="lab-control-label" htmlFor="ame-baseline-slider">
                {isKo ? '교육구 기저 공변량 (η_district)' : 'District Baseline Covariate Index (η)'}
              </label>
              <span className="lab-control-val">{baselineEta.toFixed(2)}</span>
            </div>
            <input
              id="ame-baseline-slider"
              type="range"
              min={-3.0}
              max={0.5}
              step={0.05}
              value={baselineEta}
              onChange={(e) => setBaselineEta(parseFloat(e.target.value))}
              className="lab-slider"
            />
          </div>

          <p className="lab-note">
            {isKo
              ? '예시 그림입니다. 연구는 결과별 순서형 프로빗을 적합했고, 이 곡선은 점수 구간 상위 절반이 시작되는 절단점 하나만 보여줍니다. AME는 전체 교육구 평균이므로 특정 η에서의 차이와 다릅니다. 인과 효과가 아닌 연관성입니다.'
              : 'Illustration: the study fits an ordered probit per outcome, and these curves show only the cutpoint where the upper half of score levels begins. The AME averages over all districts, so it differs from the gap at any one η (enrollment, student need, locale, other staff). These are associations, not causal effects.'}
          </p>

          <div className="lab-domain-grid" role="group" aria-label={isKo ? '종합 점수와 3개 영역' : 'Overall score and 3 initiative domains'}>
            {DOMAINS.map((domain) => (
              <button
                key={domain.id}
                type="button"
                className="lab-domain-btn"
                aria-pressed={activeDomain.id === domain.id}
                onClick={() => handleDomainSelect(domain)}
              >
                <span className="lab-domain-btn__name">
                  {isKo ? `${domain.name} · ${domain.nameKo}` : domain.name}
                </span>
                <span className="lab-domain-btn__meta">
                  {isKo ? domain.noteKo : domain.note}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="lab-footer">
        <span>STUDY RESULT: {amePp} AME ({activeDomain.name}) · n = 937 CA districts · statsmodels OrderedModel (probit)</span>
        <span>
          {isKo
            ? '순서형 프로빗 탐색기 · 인과가 아닌 연관성'
            : 'ORDERED PROBIT EXPLORER · ASSOCIATION, NOT CAUSATION'}
        </span>
      </div>
    </div>
  );
}
