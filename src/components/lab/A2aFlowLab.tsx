import { useEffect, useState } from 'react';
import type { Locale } from '@/i18n';
import '@/components/lab/lab.css';

interface Props {
  lang: Locale;
}

interface TraceStep {
  id: string;
  shortLabel: string;
  method: string;
  direction: 'adk-to-card' | 'card-to-adk' | 'adk-to-lg' | 'lg-internal' | 'lg-to-adk';
  status: string;
  summary: string;
  summaryKo: string;
  payload: string;
}

const STEPS: TraceStep[] = [
  {
    id: '01',
    shortLabel: 'Discover',
    method: 'GET /.well-known/agent.json',
    direction: 'adk-to-card',
    status: 'DISCOVERY',
    summary: 'Google ADK host queries the remote Agent Card endpoint to inspect advertised skills and auth contract.',
    summaryKo: 'Google ADK 호스트가 원격 Agent Card 엔드포인트를 조회해 사용 가능한 스킬과 스키마를 동적으로 탐색합니다.',
    payload: `GET /.well-known/agent.json HTTP/1.1
Host: worker.a2a.internal:8001
Accept: application/json

// Discovering remote LangGraph capabilities...`,
  },
  {
    id: '02',
    shortLabel: 'Card',
    method: '200 OK · AgentCard',
    direction: 'card-to-adk',
    status: 'REGISTERED',
    summary: 'Remote service returns its Agent Card JSON, exposing structured skills without hardcoding SDK bindings.',
    summaryKo: '원격 서비스가 Agent Card JSON을 반환해 별도의 SDK 결합 없이 도구를 런타임에 등록합니다.',
    payload: `{
  "name": "LangGraph Analytics Worker",
  "url": "https://worker.a2a/rpc",
  "protocol": "JSON-RPC 2.0",
  "capabilities": {
    "streaming": false,
    "stateful": true
  },
  "skills": [{ "id": "district-synthesis" }]
}`,
  },
  {
    id: '03',
    shortLabel: 'Send',
    method: 'POST /rpc · tasks/send',
    direction: 'adk-to-lg',
    status: 'DISPATCHED',
    summary: 'ADK orchestrator dispatches a JSON-RPC 2.0 task envelope over HTTP to the FastAPI gateway.',
    summaryKo: 'ADK 오케스트레이터가 FastAPI 게이트웨이로 JSON-RPC 2.0 형식의 tasks/send 요청을 전송합니다.',
    payload: `{
  "jsonrpc": "2.0",
  "id": "req-042",
  "method": "tasks/send",
  "params": {
    "id": "task-9f31",
    "message": {
      "role": "user",
      "parts": [{ "text": "Compute AME summary" }]
    }
  }
}`,
  },
  {
    id: '04',
    shortLabel: 'Graph',
    method: 'StateGraph · Working',
    direction: 'lg-internal',
    status: 'WORKING',
    summary: 'Remote LangGraph worker executes stateful tool nodes and validates structured output before returning.',
    summaryKo: '원격 LangGraph 워커가 상태 기반 노드 그래프를 실행하고 구조화 스키마 검증을 수행합니다.',
    payload: `{
  "taskId": "task-9f31",
  "runtime": "LangGraph StateGraph",
  "nodes": [
    "parse_query",
    "run_model",
    "validate_schema"
  ],
  "state": "working"
}`,
  },
  {
    id: '05',
    shortLabel: 'Result',
    method: '200 OK · Artifact',
    direction: 'lg-to-adk',
    status: 'COMPLETED',
    summary: 'Typed JSON-RPC 2.0 result artifact flows back to the ADK host for synthesis in the parent conversation.',
    summaryKo: '검증된 JSON-RPC 2.0 결과 아티팩트가 ADK 호스트로 반환되어 상위 워크플로에 통합됩니다.',
    payload: `{
  "jsonrpc": "2.0",
  "id": "req-042",
  "result": {
    "id": "task-9f31",
    "status": { "state": "completed" },
    "artifacts": [
      { "name": "summary", "mime": "application/json" }
    ]
  }
}`,
  },
];

export default function A2aFlowLab({ lang: _lang }: Props) {
  const isKo = false;
  const [stepIndex, setStepIndex] = useState<number>(0);
  const [playing, setPlaying] = useState<boolean>(false);
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => {
      setReducedMotion(e.matches);
      if (e.matches) setPlaying(false);
    };
    mq.addEventListener?.('change', handler);
    return () => mq.removeEventListener?.('change', handler);
  }, []);

  useEffect(() => {
    if (!playing || reducedMotion) return;
    const timer = window.setInterval(() => {
      setStepIndex((prev) => (prev + 1) % STEPS.length);
    }, 2400);
    return () => window.clearInterval(timer);
  }, [playing, reducedMotion]);

  const step = STEPS[stepIndex];

  const isAdkActive =
    step.direction === 'adk-to-card' ||
    step.direction === 'card-to-adk' ||
    step.direction === 'adk-to-lg' ||
    step.direction === 'lg-to-adk';
  const isCardActive = step.direction === 'adk-to-card' || step.direction === 'card-to-adk';
  const isLgActive =
    step.direction === 'adk-to-lg' ||
    step.direction === 'lg-internal' ||
    step.direction === 'lg-to-adk';

  return (
    <div className="lab-frame" role="region" aria-label="A2A Google ADK to LangGraph protocol trace">
      <div className="lab-header">
        <div className="lab-header__left">
          <span className="lab-header__eyebrow">LAB // A2A HYBRID PROTOCOL TRACE</span>
          <span className="lab-header__title">
            {isKo
              ? 'Google ADK ↔ LangGraph · HTTP JSON-RPC 2.0 & Agent Card 탐색 흐름'
              : 'Google ADK ↔ LangGraph · Agent Card Discovery & JSON-RPC 2.0'}
          </span>
        </div>

        <div className="lab-presets">
          <button
            type="button"
            className="lab-pill"
            onClick={() => {
              setPlaying(false);
              setStepIndex((prev) => (prev - 1 + STEPS.length) % STEPS.length);
            }}
          >
            ← {isKo ? '이전' : 'Prev'}
          </button>
          <button
            type="button"
            className="lab-pill"
            onClick={() => {
              setPlaying(false);
              setStepIndex((prev) => (prev + 1) % STEPS.length);
            }}
          >
            {isKo ? '다음' : 'Next'} →
          </button>
          {!reducedMotion && (
            <button
              type="button"
              className="lab-pill"
              onClick={() => setPlaying((p) => !p)}
            >
              {playing ? (isKo ? '일시정지' : 'Pause') : isKo ? '자동 재생' : 'Auto-step'}
            </button>
          )}
        </div>
      </div>

      <div className="lab-body lab-body--balanced">
        {/* Left: SVG Topology & Step Strip */}
        <div className="lab-pane lab-pane--paper">
          <div className="lab-step-list" role="group" aria-label="Protocol sequence steps">
            {STEPS.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                className="lab-step-btn"
                aria-label={`Step ${s.id}: ${s.shortLabel}`}
                aria-current={idx === stepIndex ? 'step' : undefined}
                onClick={() => {
                  setPlaying(false);
                  setStepIndex(idx);
                }}
              >
                <span className="lab-step-btn__num">{s.id}</span>
                <span className="lab-step-btn__label">{s.shortLabel}</span>
              </button>
            ))}
          </div>

          <div className="lab-svg-wrap">
            <svg
              className="lab-svg lab-svg--scroll"
              viewBox="0 0 460 198"
              role="img"
              aria-label={`Protocol diagram highlighting step ${step.id}: ${step.method}`}
            >
              <defs>
                <marker id="a2a-arrow-c1" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--chart-1)" />
                </marker>
                <marker id="a2a-arrow-c2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--chart-2)" />
                </marker>
                <marker id="a2a-arrow-muted" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--color-rule-strong)" />
                </marker>
              </defs>

              {/* Node 1: Google ADK Host */}
              <g>
                <rect
                  x="16"
                  y="62"
                  width="124"
                  height="74"
                  fill={isAdkActive ? 'var(--color-accent-subtle)' : 'var(--color-bg-subtle)'}
                  stroke={isAdkActive ? 'var(--chart-1)' : 'var(--color-rule-strong)'}
                  strokeWidth={isAdkActive ? 1.75 : 1}
                />
                <text x="26" y="83" fill="var(--color-ink-tertiary)" fontSize="9.5" fontFamily="var(--font-mono)">
                  HOST ORCHESTRATOR
                </text>
                <text x="26" y="102" fill="var(--color-ink)" fontSize="12" fontWeight="600" fontFamily="var(--font-sans)">
                  Google ADK
                </text>
                <text x="26" y="121" fill="var(--color-ink-secondary)" fontSize="9.5" fontFamily="var(--font-mono)">
                  HTTP Client
                </text>
              </g>

              {/* Node 2: Agent Card Endpoint (top right) */}
              <g>
                <rect
                  x="278"
                  y="14"
                  width="166"
                  height="64"
                  fill={isCardActive ? 'var(--chart-2-fill)' : 'var(--color-bg-subtle)'}
                  stroke={isCardActive ? 'var(--chart-2)' : 'var(--color-rule-strong)'}
                  strokeWidth={isCardActive ? 1.75 : 1}
                />
                <text x="288" y="33" fill="var(--color-ink-tertiary)" fontSize="9.5" fontFamily="var(--font-mono)">
                  DISCOVERY ENDPOINT
                </text>
                <text x="288" y="51" fill="var(--color-ink)" fontSize="11.5" fontWeight="600" fontFamily="var(--font-sans)">
                  Agent Card JSON
                </text>
                <text x="288" y="67" fill="var(--color-ink-secondary)" fontSize="9.4" fontFamily="var(--font-mono)">
                  /.well-known/agent.json
                </text>
              </g>

              {/* Node 3: LangGraph Worker (bottom right) */}
              <g>
                <rect
                  x="278"
                  y="112"
                  width="166"
                  height="72"
                  fill={isLgActive ? 'var(--color-accent-subtle)' : 'var(--color-bg-subtle)'}
                  stroke={isLgActive ? 'var(--chart-1)' : 'var(--color-rule-strong)'}
                  strokeWidth={isLgActive ? 1.75 : 1}
                />
                <text x="288" y="131" fill="var(--color-ink-tertiary)" fontSize="9.5" fontFamily="var(--font-mono)">
                  REMOTE FASTAPI WORKER
                </text>
                <text x="288" y="149" fill="var(--color-ink)" fontSize="11.5" fontWeight="600" fontFamily="var(--font-sans)">
                  LangGraph Worker
                </text>
                <text x="288" y="167" fill="var(--color-ink-secondary)" fontSize="9.4" fontFamily="var(--font-mono)">
                  {step.direction === 'lg-internal' ? '● StateGraph active' : 'POST /rpc (JSON-RPC 2.0)'}
                </text>
              </g>

              {/* Edge: ADK -> Agent Card */}
              <path
                d="M 140 78 L 274 38"
                fill="none"
                stroke={step.direction === 'adk-to-card' ? 'var(--chart-1)' : 'var(--color-rule-strong)'}
                strokeWidth={step.direction === 'adk-to-card' ? 2 : 1}
                markerEnd={step.direction === 'adk-to-card' ? 'url(#a2a-arrow-c1)' : 'url(#a2a-arrow-muted)'}
              />

              {/* Edge: Agent Card -> ADK */}
              <path
                d="M 278 56 L 144 92"
                fill="none"
                stroke={step.direction === 'card-to-adk' ? 'var(--chart-2)' : 'var(--color-rule-strong)'}
                strokeWidth={step.direction === 'card-to-adk' ? 2 : 1}
                strokeDasharray="3 3"
                markerEnd={step.direction === 'card-to-adk' ? 'url(#a2a-arrow-c2)' : 'url(#a2a-arrow-muted)'}
              />

              {/* Edge: ADK -> LangGraph */}
              <path
                d="M 140 112 L 274 138"
                fill="none"
                stroke={step.direction === 'adk-to-lg' ? 'var(--chart-1)' : 'var(--color-rule-strong)'}
                strokeWidth={step.direction === 'adk-to-lg' ? 2 : 1}
                markerEnd={step.direction === 'adk-to-lg' ? 'url(#a2a-arrow-c1)' : 'url(#a2a-arrow-muted)'}
              />

              {/* Edge: LangGraph -> ADK */}
              <path
                d="M 278 160 L 144 128"
                fill="none"
                stroke={step.direction === 'lg-to-adk' ? 'var(--chart-2)' : 'var(--color-rule-strong)'}
                strokeWidth={step.direction === 'lg-to-adk' ? 2 : 1}
                strokeDasharray="3 3"
                markerEnd={step.direction === 'lg-to-adk' ? 'url(#a2a-arrow-c2)' : 'url(#a2a-arrow-muted)'}
              />
            </svg>
          </div>

          <p className="lab-note" aria-live="polite">
            <strong style={{ color: 'var(--color-ink)' }}>
              [{step.id} · {step.status}]
            </strong>{' '}
            {isKo ? step.summaryKo : step.summary}
          </p>
        </div>

        {/* Right: Live JSON-RPC 2.0 Wire Inspector */}
        <div className="lab-pane">
          <div className="lab-metrics">
            <div className="lab-metric">
              <span className="lab-metric__label">{isKo ? '현재 메시지' : 'Wire Method'}</span>
              <span className="lab-metric__value" style={{ fontSize: '0.84rem' }}>
                {step.method}
              </span>
            </div>
            <div className="lab-metric">
              <span className="lab-metric__label">{isKo ? '상태' : 'State'}</span>
              <span className="lab-metric__value lab-metric__value--accent" style={{ fontSize: '0.84rem' }}>
                {step.status}
              </span>
            </div>
          </div>

          <pre className="lab-code-box" tabIndex={0} role="region" aria-label="JSON-RPC 2.0 wire payload">
            <code>{step.payload}</code>
          </pre>
        </div>
      </div>

      <div className="lab-footer">
        <span>PROTOCOL: JSON-RPC 2.0 over HTTP · FastAPI · Google ADK × LangGraph</span>
        <span>
          {isKo
            ? 'INTERACTIVE PROTOCOL TRACE · 단계별 페이로드 검사'
            : 'INTERACTIVE PROTOCOL TRACE · WIRE INSPECTOR'}
        </span>
      </div>
    </div>
  );
}
