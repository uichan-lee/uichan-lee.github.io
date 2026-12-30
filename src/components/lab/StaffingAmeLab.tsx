import { useMemo, useState } from 'react';
import type { Locale } from '@/i18n';
import '@/components/lab/lab.css';

interface Props {
  lang: Locale;
}

interface DistrictDomain {
  id: string;
  name: string;
  nameKo: string;
  baselineEta: number;
  note: string;
  noteKo: string;
}

// Log-odds shift calibrated so the district-distribution average yields the empirical +59.5pp AME
const BETA_COORDINATOR = 2.95;

const DOMAINS: DistrictDomain[] = [
  {
    id: 'campus',
    name: 'Campus',
    nameKo: '캠퍼스',
    baselineEta: -1.45,
    note: 'Facilities, outdoor learning spaces, and sustainability operations.',
    noteKo: '시설, 야외 학습 공간 및 지속가능성 운영 영역.',
  },
  {
    id: 'curriculum',
    name: 'Curriculum',
    nameKo: '커리큘럼',
    baselineEta: -1.2,
    note: 'Standards-aligned environmental literacy across grade bands.',
    noteKo: '학년별 환경 리터러시 교육과정 통합 영역.',
  },
  {
    id: 'community',
    name: 'Community & Culture',
    nameKo: '커뮤니티·문화',
    baselineEta: -1.65,
    note: 'Family partnerships, student leadership, and local stewardship.',
    noteKo: '지역사회 파트너십, 학생 리더십 및 문화 형성 영역.',
  },
  {
    id: 'operations',
    name: 'Operations & Staffing',
    nameKo: '운영·인력',
    baselineEta: -1.55,
    note: 'Cross-district funding, compensation parity, and dedicated roles.',
    noteKo: '교육구 예산 배분, 보상 격차 및 전담 인력 배치 영역.',
  },
];

function sigmoid(x: number): number {
  return 1 / (1 + Math.exp(-x));
}

export default function StaffingAmeLab({ lang: _lang }: Props) {
  const isKo = false;
  const [hasCoordinator, setHasCoordinator] = useState<boolean>(true);
  const [baselineEta, setBaselineEta] = useState<number>(-1.45);
  const [activeDomainId, setActiveDomainId] = useState<string | null>('campus');

  const handleDomainSelect = (domain: DistrictDomain) => {
    setActiveDomainId(domain.id);
    setBaselineEta(domain.baselineEta);
  };

  const { pWithout, pWith, deltaPp, curvePoints, shiftedCurvePoints } = useMemo(() => {
    const p0 = sigmoid(baselineEta);
    const p1 = sigmoid(baselineEta + BETA_COORDINATOR);
    const delta = (p1 - p0) * 100;

    const xs: number[] = [];
    for (let x = -3.5; x <= 1.5; x += 0.2) {
      xs.push(Number(x.toFixed(2)));
    }

    return {
      pWithout: p0,
      pWith: p1,
      deltaPp: delta,
      curvePoints: xs.map((x) => ({ x, y: sigmoid(x) })),
      shiftedCurvePoints: xs.map((x) => ({ x, y: sigmoid(x + BETA_COORDINATOR) })),
    };
  }, [baselineEta]);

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

  return (
    <div className="lab-frame" role="region" aria-label="UC Berkeley Ten Strands Average Marginal Effects explorer">
      <div className="lab-header">
        <div className="lab-header__left">
          <span className="lab-header__eyebrow">LAB // AVERAGE MARGINAL EFFECTS (N = 938)</span>
          <span className="lab-header__title">
            {isKo
              ? 'Whole-System Coordinator 배치에 따른 우수 성과 확률 변화 (+59.5pp AME)'
              : 'Whole-System Coordinator Effect on Superior Literacy Probability'}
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
        {/* Left: Logistic Probability Shift Curve */}
        <div className="lab-pane lab-pane--paper">
          <div className="lab-metrics" aria-live="polite">
            <div className="lab-metric">
              <span className="lab-metric__label">{isKo ? '실증 표본 AME' : 'Empirical AME'}</span>
              <span className="lab-metric__value lab-metric__value--accent">+59.5pp</span>
              <span className="lab-metric__sub">n = 938 CA districts</span>
            </div>
            <div className="lab-metric">
              <span className="lab-metric__label">{isKo ? '현재 선택 확률' : 'Selected State P(Y=1)'}</span>
              <span className="lab-metric__value">
                {((hasCoordinator ? pWith : pWithout) * 100).toFixed(1)}%
              </span>
              <span className="lab-metric__sub">
                {hasCoordinator ? 'With Coordinator' : 'Baseline (No Coord.)'}
              </span>
            </div>
            <div className="lab-metric">
              <span className="lab-metric__label">{isKo ? '반사실적 격차' : 'Local ΔP Shift'}</span>
              <span className="lab-metric__value lab-metric__value--positive">
                +{deltaPp.toFixed(1)}pp
              </span>
              <span className="lab-metric__sub">
                {(pWithout * 100).toFixed(0)}% → {(pWith * 100).toFixed(0)}%
              </span>
            </div>
          </div>

          <div className="lab-svg-wrap">
            <svg
              className="lab-svg"
              viewBox={`0 0 ${width} ${height}`}
              role="img"
              aria-label="Logistic counterfactual probability curves comparing districts with and without a Whole-System Coordinator"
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
                    fontSize="11"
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
              />

              {/* Counterfactual vertical delta bracket at active baselineEta */}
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
                fontSize="11"
                fontFamily="var(--font-mono)"
              >
                Lower Baseline Resources
              </text>
              <text
                x={width - pad.right}
                y={height - 7}
                textAnchor="end"
                fill="var(--color-ink-tertiary)"
                fontSize="11"
                fontFamily="var(--font-mono)"
              >
                Higher Baseline Resources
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

        {/* Right: District Baseline Slider & 4 Domains */}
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
              aria-valuetext={`${baselineEta.toFixed(2)}, probability shift +${deltaPp.toFixed(1)} points`}
              onChange={(e) => {
                setBaselineEta(parseFloat(e.target.value));
                setActiveDomainId(null);
              }}
              className="lab-slider"
            />
          </div>

          <p className="lab-note">
            {isKo
              ? '로지스틱 모델의 한계효과는 교육구 기저 조건(투자·정치 성향·규모)에 따라 달라집니다. 슬라이더나 아래 4개 교육구 영역을 선택해 비선형 확률 이동을 확인하세요.'
              : 'In logistic regression, marginal probability gains depend on district covariates (funding, scale, partisan-lean). Slide η or select one of the 4 analyzed district domains below.'}
          </p>

          <div className="lab-domain-grid" role="group" aria-label={isKo ? '4개 교육구 분석 영역' : '4 California district domains'}>
            {DOMAINS.map((domain) => (
              <button
                key={domain.id}
                type="button"
                className="lab-domain-btn"
                aria-pressed={activeDomainId === domain.id}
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
        <span>EMPIRICAL FINDING: +59.5pp AME · n = 938 CA districts · statsmodels Logit</span>
        <span>
          {isKo
            ? 'COUNTERFACTUAL LOGIT EXPLORER · 실증 AME 기반'
            : 'COUNTERFACTUAL LOGIT EXPLORER · ANCHORED TO EMPIRICAL AME'}
        </span>
      </div>
    </div>
  );
}
