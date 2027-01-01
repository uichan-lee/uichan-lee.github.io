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
    /** Replaces the default "Private · Public Soon" label */
    codeStatus?: string;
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
      'Data-first South Korean agricultural wholesale price intelligence for the Gangneung Sumi potato (20 kg) cohort. Combines a checksum-verified 2024–2026 backfill (1,014 snapshots, 5,273 rows), chronological forecasting baselines (10.03% backtest WAPE, −10.71% MAE vs naive), an unattended GitHub Actions prospective verification loop with immutable SQLite scoring (13.08% live WAPE over 28 forecasts as of December 28, 2026), and a Streamlit simulator for hypothetical purchases.',
    tags: ['Python', 'SQLite', 'Pandas', 'Streamlit', 'GitHub Actions', 'pytest'],
    featured: true,
    metric: {
      value: '10.03%',
      label: 'backtest WAPE (MAE −10.71% vs naive)',
      context: '5-quote rolling mean vs previous-price baseline, 60-quote holdout, 2026-07-25 to 2026-10-10',
    },
    secondaryMetrics: [
      { value: '13.08%', label: 'live WAPE, 28 forecasts to Dec 24, 2026' },
      { value: '323', label: 'automated offline tests' },
    ],
    links: {
      codePrivate: true,
    },
    caseStudy: {
      problem: [
        'South Korean wholesale agricultural auction feeds contain duplicate slips, signed settlement adjustments, missing packaging labels, and irregular trading calendars. Naive price aggregation or unverified backfills silently leak future revisions and corrupt time-series evaluation.',
        'KR Agriculture Market AI enforces strict data-first lineage before modeling: the historical dataset is pinned to a SHA-256 hash, every live raw API page and source row is re-verified against its checksum when state is restored, and live forecasts are scored strictly prospectively against immutable first-actual captures.',
      ],
      architecture: [
        'Built an authenticated aT public-data ingestion pipeline covering 2024-01-01 to 2026-10-10 (1,014 complete calendar-date snapshots, 5,273 source rows) isolating a homogeneous Gangneung Sumi potato 20 kg box cohort (686 positive-price dates).',
        'Implemented four chronological forecasting baselines, an empirical error band for the selected rule, and an offline hypothetical purchasing simulator in Streamlit comparing all-now, split, deferred, and forecast-guided buyer strategies.',
        'Deployed an unattended GitHub Actions collector on a 6-hour schedule (165 runs by December 28, 2026, 150 successful) with private Release state checkpoints, failed-run continuity, SHA-256 manifest verification, and independent Healthchecks.io outage alerting.',
      ],
      outcomes: [
        'Selected five-observation rolling mean achieved MAE 2,492.51 KRW/20 kg box (RMSE 3,089.37, WAPE 10.03%) on the final 60-observation holdout (July 25 to October 10, 2026) — 10.71% lower MAE than the previous-price baseline. A 20-quote mean scored lower still (8.99%), but the selection was kept because switching would tune on the test set.',
        'Accumulated genuine prospective evidence by December 28, 2026: 1,198 repeated date captures, 29 issued forecasts, and 28 immutable first-actual scores (forward MAE 3,195.28 KRW, WAPE 13.08%, 20.74% lower MAE than previous price) without rewriting history. The nominal 90% error band covered 18 of the 28.',
        'Verified by 323 automated offline tests covering leakage prevention, checksum restoration, rollback refusal, and read-only Streamlit dashboard rendering.',
      ],
      takeaways: [
        'Preserving raw response hashes and immutable first-actual scores separates genuine prospective forecasting skill from post-hoc data revisions. The backtest uses revised price history, so the live ledger is the stricter test.',
        'Failing closed on missing checkpoints and pairing GitHub Actions with an external heartbeat prevents silent collector drift.',
      ],
      equation: String.raw`\hat{y}_{t+1} = \frac{1}{5} \sum_{k=0}^{4} y_{t-k}, \qquad \mathrm{WAPE} = \frac{\sum_{i=1}^{N} |y_i - \hat{y}_i|}{\sum_{i=1}^{N} |y_i|} = 10.03\%`,
      equationCaption:
        'Frozen five-observation rolling mean evaluated chronologically on the 60-observation Gangneung Sumi potato (20 kg) holdout.',
      codeSnippet: {
        lang: 'python',
        filename: 'agri_market/research.py',
        code: `def baseline_features(prices: pd.Series) -> pd.DataFrame:
    """Each row predicts its price using strictly earlier reported observations."""
    prior = prices.shift(1)
    return pd.DataFrame(
        {
            "previous_price": prior,
            "seasonal_lag_6": prices.shift(6),
            "rolling_mean_5": prior.rolling(5, min_periods=5).mean(),
            "rolling_mean_20": prior.rolling(20, min_periods=20).mean(),
            "price_std_20": prior.rolling(20, min_periods=20).std(),
        }
    )`,
      },
    },
  },
  {
    slug: 'dd-staffing',
    index: '02',
    title: 'Data Discovery — Staffing Impact Analysis',
    shortTitle: 'Ten Strands AME Study',
    category: 'Statistical Modeling · Policy Research',
    year: '2025',
    role: 'Student Researcher (team of three) · UC Berkeley Data Discovery × Ten Strands',
    summary:
      'UC Berkeley Data Discovery × Ten Strands research. Modeled how environmental staffing relates to environmental literacy scores across California school districts, using ordered probit models and Average Marginal Effects (AME) in Python. Districts with a Whole-System Coordinator had a 59.5 percentage point higher modeled probability of an upper-half overall score. This is an association based on 17 coordinator districts, not a causal estimate.',
    tags: ['Python', 'Pandas', 'statsmodels', 'Scikit-learn', 'Matplotlib'],
    featured: true,
    labId: 'dd-staffing',
    metric: {
      value: '+59.5pp',
      label: 'modeled probability of an upper-half score',
      context: 'Whole-System Coordinator Average Marginal Effect · association, 17 of 937 districts',
    },
    secondaryMetrics: [
      { value: '938', label: 'California school districts' },
      { value: '4', label: 'outcomes modeled: overall + 3 domains' },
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
        'California school districts differ in their capacity for environmental literacy work. The project set out to build a statewide baseline of environmental staffing and to test how five types of staff relate to district initiative scores.',
        'The staffing data is sparse: 112 of 938 districts have any dedicated environmental staff, and only 17 have a Whole-System Coordinator. Salaries arrived as free text, mixing ranges, single values, and links.',
      ],
      architecture: [
        'Built a preprocessing notebook in Python (Pandas, NumPy, Scikit-learn) that joins staffing records to all 938 districts, one-hot encodes locale, and standardizes enrollment and student-need controls. One district with missing controls drops out, leaving 937 in the models.',
        'Estimated ordered probit models in statsmodels for the overall score and three domains (Campus, Curriculum, Community & Culture), then computed Average Marginal Effects (AME) directly on the probability scale rather than reporting opaque probit coefficients.',
        'Parsed salary text with regular expressions and divided each salary by the county living wage, so that pay for five staff types can be compared across counties in Matplotlib and Seaborn charts.',
      ],
      outcomes: [
        'Having a Whole-System Coordinator was associated with a +59.5 percentage point higher modeled probability (AME) of an overall score in the upper half of observed levels, 7.25 or higher out of 20. The underlying probit coefficient is 2.12 (95% CI 1.60 to 2.65).',
        'The coordinator association was positive in all three domains: +42.5pp for Campus, +24.3pp for Curriculum, and +26.9pp for Community & Culture.',
        'Surfaced a pay gap between staff types: 10 of 16 Garden Coordinator salaries fell below the county living wage, compared with none of 16 Whole-System Coordinator salaries, after dropping 12 districts with pay records below the state minimum wage.',
      ],
      takeaways: [
        'Average Marginal Effects translate nonlinear ordinal models into probability differences that both statisticians and policy leaders can read.',
        'With 17 coordinator districts in a cross-sectional sample, a large association is a reason to validate the data further, not evidence that hiring a coordinator raises scores.',
      ],
      equation: String.raw`\widehat{\mathrm{AME}}_j = \frac{1}{N} \sum_{i=1}^{N} \Big[\,\hat{P}(Y_i \ge 7.25 \mid X_{ij} = 1, X_{i,-j}) - \hat{P}(Y_i \ge 7.25 \mid X_{ij} = 0, X_{i,-j})\,\Big] = +59.5\text{pp}`,
      equationCaption:
        'Sample-averaged difference in modeled probability across N = 937 California school districts, holding district covariates fixed. Y is the 20-point overall score.',
      codeSnippet: {
        lang: 'python',
        filename: 'Staffing/scripts/report.ipynb',
        code: `def compute_manual_ame(res, X, var, top_fraction=0.5):
    X1, X0 = X.copy(), X.copy()
    X1[var], X0[var] = 1, 0  # toggle the binary variable

    # Predicted category probabilities
    p1 = res.model.predict(res.params, exog=X1)
    p0 = res.model.predict(res.params, exog=X0)

    # Define 'higher' categories as top half of response levels
    n_cats = p1.shape[1]
    top_start = int(np.floor(n_cats * (1 - top_fraction)))

    # Compute probability of being in top categories
    high_p1 = p1[:, top_start:].sum(axis=1)
    high_p0 = p0[:, top_start:].sum(axis=1)

    # Average marginal effect = mean difference
    ame = np.mean(high_p1 - high_p0)
    return ame`,
      },
    },
  },
  {
    slug: 'career-orchestrator',
    index: '03',
    title: 'AI Career-to-Project Orchestrator',
    shortTitle: 'Career Orchestrator',
    category: 'LLM Application · Full-Stack',
    year: '2026',
    role: 'Co-Developer · Two-Person Team',
    summary:
      'Two-person prototype that compares a pasted resume with a job description. A LangGraph graph runs a Resume Analysis agent with two LangChain parsing tools, each returning keywords validated by Pydantic v2 schemas. A FastAPI backend and React (TypeScript) frontend are built around a 0–100 match score and a list of missing keywords. The project-planning stage is defined as output schemas only.',
    tags: ['LangGraph', 'LangChain', 'FastAPI', 'React', 'Docker', 'Pydantic'],
    featured: true,
    metric: {
      value: '2 Parsers',
      label: 'LangChain tools with typed outputs',
      context: 'Job description + resume → technical keywords',
    },
    secondaryMetrics: [
      { value: 'Pydantic v2', label: 'strict structured outputs' },
      { value: 'Docker', label: 'image for the FastAPI backend' },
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
        'Built a LangGraph StateGraph with one node, a Resume Analysis agent that calls two LangChain tools: one extracts technical keywords from a job description and tags each as required, preferred, responsibility, or context; the other extracts technical keywords from a resume.',
        'Bound both tools to Pydantic v2 models that reject unknown fields, lowercase and de-duplicate keywords, and keep the strongest category when a job description repeats a keyword. The planned project stage has schemas too: exactly two distinct project plans, each with up to seven daily entries.',
        'The FastAPI /analyze endpoint calls the two tools directly rather than through the graph, then weights required keywords at 70% and preferred keywords at 30%. The backend has a Dockerfile and Compose service; the React (TypeScript) frontend runs separately on Vite.',
      ],
      outcomes: [
        'Produced a LangGraph graph definition, two parsing tools, a scoring endpoint, and a form for pasting a resume and labeled job-description sections. Project generation, keyword normalization, and the user review step are listed as TODO in the README.',
        'Defined the 0–100 score as a fixed weighted rule in code, so the same extracted keywords always give the same result.',
      ],
      takeaways: [
        'Asking the model for the source sentence behind each keyword makes an extracted skill easier to check than a bare list.',
        'Pydantic schemas validate model output, but the call between the API and a tool needs its own test: a changed argument type was enough to break the endpoint.',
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
      'Daily Korean/US equity briefing pipeline that computes a reproducible directional rating for 31 Korean tickers from five weighted, normalized features — LLMs score individual news articles but never set the rating. Ran unattended through GitHub Actions from August 2026 until it was suspended on October 26, 2026, backed by 1,867 automated tests and evaluation criteria registered before data collection.',
    tags: ['Python', 'LLM', 'pykrx', 'litellm', 'GitHub Actions', 'Pandas'],
    featured: false,
    labId: 'market-briefing',
    metric: {
      value: '1,867',
      label: 'automated tests',
      context: 'Offline suite at the October 2026 suspension',
    },
    secondaryMetrics: [
      { value: '81', label: 'briefings published, Aug–Oct 2026' },
      { value: '31', label: 'Korean tickers rated by fixed rules' },
    ],
    links: {
      // The repository is private, so a public link would return 404
      codePrivate: true,
      codeStatus: 'Private Repository',
    },
    caseStudy: {
      problem: [
        'LLM-generated market summaries routinely drift when asked to synthesize macro indicators, price action, and headlines into a single directional call. Slight prompt phrasing shifts or headline salience can flip an entire outlook without an auditable mathematical trail.',
        'Market Briefing separates statistical signal aggregation from language understanding: numerical market features are normalized against each ticker’s own history and combined via explicit weights, while LLM output is kept out of the rating.',
      ],
      architecture: [
        'Ingestion modules pull daily Korean and US equity series (including KRX market data via pykrx) alongside structured news feeds. Five features enter the composite linear score: foreign and institutional net buying, sector-relative strength, short balance, and a price-to-book band. The first four are 252-session rolling z-scores; the band is a three-year percentile.',
        'Through litellm, a language model scores each news article on five bounded dimensions, such as relevance and polarity. The resulting news polarity feature is computed and archived but held at zero weight, so it does not affect the rating. The rating itself is emitted deterministically on a seven-point scale from fixed thresholds.',
        'GitHub Actions ran the morning and evening briefings and committed each report and its data to the repository. Missing inputs are named in the report, and a ticker with less than half of its feature weight available is forced to hold.',
      ],
      outcomes: [
        '1,867 automated tests guard data-ingestion edge cases, missing-session alignment, rejection of invalid LLM output, and deterministic rating reproducibility.',
        'Published 81 briefings between August 3 and October 23, 2026, with a gap in September. All three workflows have been disabled since October 26, 2026.',
        'Cleared the four pre-registered two-week criteria, which test the measurement layer rather than the signal. Three LLMs scoring the same 300 article–ticker pairs agreed on polarity with Spearman correlations of 0.81 to 0.88.',
        'The three-month comparison with KODEX 200 buy-and-hold was not completed: operation stopped before its November 13 reading date, so no performance result is claimed.',
      ],
      takeaways: [
        'Keeping LLM output out of the rating until its weight can be justified leaves every published call traceable to arithmetic on market data.',
        'Pre-registering evaluation horizons and benchmarks up front turns a side project into a disciplined empirical experiment.',
      ],
      equation: String.raw`S_t = \frac{1}{c_t} \sum_{k \in P_t} w_k \, z_{k,t}, \qquad c_t = \frac{\sum_{k \in P_t} |w_k|}{\sum_{k} |w_k|}, \qquad z_{k,t} = \frac{x_{k,t} - \mu_{k,t}}{\sigma_{k,t}}`,
      equationCaption:
        'Deterministic composite score over the features available that day (P), rescaled by weight coverage c. Means and deviations use the prior 252 sessions; the price-to-book band enters as a scaled percentile instead of a z-score.',
      codeSnippet: {
        lang: 'python',
        filename: 'src/report/rating.py',
        code: `def rate(
    ticker: str,
    z_scores: Mapping[str, float | None],
    config: Mapping[str, object],
) -> RatingResult:
    # ...
    coverage = present_weight / total_weight
    # ...
    # Renormalize over the features that are present, so a partially-covered
    # ticker is scored on the same scale as a fully-covered one.
    raw = sum(c.value for c in contributions)
    score = raw / coverage
    # ...
    low_confidence = coverage < min_coverage - _COVERAGE_TOLERANCE
    rating = Rating.HOLD if low_confidence else _bucket(score, cut_points)`,
      },
    },
  },
  {
    slug: 'agent-to-agent',
    index: 'A2',
    title: 'Agent-to-Agent (A2A) Communication',
    shortTitle: 'A2A Communication',
    category: 'Distributed Multi-Agent Systems',
    year: '2025',
    role: 'Solo Developer',
    summary:
      'Homework-helper demo of the Agent-to-Agent (A2A) protocol. A Google ADK parent agent delegates questions to two remote agents: a LangGraph agent behind a FastAPI server and a second ADK agent. Each remote agent publishes an Agent Card that tells the client where to send JSON-RPC 2.0 messages over HTTP.',
    tags: ['Google ADK', 'LangGraph', 'JSON-RPC 2.0', 'FastAPI', 'A2A'],
    featured: false,
    labId: 'a2a-flow',
    metric: {
      value: 'JSON-RPC 2.0',
      label: 'hybrid A2A transport layer',
      context: 'Google ADK ↔ LangGraph over HTTP',
    },
    secondaryMetrics: [
      { value: 'Agent Card', label: 'endpoint and transport discovery' },
      { value: '2 Frameworks', label: 'Google ADK + LangGraph bridge' },
    ],
    links: {
      code: 'https://github.com/uichan-lee/agent-to-agent',
    },
    caseStudy: {
      problem: [
        'Agents built with different SDKs do not share a calling convention. Wiring a LangGraph agent directly into a Google ADK agent ties both to one process and one set of message types.',
        'The A2A protocol defines a framework-agnostic wire contract: a parent agent reads a remote agent’s card at runtime and sends it messages over HTTP.',
      ],
      architecture: [
        'Exposed Agent Card JSON endpoints (`/.well-known/agent-card.json`) advertising each remote agent’s identity, input/output modalities, skills, and message URL.',
        'Implemented a FastAPI server that accepts the ADK client’s JSON-RPC 2.0 `message/send` request at `POST /messages`, runs a single-node LangGraph graph on GPT-4o, and returns one agent message.',
        'Exposed the second remote agent with ADK’s `to_a2a()`, then registered both as `RemoteA2aAgent` sub-agents of `StudentHelperAgent`, so the parent delegates to either framework the same way.',
      ],
      outcomes: [
        'Connected a Google ADK parent agent to a LangGraph agent over HTTP JSON-RPC 2.0, with no LangGraph code in the parent.',
        'The parent stores only each remote agent’s name, description, and card URL; the message endpoint and transport come from the Agent Card at runtime.',
      ],
      takeaways: [
        'Treating an agent as a network service lets its internals use any framework, as long as the card and the message format follow the protocol.',
        'Writing one A2A server by hand and generating the other with `to_a2a()` shows what the SDK normally hides: the card, the request envelope, and the reply shape.',
      ],
      codeSnippet: {
        lang: 'python',
        filename: 'langraph_agent/server.py',
        code: `@app.post("/messages")
async def handle_message(req: Request):
    body = await req.json()
    messages = body.get("params").get("message").get("parts")
    messages.reverse()
    message_text = ""
    for message in messages:
        text = message.get("text")
        message_text += f"{text}\\n"
    response = run_graph(message_text)`,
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
    role: 'Solo Developer',
    summary:
      'Collaborative scheduling platform with real-time synchronization. Uses Firebase Realtime Database to sync saved availability and group chat across open clients. Shows group availability by layering each member’s profile color on shared 30-minute time blocks. Integrated Firebase Auth for email/password and Google sign-in.',
    tags: ['React', 'Firebase', 'Firebase Auth', 'MUI'],
    featured: false,
    metric: {
      value: 'Live',
      label: 'real-time collaborative sync',
      context: 'Firebase Realtime DB + OAuth',
    },
    secondaryMetrics: [
      { value: '30 min', label: 'shared availability blocks, 09:00–24:00' },
      { value: 'OAuth', label: 'Google sign-in via Firebase Auth' },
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
        'Engineered client state synchronization on Firebase Realtime Database so saved availability updates propagate across connected browsers without a refresh.',
        'Rendered each shared time block as stacked color layers: every available member adds a layer in their profile color, offset by 10px, so overlapping availability shows as multiple colors.',
        'Handled accounts with Firebase Auth (email/password and Google sign-in) and redirected signed-out visitors to login, in a React + MUI interface.',
      ],
      outcomes: [
        'Shipped and hosted a live web application at ricky-calendar.web.app with multi-client synchronization.',
        'Covers the scheduling flow end to end: join codes, shared time blocks, group chat, and a confirm step that writes the final event to each member’s personal calendar.',
      ],
      takeaways: [
        'Storing each member’s color inside every time block keeps rendering simple, but a color change must then be rewritten across all of that member’s groups.',
        'Keeping edits in a local draft until Save lets a member mark several time blocks before the group sees them.',
      ],
    },
  },
];

export const FEATURED_PROJECTS = PROJECTS.filter((p) => p.featured);
export const OTHER_PROJECTS = PROJECTS.filter((p) => !p.featured);

export function getProjectBySlug(slug: string): Project | undefined {
  return PROJECTS.find((p) => p.slug === slug);
}
