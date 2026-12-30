export type LabId = 'market-briefing' | 'dd-staffing' | 'a2a-flow';

export interface ProjectMetric {
  value: string;
  label: string;
  context?: string;
}

export interface ProjectCodeSnippet {
  lang: 'python' | 'json' | 'typescript';
  filename: string;
  code: string;
}

export interface ProjectCaseStudy {
  problem: string[];
  architecture: string[];
  outcomes: string[];
  takeaways: string[];
  equation?: string;
  equationCaption?: string;
  codeSnippet?: ProjectCodeSnippet;
}

export interface ProjectPoster {
  image: string;
  thumb: string;
  pdf: string;
  alt: string;
  width: number;
  height: number;
  caption?: string;
}

export interface Project {
  slug: string;
  index: string;
  title: string;
  shortTitle: string;
  category: string;
  year: string;
  role: string;
  summary: string;
  tags: string[];
  featured: boolean;
  labId?: LabId;
  poster?: ProjectPoster;
  metric: ProjectMetric;
  secondaryMetrics: ProjectMetric[];
  links: {
    code?: string;
    codePrivate?: boolean;
    demo?: string;
    demoLabel?: string;
  };
  caseStudy: ProjectCaseStudy;
}

export const PROJECTS: Project[] = [
  {
    slug: 'kr-agriculture-market-ai',
    index: '01',
    title: 'KR Agriculture Market AI',
    shortTitle: 'KR Agriculture Market AI',
    category: 'Time-Series Forecasting · Data Engineering',
    year: '2026',
    role: 'Sole Author & Data/ML Engineer',
    summary:
      'Data-first South Korean agricultural wholesale price intelligence for the Gangneung Sumi potato (20 kg) cohort. Combines a checksum-verified 2024–2026 backfill (1,014 snapshots, 5,273 rows), chronological forecasting baselines (10.03% test WAPE, −10.71% MAE vs naive), an unattended GitHub Actions prospective verification loop with immutable SQLite scoring, and a Streamlit purchasing simulator.',
    tags: ['Python', 'SQLite', 'Pandas', 'Streamlit', 'GitHub Actions', 'pytest'],
    featured: true,
    metric: {
      value: '10.03%',
      label: 'test WAPE (MAE −10.71%)',
      context: '5-quote rolling mean vs naive baseline on 60-obs holdout',
    },
    secondaryMetrics: [
      { value: '304', label: 'automated offline tests' },
      { value: '18', label: 'immutable forward scores' },
    ],
    links: {
      codePrivate: true,
    },
    caseStudy: {
      problem: [
        'South Korean wholesale agricultural auction feeds contain duplicate slips, signed settlement adjustments, missing packaging labels, and irregular trading calendars. Naive price aggregation or unverified backfills silently leak future revisions and corrupt time-series evaluation.',
        'KR Agriculture Market AI enforces strict data-first lineage before modeling: every raw API page, native numeric string, and SQLite ledger row is checksum-verified, and live forecasts are scored strictly prospectively against immutable first-actual captures.',
      ],
      architecture: [
        'Built an authenticated aT public-data ingestion pipeline covering 2024-01-01 to 2026-10-10 (1,014 complete calendar-date snapshots, 5,273 source rows) isolating a homogeneous Gangneung Sumi potato 20 kg box cohort (686 positive-price dates).',
        'Implemented four chronological forecasting baselines with empirical error bands and an offline hypothetical purchasing simulator in Streamlit comparing all-now, split, deferred, and forecast-guided buyer strategies.',
        'Deployed an unattended GitHub Actions collector running every 6 hours (108+ runs) with private Release state checkpoints, failed-run continuity, SHA-256 manifest verification, and independent Healthchecks.io outage alerting.',
      ],
      outcomes: [
        'Selected five-observation rolling mean achieved MAE 2,492.51 KRW/20 kg box (RMSE 3,089.37, WAPE 10.03%) on the final 60-observation holdout — 10.71% lower MAE than the previous-price baseline.',
        'Accumulated genuine prospective evidence: 876 repeated date captures, 19 issued forecasts, and 18 immutable first-actual scores (forward MAE 3,035.09 KRW, WAPE 11.99%) without rewriting history.',
        'Verified by 304 automated offline tests covering leakage prevention, checksum restoration, rollback refusal, and read-only Streamlit dashboard rendering.',
      ],
      takeaways: [
        'Preserving raw response hashes and immutable first-actual scores separates genuine prospective forecasting skill from post-hoc data revisions.',
        'Failing closed on missing checkpoints and pairing GitHub Actions with an external heartbeat prevents silent collector drift.',
      ],
      equation: String.raw`\hat{y}_{t+1} = \frac{1}{5} \sum_{k=0}^{4} y_{t-k}, \qquad \mathrm{WAPE} = \frac{\sum_{i=1}^{N} |y_i - \hat{y}_i|}{\sum_{i=1}^{N} |y_i|} = 10.03\%`,
      equationCaption:
        'Frozen five-observation rolling mean evaluated chronologically on the 60-observation Gangneung Sumi potato (20 kg) holdout.',
      codeSnippet: {
        lang: 'python',
        filename: 'agri_market/evaluation.py',
        code: `def score_forward_forecast(
    issued_pred: float,
    first_actual: float,
    prev_actual: float,
) -> dict[str, float]:
    """Score an immutable prospective forecast against its first captured actual."""
    abs_err = abs(first_actual - issued_pred)
    naive_err = abs(first_actual - prev_actual)
    return {
        "abs_error_krw": abs_err,
        "naive_error_krw": naive_err,
        "improvement_krw": naive_err - abs_err,
    }`,
      },
    },
  },
  {
    slug: 'dd-staffing',
    index: '02',
    title: 'Data Discovery — Staffing Impact Analysis',
    shortTitle: 'Ten Strands AME Study',
    category: 'Causal & Statistical Modeling · Policy Research',
    year: '2025',
    role: 'Student Researcher · UC Berkeley Data Discovery × Ten Strands',
    summary:
      'UC Berkeley Data Discovery × Ten Strands research. Quantified the impact of staffing on environmental literacy using Average Marginal Effects (AME) in Python. Discovered Whole-System Coordinators increase superior performance probability by 59.5 percentage points. Built preprocessing pipeline for 938 CA school districts.',
    tags: ['Python', 'Pandas', 'statsmodels', 'Scikit-learn', 'Matplotlib'],
    featured: true,
    labId: 'dd-staffing',
    metric: {
      value: '+59.5pp',
      label: 'effect on superior performance',
      context: 'Whole-System Coordinator Average Marginal Effect',
    },
    secondaryMetrics: [
      { value: '938', label: 'California school districts' },
      { value: '4', label: 'district domains analyzed' },
    ],
    links: {
      code: 'https://github.com/uichan-lee/dd-staffing',
      demo: '/assets/dd-staffing-poster.pdf',
      demoLabel: 'Research Poster (PDF)',
    },
    poster: {
      image: '/assets/dd-staffing-poster.webp',
      thumb: '/assets/dd-staffing-poster-500.webp',
      pdf: '/assets/dd-staffing-poster.pdf',
      alt: 'Research poster: Does Human Capital Matter? Analysis of the Impact of Dedicated Staff on Environmental and Climate Action in Schools',
      width: 960,
      height: 1440,
      caption: 'Poster · 24×36 PDF',
    },
    caseStudy: {
      problem: [
        'California school districts invest unevenly in environmental literacy initiatives, yet policy partners lacked rigorous district-level evidence quantifying whether dedicated cross-district coordination roles materially improve performance outcomes.',
        'Raw administrative and survey records across 938 California school districts exhibited heterogeneous missingness, categorical sparsity, and structural covariates across district size, funding, and partisan lean.',
      ],
      architecture: [
        'Built a reproducible preprocessing pipeline in Python (Pandas, NumPy, Scikit-learn) handling missing-value imputation, feature alignment, and one-hot encoding across all 938 districts to preserve longitudinal integrity.',
        'Estimated logistic regression specifications in statsmodels and computed Average Marginal Effects (AME) directly on the probability scale rather than reporting opaque log-odds ratios.',
        'Paired inferential modeling with Matplotlib exploratory visualizations contrasting partisan-lean distributions, investment patterns, and compensation disparities across four district domains.',
      ],
      outcomes: [
        'Quantified that appointing a Whole-System Coordinator increases the predicted probability of achieving superior environmental literacy performance by +59.5 percentage points (AME).',
        'Delivered a clean, audited 938-district analytical dataset ready for ongoing Ten Strands longitudinal tracking.',
        'Surfaced systematic compensation and investment disparities across 4 district domains to guide stakeholder resource allocation.',
      ],
      takeaways: [
        'Average Marginal Effects translate nonlinear generalized linear models into decision-ready probability shifts that both statisticians and policy leaders can verify.',
        'Careful imputation and domain-aware categorical encoding are prerequisites before interpreting policy covariates.',
      ],
      equation: String.raw`\widehat{\mathrm{AME}}_j = \frac{1}{N} \sum_{i=1}^{N} \Big[\,\hat{P}(Y_i = 1 \mid X_{ij} = 1, X_{i,-j}) - \hat{P}(Y_i = 1 \mid X_{ij} = 0, X_{i,-j})\,\Big] = +59.5\text{pp}`,
      equationCaption:
        'Sample-averaged discrete probability shift across N = 938 California school districts holding district covariates fixed.',
      codeSnippet: {
        lang: 'python',
        filename: 'modeling/ame_logit.py',
        code: `import statsmodels.api as sm

# Fit logistic regression on preprocessed 938-district matrix
logit_model = sm.Logit(y_superior, sm.add_constant(X_districts)).fit(disp=False)

# Average Marginal Effects on probability scale (at="overall")
ame = logit_model.get_margeff(at="overall")
print(ame.summary())`,
      },
    },
  },
  {
    slug: 'career-orchestrator',
    index: '03',
    title: 'AI Career-to-Project Orchestrator',
    shortTitle: 'Career Orchestrator',
    category: 'Multi-Agent Application · Full-Stack',
    year: '2025',
    role: 'Full-Stack & Multi-Agent Engineer',
    summary:
      'Multi-Agent System that acts as an automated career consultant. Architected a stateful LangGraph workflow with distinct Resume Analysis and Project Ideation agents. Implemented Pydantic v2 schemas for structured output validation. Full-stack: Dockerized FastAPI backend + React (TypeScript) frontend.',
    tags: ['LangGraph', 'LangChain', 'FastAPI', 'React', 'Docker', 'Pydantic'],
    featured: true,
    metric: {
      value: '2-Stage',
      label: 'stateful LangGraph workflow',
      context: 'Resume Analysis → Project Ideation',
    },
    secondaryMetrics: [
      { value: 'Pydantic v2', label: 'strict structured outputs' },
      { value: 'Docker', label: 'FastAPI + React TypeScript stack' },
    ],
    links: {
      code: 'https://github.com/crunchy-child/AI-Career-to-Project-Orchestrator',
    },
    caseStudy: {
      problem: [
        'Candidates targeting technical roles struggle to translate gaps on their resumes into concrete, portfolio-grade project roadmaps rather than generic advice.',
        'Single-prompt LLM wrappers tend to hallucinate mismatched skills or emit unparseable prose that breaks downstream UI rendering.',
      ],
      architecture: [
        'Designed a stateful LangGraph workflow splitting responsibilities across a dedicated Resume Analysis agent (extracting verified competencies and skill gaps) and a Project Ideation agent (proposing scoped engineering projects aligned to target roles).',
        'Enforced strict Pydantic v2 models across every node transition so malformed model generations are caught and validated before reaching the frontend.',
        'Containerized the FastAPI backend alongside a typed React (TypeScript) interface via Docker for reproducible local and cloud deployments.',
      ],
      outcomes: [
        'Delivered a reproducible full-stack multi-agent consultant turning uploaded resume context into validated, structured project blueprints.',
        'Eliminated brittle regex parsing on the client by guaranteeing schema-valid JSON payloads end to end.',
      ],
      takeaways: [
        'Splitting analysis and synthesis into explicit graph states markedly improves specificity over monolithic prompting.',
        'Strict Pydantic v2 contracts bridge probabilistic LLM nodes and deterministic TypeScript UIs cleanly.',
      ],
    },
  },
  {
    slug: 'market-briefing',
    index: 'A1',
    title: 'Market Briefing',
    shortTitle: 'Market Briefing',
    category: 'Quantitative Pipeline · LLM Systems',
    year: '2026',
    role: 'Sole Author & Systems Engineer',
    summary:
      'Daily Korean/US equity briefing pipeline that computes a reproducible directional rating from weighted feature z-scores — LLMs only classify individual news articles, never the rating itself. Runs unattended twice daily via GitHub Actions, backed by 719 automated tests and a pre-registered 3-month evaluation against KODEX 200 buy-and-hold.',
    tags: ['Python', 'LLM', 'pykrx', 'litellm', 'GitHub Actions', 'Pandas'],
    featured: false,
    labId: 'market-briefing',
    metric: {
      value: '719',
      label: 'automated tests',
      context: 'Deterministic scoring & pipeline invariants',
    },
    secondaryMetrics: [
      { value: '2×/day', label: 'unattended GitHub Actions runs' },
      { value: '3-mo', label: 'pre-registered eval vs KODEX 200' },
    ],
    links: {
      code: 'https://github.com/uichan-lee/market-briefing',
    },
    caseStudy: {
      problem: [
        'LLM-generated market summaries routinely drift when asked to synthesize macro indicators, price action, and headlines into a single directional call. Slight prompt phrasing shifts or headline salience can flip an entire outlook without an auditable mathematical trail.',
        'Market Briefing separates statistical signal aggregation from language understanding: numerical market features are standardized into rolling z-scores and combined via explicit weights, while LLMs are restricted strictly to article-level classification.',
      ],
      architecture: [
        'Ingestion modules pull daily Korean and US equity series (including KRX market data via pykrx) alongside structured news feeds. Each numerical indicator is normalized into a rolling feature z-score before entering the composite linear score.',
        'Through litellm, language models classify individual news articles into bounded structured signals rather than producing unconstrained narrative ratings. The composite directional state is emitted deterministically from fixed thresholds.',
        'GitHub Actions orchestrates unattended twice-daily execution, artifact logging, and strict CI verification across 719 automated unit, schema, and regression tests.',
      ],
      outcomes: [
        '719 automated tests guard data-ingestion edge cases, missing-session alignment, LLM schema fallbacks, and deterministic rating reproducibility.',
        'Pipeline executes unattended twice daily via GitHub Actions with full run logs and versioned evaluation records.',
        'Evaluated under a pre-registered 3-month out-of-sample protocol benchmarked against KODEX 200 buy-and-hold to eliminate hindsight cherry-picking.',
      ],
      takeaways: [
        'Constraining LLMs to bounded leaf-node classification preserves full auditability and lets traditional statistical diagnostics govern the decision boundary.',
        'Pre-registering evaluation horizons and benchmarks up front turns a side project into a disciplined empirical experiment.',
      ],
      equation: String.raw`Z_t = \sum_{k=1}^{K} w_k \, z_{k,t}, \qquad \sum_{k=1}^{K} w_k = 1, \qquad z_{k,t} = \frac{x_{k,t} - \mu_{k,t}}{\sigma_{k,t}}`,
      equationCaption:
        'Deterministic composite signal: each numerical feature and bounded article-level sentiment aggregate is standardized before linear weighting.',
      codeSnippet: {
        lang: 'python',
        filename: 'scoring/composite.py',
        code: `def compute_directional_rating(
    z_scores: dict[str, float],
    weights: dict[str, float],
    threshold: float = 0.60,
) -> tuple[float, str]:
    """Deterministic weighted z-score rating — LLMs never emit the rating directly."""
    total_w = sum(weights.values())
    composite = sum((weights[k] / total_w) * z_scores[k] for k in weights)
    if composite >= threshold:
        return composite, "BULLISH"
    if composite <= -threshold:
        return composite, "BEARISH"
    return composite, "NEUTRAL"`,
      },
    },
  },
  {
    slug: 'agent-to-agent',
    index: 'A2',
    title: 'Agent-to-Agent (A2A) Communication Framework',
    shortTitle: 'A2A Protocol Framework',
    category: 'Distributed Multi-Agent Systems',
    year: '2025',
    role: 'Systems Architect & Developer',
    summary:
      'Distributed protocol enabling autonomous agents to discover and collaborate. Integrated Google ADK and LangGraph in a hybrid ecosystem. Designed JSON-RPC 2.0 communication layer over HTTP for microservices-style orchestration. Implemented Agent Card JSON endpoints for dynamic tool discovery.',
    tags: ['Google ADK', 'LangGraph', 'JSON-RPC 2.0', 'FastAPI', 'A2A'],
    featured: false,
    labId: 'a2a-flow',
    metric: {
      value: 'JSON-RPC 2.0',
      label: 'hybrid A2A transport layer',
      context: 'Google ADK ↔ LangGraph over HTTP',
    },
    secondaryMetrics: [
      { value: 'Agent Card', label: 'dynamic capability discovery' },
      { value: '2 Frameworks', label: 'Google ADK + LangGraph bridge' },
    ],
    links: {
      code: 'https://github.com/uichan-lee/agent-to-agent',
    },
    caseStudy: {
      problem: [
        'Production agent ecosystems rarely standardize on a single orchestration SDK. Teams mixing Google ADK hosts with specialized LangGraph workers quickly hit tight coupling when tool contracts and message envelopes are hardcoded.',
        'Autonomous delegation requires a framework-agnostic wire contract so an orchestrator can discover remote capabilities at runtime and dispatch typed tasks over standard HTTP microservices.',
      ],
      architecture: [
        'Exposed standardized Agent Card JSON endpoints (`/.well-known/agent.json`) advertising each remote agent’s identity, input/output modalities, and callable skills for dynamic discovery.',
        'Implemented a FastAPI JSON-RPC 2.0 transport layer over HTTP bridging Google ADK host orchestrators with remote LangGraph stateful workers.',
        'Separated task dispatch (`tasks/send`), intermediate execution state tracking, and structured artifact return so heterogeneous agent frameworks interoperate without sharing Python runtimes.',
      ],
      outcomes: [
        'Demonstrated end-to-end cross-framework delegation between Google ADK and LangGraph agents over HTTP JSON-RPC 2.0.',
        'Replaced hardcoded tool wiring with runtime Agent Card inspection, enabling modular microservice-style agent scaling.',
      ],
      takeaways: [
        'Treating agents as discoverable network services with explicit JSON-RPC schemas eliminates brittle SDK lock-in.',
        'Protocol boundaries make multi-agent execution inspectable, testable, and independently deployable.',
      ],
      codeSnippet: {
        lang: 'json',
        filename: 'protocol/tasks_send.json',
        code: `{
  "jsonrpc": "2.0",
  "id": "req-042",
  "method": "tasks/send",
  "params": {
    "id": "task-9f31",
    "message": {
      "role": "user",
      "parts": [{ "type": "text", "text": "Synthesize district staffing metrics" }]
    }
  }
}`,
      },
    },
  },
  {
    slug: 'gradient-calendar',
    index: 'A3',
    title: 'Gradient Calendar',
    shortTitle: 'Gradient Calendar',
    category: 'Real-Time Collaborative Web App',
    year: '2024',
    role: 'Frontend & Realtime Systems Developer',
    summary:
      'Collaborative scheduling platform with real-time synchronization. Engineered using Firebase Realtime Database for instant event syncing across clients. Designed a color-gradient overlap algorithm to visualize group availability. Integrated Firebase Auth (OAuth) for secure session management.',
    tags: ['React', 'Firebase', 'Firebase Auth', 'MUI'],
    featured: false,
    metric: {
      value: 'Live',
      label: 'real-time collaborative sync',
      context: 'Firebase Realtime DB + OAuth',
    },
    secondaryMetrics: [
      { value: 'Gradient', label: 'visual overlap availability algorithm' },
      { value: 'OAuth', label: 'Firebase Auth session security' },
    ],
    links: {
      code: 'https://github.com/uichan-lee/gradient-calendar',
      demo: 'https://ricky-calendar.web.app',
      demoLabel: 'Visit Website',
    },
    caseStudy: {
      problem: [
        'Group scheduling tools frequently force users to compare dense grids of binary checkboxes or bounce between disconnected calendars without immediate visual clarity on peak overlap windows.',
      ],
      architecture: [
        'Engineered client state synchronization on Firebase Realtime Database so participant availability updates propagate instantaneously across connected browsers.',
        'Implemented a color-gradient overlap algorithm that encodes participant density directly onto shared time blocks, making optimal meeting slots immediately legible at a glance.',
        'Secured user sessions and group spaces using Firebase Auth (OAuth) paired with a responsive React + MUI interface.',
      ],
      outcomes: [
        'Shipped and hosted a live production web application at ricky-calendar.web.app with instant multi-client synchronization.',
        'Reduced visual friction in comparing multi-person schedules through continuous overlap gradients.',
      ],
      takeaways: [
        'Visual encodings (density gradients) outperform raw tabular checklists for rapid group consensus.',
        'Real-time listener hygiene is critical to keep collaborative UIs snappy and predictable.',
      ],
    },
  },
];

export const FEATURED_PROJECTS = PROJECTS.filter((p) => p.featured);
export const OTHER_PROJECTS = PROJECTS.filter((p) => !p.featured);

export function getProjectBySlug(slug: string): Project | undefined {
  return PROJECTS.find((p) => p.slug === slug);
}
