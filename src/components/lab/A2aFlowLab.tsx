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
    method: 'GET /.well-known/agent-card.json',
    direction: 'adk-to-card',
    status: 'DISCOVERY',
    summary:
      'The first time StudentHelperAgent hands a question to PhilosophyHelperAgent, ADK’s RemoteA2aAgent fetches the Agent Card from port 8002.',
    summaryKo:
      'StudentHelperAgent가 PhilosophyHelperAgent에 처음 질문을 넘길 때 ADK의 RemoteA2aAgent가 8002 포트에서 Agent Card를 가져옵니다.',
    payload: `GET /.well-known/agent-card.json HTTP/1.1
Host: 127.0.0.1:8002`,
  },
  {
    id: '02',
    shortLabel: 'Card',
    method: '200 OK · AgentCard',
    direction: 'card-to-adk',
    status: 'RESOLVED',
    summary:
      'The FastAPI server returns its Agent Card. The ADK client takes the message URL and the JSON-RPC transport from it.',
    summaryKo:
      'FastAPI 서버가 Agent Card를 반환하고, ADK 클라이언트는 여기서 메시지 URL과 JSON-RPC 전송 방식을 읽습니다.',
    payload: `{
  "capabilities": {},
  "defaultInputModes": ["text/plain"],
  "defaultOutputModes": ["text/plain"],
  "description": "An agent that can help students with their philosophy homework",
  "name": "PhilosophyHelperAgent",
  "preferredTransport": "JSONRPC",
  "protocolVersion": "0.3.0",
  "skills": [
    {
      "description": "An agent that can help students with their philosophy homework",
      "id": "PhilosophyHelperAgent",
      "name": "model",
      "tags": ["llm"]
    }
  ],
  "supportsAuthenticatedExtendedCard": false,
  "url": "http://localhost:8002/messages",
  "version": "0.0.1"
}`,
  },
  {
    id: '03',
    shortLabel: 'Send',
    method: 'POST /messages · message/send',
    direction: 'adk-to-lg',
    status: 'SENT',
    summary:
      'RemoteA2aAgent posts a blocking JSON-RPC 2.0 message/send request. ADK appends its own handoff notes as extra text parts after the question.',
    summaryKo:
      'RemoteA2aAgent가 JSON-RPC 2.0 message/send 요청을 보내며, ADK는 질문 뒤에 핸드오프 기록을 텍스트 파트로 덧붙입니다.',
    payload: `{
  "id": "<uuid4>",
  "jsonrpc": "2.0",
  "method": "message/send",
  "params": {
    "configuration": {
      "acceptedOutputModes": [],
      "blocking": true
    },
    "message": {
      "kind": "message",
      "messageId": "<uuid4>",
      "parts": [
        { "kind": "text", "text": "What is the categorical imperative?" },
        { "kind": "text", "text": "[StudentHelperAgent] called tool \`transfer_to_agent\` with parameters: {'agent_name': 'PhilosophyHelperAgent'}" },
        { "kind": "text", "text": "For context:" },
        { "kind": "text", "text": "[StudentHelperAgent] \`transfer_to_agent\` tool returned result: {'result': None}" },
        { "kind": "text", "text": "For context:" }
      ],
      "role": "user"
    }
  }
}`,
  },
  {
    id: '04',
    shortLabel: 'Graph',
    method: 'graph.invoke · START → llm → END',
    direction: 'lg-internal',
    status: 'RUNNING',
    summary:
      'The server reverses the parts so the question comes last, joins them into one user message, and runs a single-node LangGraph graph that calls GPT-4o.',
    summaryKo:
      '서버가 파트 순서를 뒤집어 질문을 마지막에 두고 하나의 사용자 메시지로 합친 뒤, GPT-4o를 호출하는 단일 노드 LangGraph 그래프를 실행합니다.',
    payload: `# langraph_agent/server.py
messages = body.get("params").get("message").get("parts")
messages.reverse()
message_text = ""
for message in messages:
    text = message.get("text")
    message_text += f"{text}\\n"
response = run_graph(message_text)

# langraph_agent/graph.py
graph_builder.add_node("llm", call_model)
graph_builder.add_edge(START, "llm")
graph_builder.add_edge("llm", END)`,
  },
  {
    id: '05',
    shortLabel: 'Reply',
    method: '200 OK · Message',
    direction: 'lg-to-adk',
    status: 'REPLIED',
    summary:
      'The reply is one agent message with a single text part. RemoteA2aAgent converts it into an ADK event in the parent conversation.',
    summaryKo:
      '응답은 텍스트 파트 하나를 담은 에이전트 메시지이며, RemoteA2aAgent가 이를 상위 대화의 ADK 이벤트로 변환합니다.',
    payload: `{
  "id": "message_1",
  "jsonrpc": "2.0",
  "result": {
    "kind": "message",
    "message_id": "239827493847289374",
    "role": "agent",
    "parts": [
      { "kind": "text", "text": "<GPT-4o answer>" }
    ]
  }
}`,
  },
];

/** Node offsets and edge paths; the nodes themselves are drawn at their wide-layout coordinates. */
const WIDE_LAYOUT = {
  viewBox: '0 0 460 198',
  host: undefined,
  card: undefined,
  agent: undefined,
  hostToCard: 'M 140 78 L 274 38',
  cardToHost: 'M 278 56 L 144 92',
  hostToAgent: 'M 140 112 L 274 138',
  agentToHost: 'M 278 160 L 144 128',
};

const NARROW_LAYOUT = {
  viewBox: '0 0 344 200',
  host: 'translate(94 -56)',
  card: 'translate(-275 108)',
  agent: 'translate(-103 10)',
  hostToCard: 'M 128 80 L 84 118',
  cardToHost: 'M 108 122 L 152 84',
  hostToAgent: 'M 216 80 L 260 118',
  agentToHost: 'M 236 122 L 192 84',
};

export default function A2aFlowLab({ lang: _lang }: Props) {
  const isKo = false;
  const [stepIndex, setStepIndex] = useState<number>(0);
  const [playing, setPlaying] = useState<boolean>(false);
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);
  const [narrow, setNarrow] = useState<boolean>(false);
  const layout = narrow ? NARROW_LAYOUT : WIDE_LAYOUT;

  // Phones get a stacked diagram: the wide one would be cut off or too small to read.
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 36rem)');
    const update = () => setNarrow(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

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
              ? 'Google ADK → LangGraph · Agent Card 탐색과 JSON-RPC 2.0'
              : 'Google ADK → LangGraph · Agent Card Discovery & JSON-RPC 2.0'}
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
              aria-pressed={playing}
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
              className="lab-svg lab-svg--fit"
              viewBox={layout.viewBox}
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
              <g transform={layout.host}>
                <rect
                  x="16"
                  y="62"
                  width="124"
                  height="74"
                  fill={isAdkActive ? 'var(--color-accent-subtle)' : 'var(--color-bg-subtle)'}
                  stroke={isAdkActive ? 'var(--chart-1)' : 'var(--color-rule-strong)'}
                  strokeWidth={isAdkActive ? 1.75 : 1}
                />
                <text x="26" y="83" fill="var(--color-ink-tertiary)" fontSize="8.5" fontFamily="var(--font-mono)">
                  HOST ORCHESTRATOR
                </text>
                <text x="26" y="102" fill="var(--color-ink)" fontSize="12" fontWeight="600" fontFamily="var(--font-sans)">
                  Google ADK
                </text>
                <text x="26" y="121" fill="var(--color-ink-secondary)" fontSize="9" fontFamily="var(--font-mono)">
                  RemoteA2aAgent
                </text>
              </g>

              {/* Node 2: Agent Card Endpoint (top right) */}
              <g transform={layout.card}>
                <rect
                  x="278"
                  y="14"
                  width="166"
                  height="64"
                  fill={isCardActive ? 'var(--chart-2-fill)' : 'var(--color-bg-subtle)'}
                  stroke={isCardActive ? 'var(--chart-2)' : 'var(--color-rule-strong)'}
                  strokeWidth={isCardActive ? 1.75 : 1}
                />
                <text x="288" y="33" fill="var(--color-ink-tertiary)" fontSize="8.5" fontFamily="var(--font-mono)">
                  DISCOVERY ENDPOINT
                </text>
                <text x="288" y="51" fill="var(--color-ink)" fontSize="11.5" fontWeight="600" fontFamily="var(--font-sans)">
                  Agent Card JSON
                </text>
                <text x="288" y="67" fill="var(--color-ink-secondary)" fontSize="8.8" fontFamily="var(--font-mono)">
                  /.well-known/agent-card.json
                </text>
              </g>

              {/* Node 3: LangGraph agent behind FastAPI (bottom right) */}
              <g transform={layout.agent}>
                <rect
                  x="278"
                  y="112"
                  width="166"
                  height="72"
                  fill={isLgActive ? 'var(--color-accent-subtle)' : 'var(--color-bg-subtle)'}
                  stroke={isLgActive ? 'var(--chart-1)' : 'var(--color-rule-strong)'}
                  strokeWidth={isLgActive ? 1.75 : 1}
                />
                <text x="288" y="131" fill="var(--color-ink-tertiary)" fontSize="8.5" fontFamily="var(--font-mono)">
                  FASTAPI SERVER · PORT 8002
                </text>
                <text x="288" y="149" fill="var(--color-ink)" fontSize="11.5" fontWeight="600" fontFamily="var(--font-sans)">
                  PhilosophyHelperAgent
                </text>
                <text x="288" y="167" fill="var(--color-ink-secondary)" fontSize="8.8" fontFamily="var(--font-mono)">
                  {step.direction === 'lg-internal' ? '● LangGraph running' : 'POST /messages · JSON-RPC'}
                </text>
              </g>

              {/* Edge: ADK -> Agent Card */}
              <path
                d={layout.hostToCard}
                fill="none"
                stroke={step.direction === 'adk-to-card' ? 'var(--chart-1)' : 'var(--color-rule-strong)'}
                strokeWidth={step.direction === 'adk-to-card' ? 2 : 1}
                markerEnd={step.direction === 'adk-to-card' ? 'url(#a2a-arrow-c1)' : 'url(#a2a-arrow-muted)'}
              />

              {/* Edge: Agent Card -> ADK */}
              <path
                d={layout.cardToHost}
                fill="none"
                stroke={step.direction === 'card-to-adk' ? 'var(--chart-2)' : 'var(--color-rule-strong)'}
                strokeWidth={step.direction === 'card-to-adk' ? 2 : 1}
                strokeDasharray="3 3"
                markerEnd={step.direction === 'card-to-adk' ? 'url(#a2a-arrow-c2)' : 'url(#a2a-arrow-muted)'}
              />

              {/* Edge: ADK -> LangGraph */}
              <path
                d={layout.hostToAgent}
                fill="none"
                stroke={step.direction === 'adk-to-lg' ? 'var(--chart-1)' : 'var(--color-rule-strong)'}
                strokeWidth={step.direction === 'adk-to-lg' ? 2 : 1}
                markerEnd={step.direction === 'adk-to-lg' ? 'url(#a2a-arrow-c1)' : 'url(#a2a-arrow-muted)'}
              />

              {/* Edge: LangGraph -> ADK */}
              <path
                d={layout.agentToHost}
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

        {/* Right: payload for the selected step */}
        <div className="lab-pane">
          <div className="lab-metrics">
            <div className="lab-metric">
              <span className="lab-metric__label">{isKo ? '현재 단계' : 'Call'}</span>
              <span className="lab-metric__value" style={{ fontSize: '0.84rem' }}>
                {step.method}
              </span>
            </div>
            <div className="lab-metric">
              <span className="lab-metric__label">{isKo ? '단계' : 'Stage'}</span>
              <span className="lab-metric__value lab-metric__value--accent" style={{ fontSize: '0.84rem' }}>
                {step.status}
              </span>
            </div>
          </div>

          <pre className="lab-code-box" role="region" tabIndex={0} aria-label="Payload or code for the selected step">
            <code>{step.payload}</code>
          </pre>
        </div>
      </div>

      <div className="lab-footer">
        <span>PROTOCOL: JSON-RPC 2.0 over HTTP · FastAPI · Google ADK × LangGraph</span>
        <span>
          {isKo
            ? 'INTERACTIVE PROTOCOL TRACE · 예시 질문'
            : 'INTERACTIVE PROTOCOL TRACE · SAMPLE QUESTION'}
        </span>
      </div>
    </div>
  );
}
