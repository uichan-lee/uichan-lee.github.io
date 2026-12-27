---
title: "Algorithmic Fairness, Institutional Ethics & AI Justice"
summary: "An analytical reference covering sociotechnical fairness, panoptic surveillance, automated welfare systems, the collapse of notice-and-consent/IRB frameworks, Contextual Integrity, Informed Refusal, critiques of Effective Altruism and corporate AI ethics, and structural AI justice."
date: "2026-05-01"
category: "data-society"
legacySlug: "ethics-algorithmic-fairness-ai-justice"
sourceCourse: "DATA C104"
sources:
  - course: "DATA C104"
    term: "Spring 2026"
    chapters:
      - "Week 4: Sociotechnical Fairness & Surveillance"
      - "Final Synthesis: HCE Toolkit & AI Justice"
lang: "en"
---

When statistical models move from describing populations to governing access to schools, housing, welfare, policing, and clinical trials, debates over "accuracy" stop capturing the core political stakes. Synthesizing Week 4 and the final analytical arc of UC Berkeley's DATA C104 (*Human Contexts and Ethics of Data*), this reference connects sociotechnical fairness and panoptic discipline to the failure of legacy research ethics, alternative governance frameworks, and critiques of contemporary Silicon Valley AI ethics.

## 1. Beyond Fairness-as-Accuracy: Automated Decision-Making

High-stakes **automated decision-making (ADM)** systems—such as the UK's **Ofqual** A-level grading algorithm, which penalized students at historically lower-performing schools, or **COMPAS / PredPol** in criminal justice—can satisfy formal statistical criteria while reproducing structural hierarchy. Evaluating ADM solely through *fairness-as-accuracy* misses three deeper mechanisms:

1. **Contested definitions**: Fairness is sociotechnical and political, not a single mathematical objective. Optimizing one parity metric trades off against others and leaves untouched the underlying institution dispensing penalties or scarce aid.
2. **Performativity & feedback loops**: Trained on historical *arrests* (a policing proxy) rather than actual crime rates, predictive policing dispatches more officers to already over-policed neighborhoods, generating new arrests that feed back to validate the model's initial prediction—a self-fulfilling prophecy.
3. **Foreclosure of agency**: Agency—an individual's or collective's capacity to act within social constraints—contracts sharply when opaque risk scores become mandatory bureaucratic gates.

### Case Study: The Allegheny Algorithm (Eubanks, 2018)

Virginia Eubanks (*Automating Inequality*) documents how the **Allegheny Family Screening Tool (AFST)** scores child-welfare calls to prioritize investigations of abuse and neglect. Because it draws heavily on public administrative records (Medicaid, housing, mental-health services), **low-income families appear disproportionately "high risk"** simply because poverty leaves a denser digital trail—whereas affluent households purchase private care invisibly. To receive public support, vulnerable parents must submit to heightened risk of child removal. As Eubanks argues, ADM builds a *"digital poorhouse"*:

> *"Automated decision-making shatters the social safety net, criminalizes the poor, intensifies discrimination, and compromises our deepest national values. It reframes shared social decisions about who we are and who we want to be into systems engineering problems."* (Eubanks, p. 12)

## 2. Surveillance, Discipline & Scopic Vulnerability

Beyond misallocation, ADM operates as a sorting apparatus grounded in **Bentham's Panopticon (1791)**—an architectural blueprint where perimeter cells face inward toward a central watchtower whose occupant remains unseen. Analyzing this design in *Discipline and Punish* (1975), Michel Foucault showed how **asymmetrical visibility** transforms power from episodic physical force into **self-discipline**: unable to verify whether they are watched at any moment, subjects internalize the observer's gaze and police themselves through hierarchical observation and normalizing judgment.

Digital **dataveillance** generalizes panoptic asymmetry across welfare offices, workplaces, credit bureaus, and city streets—producing what Ruha Benjamin calls **scopic vulnerability**: marginalized populations simultaneously left *unseen* by social investments yet *hyper-visible* to policing and risk scoring. Community resistance, such as the **Stop LAPD Spying Coalition** contesting predictive policing, practices **strategic invisibility**—refusing collection rather than demanding marginally "fairer" surveillance cameras.

## 3. Why Legacy Research Ethics Failed Big Data

Modern human-subjects protections emerged from institutional atrocities, notably the **Tuskegee Syphilis Study**, where researchers deceived and withheld penicillin from Black men. The **Belmont Report (1979)** and **Institutional Review Boards (IRBs)** institutionalized **informed consent** as the primary safeguard—assuming autonomous individuals could evaluate risks, understand study goals, and opt out without penalty.

In data-intensive computing, that individual-transactional model degraded into bureaucratic checkboxes incapable of governing scale, reuse, or collective harm:

| Failure Mode | Landmark Case | Why Informed Consent / IRBs Broke Down |
| :--- | :--- | :--- |
| **Fiction of Terms-of-Service Consent** | **2014 PNAS Facebook Emotional Contagion Experiment** | News feeds of **700,000 users** were manipulated toward positive or negative posts to measure emotional spread. Bypassing traditional IRB review, defenders equated routine A/B testing and binary ToS click-throughs ("accept or be excluded") with consent—offering no understanding of goals, risks, or penalty-free opt-out. |
| **Infinite Downstream Reuse & Collective Harm** | **Pima Indian Diabetes Dataset (PIDD)** | Clinical records extracted from the Akimel O'odham (Pima) people—carrying colonial history and painful *"clinical labor"*—were archived in the UCI ML Repository and downloaded endlessly as a generic benchmark. Consent addressed only *individual* harm at *collection time*, ignoring decades of decontextualized reuse and community sovereignty. |

## 4. Alternative Frameworks: Contextual Integrity, Refusal & Robust Science

Because notice-and-consent collapses under platform asymmetry and secondary data markets, scholars advance three stronger analytical and institutional frameworks.

### A. Contextual Integrity (Nissenbaum & Malkin)

Helen Nissenbaum (and Nathan Malkin) redefines privacy not as *secrecy* ("public vs. private") but as the **appropriate flow of information** conforming to entrenched social norms within a specific context. Every flow is audited across five parameters:

1. **Data type** (what information moves—e.g., medical history, crisis messages)
2. **Data subject** (whom it concerns—e.g., patient, caller)
3. **Data sender** (who transmits it)
4. **Data recipient** (who receives it—e.g., physician vs. commercial vendor)
5. **Transmission principle** (the normative constraint governing flow—e.g., strict medical confidentiality)

Violating *any* parameter breaches **Contextual Integrity (CI)** regardless of fine-print Terms of Service:

- **1990s Havasupai blood samples**: Tribe members donated blood to Arizona State University researchers expecting *type-2 diabetes* research; secondary studies on schizophrenia, inbreeding, and evolutionary migration violated the transmission principle and recipient norms.
- **Crisis Text Line / Loris.ai**: Sharing intimate, acute-crisis conversations with a for-profit customer-service AI spinout violated the expectations of a suicide-support context, even where privacy policies nominally permitted sharing.

### B. Informed Refusal & Clinical Labor (Radin & Simpson)

Countering Silicon Valley's extraction trope (*"data is the new oil"* / *"information wants to be free"*), **Joanna Radin** highlights the **invisible clinical labor**—pain, vulnerability, and colonial histories—embedded inside "raw" medical datasets like PIDD. Drawing on **Audra Simpson**, **informed refusal** recognizes marginalized and Indigenous communities' *sovereign right to say no* to research extraction. Enacting this principle, the **Gila River Indian Community** adopted tribal ordinances tightly restricting external researchers—shifting governance from individual opt-in consent to collective self-determination.

### C. Socially Robust Scientific Knowledge (Collins & Pinch)

Science is not infallible dogma; Harry Collins and Trevor Pinch characterize it as a powerful yet clumsy **"Golem"** shaped by normal-science paradigms (Kuhn), trial, and error. When government experts project false certainty and dismiss situated local expertise, both trust and accuracy fail. Following Chernobyl fallout in the UK, official scientists mispredicted how quickly radioactive cesium would clear from **Cumbrian sheep farms** because they applied lowland clay-soil models to upland peat soil—ignoring local farmers' ecological knowledge until livelihoods were devastated. **Socially robust knowledge** emerges from open, co-produced scrutiny that respects practitioners outside the laboratory.

## 5. Planetary Extraction & Invisible Labor (Crawford, 2021)

Countering immaterial metaphors of "the cloud" and "autonomous intelligence," Kate Crawford insists AI is **neither artificial nor intelligent**: it is an extractive global industry tied to mineral mining, water- and energy-intensive compute centers, planetary logistics (e.g., **Amazon Echo** supply chains), and systematically hidden human work.

Modern generative AI depends on **invisible labor**: content-moderation and RLHF annotation performed by precarious workers—most famously **Kenyan clickworkers paid under \$2/hour** to read and filter violent, traumatic text for ChatGPT safety training. Hiding that labor sustains the polished narrative of "magical," self-acting disruption while externalizing psychological and ecological costs onto the Global South.

## 6. Critiquing Silicon Valley AI Ethics

As public backlash mounted against biased models and surveillance products, tech firms rolled out voluntary ethical manifestos, alignment teams, and philanthropic agendas. Four critiques explain why corporate frameworks routinely fail to produce justice:

### A. Amia Srinivasan's Critique of Effective Altruism

**Effective Altruism (EA)**—deeply influential across Silicon Valley—seeks to maximize "the most good" mathematically (e.g., via Quality-Adjusted Life Years, **QALYs**) from an impersonal *"Point of View of the Universe."* Srinivasan diagnoses EA as a **fundamentally conservative ideology**: it leaves intact the capitalist and imperial structures producing global poverty, reframing morality as a comfortable optimization/investment problem for billionaires while dismissing qualitative human loyalties and attachments as "arbitrary." Carried to its extreme (**longtermism / X-risk**), EA logic diverts billions toward speculative future "robot apocalypses" at the expense of living communities facing immediate material harm—serving a **narrative** that captures regulatory imagination.

### B. Value Alignment & "Claude's Constitution"

Corporate AI safety centers on **Value Alignment**—steering models to reflect "human preferences"—exemplified by **Constitutional AI ("Claude's Constitution")**, where an AI critiques and revises outputs against written principles. While technically pragmatic for curbing overt harms, critics flag two structural deficits: (1) it narrows ethics to an engineering puzzle (preventing catastrophic outputs) rather than debating what constitutes a *good society*, and (2) corporate constitutions lack democratic legitimacy—they are private mission statements accountable to shareholders rather than affected publics.

### C. Luke Munn: "The Uselessness of AI Ethics"

Surveying the proliferation of corporate AI principles, Luke Munn deems them **useless** across three dimensions:

- **Meaningless**: Core terms (*fairness*, *transparency*, *accountability*) remain vague, contested, and undefined.
- **Isolated**: Drafted inside abstract whitepapers divorced from incentive structures, sprint deadlines, and extractive business models.
- **Toothless**: Lacking statutory enforcement, independent auditing, or binding liability.

Such principles function as **ethics-washing**—absorbing public outrage while deflecting binding regulation. (Winner similarly warns that the mushy corporate buzzword **"values"** substitutes comfortably for hard political conflict over power and authority.)

### D. Evgeny Morozov: Ecological Reason & Democratic AI

Tracing modern AI back to Cold War **instrumental reason**—focused obsessively on prediction, efficiency, and command-and-control—Evgeny Morozov critiques market-driven techno-optimism (the *"Efficiency Lobby"*) and calls instead for **ecological reason** and **eolithism**: open-ended, adaptive, playful, and democratically governed technological experimentation oriented toward human flourishing rather than centralized optimization.

## 7. Synthesis: Key Theorists & Analytical Playbook

| Theorist | Core Concept | Central Claim | Anchor Case |
| :--- | :--- | :--- | :--- |
| **Langdon Winner** | Artifacts have politics; emptiness of "values" | Technical design embodies enduring power and authority; "values" obscures political conflict | Robert Moses's Long Island overpasses |
| **Michel Foucault** | Biopower & Panopticism | Asymmetrical visibility induces internalized self-discipline | Bentham's Panopticon (1791) |
| **Bowker & Star** | Classification & Torque | Categories valorize some views, silence others, and twist non-conforming lives | Apartheid Population Registration Act |
| **Ruha Benjamin** | New Jim Code; Scopic vulnerability | Oppressed groups are invisible to care yet hyper-visible to surveillance | Kodak Shirley cards; Stop LAPD Spying |
| **Virginia Eubanks** | Digital poorhouse | ADM automates poverty governance as "systems engineering" | Allegheny (AFST) & VI-SPDAT |
| **Helen Nissenbaum** | Contextual Integrity | Privacy is appropriate information flow across 5 contextual parameters | Havasupai blood; Crisis Text Line / Loris.ai |
| **Joanna Radin** | Clinical labor & Informed refusal | Data embodies marginalized labor; communities hold the right to refuse | Pima Indian Diabetes Dataset (PIDD) |
| **Collins & Pinch** | Socially robust knowledge | Science is a fallible "Golem" requiring local lay expertise | Cumbrian sheep farmers (Chernobyl) |
| **Kate Crawford** | Planetary costs & Invisible labor | AI is materially extractive and dependent on hidden low-wage workers | Kenyan clickworkers (<\$2/hr); Amazon Echo |
| **Amia Srinivasan** | Critique of Effective Altruism | Calculative ethics protects structural status quo & prioritizes X-risk | Silicon Valley AI X-risk philanthropy |
| **Luke Munn** | Uselessness of AI ethics | Voluntary principles are meaningless, isolated, toothless ethics-washing | Corporate AI principles vs. AI justice |
| **Evgeny Morozov** | Ecological reason & Eolithism | Replace Cold War instrumental optimization with democratic, open-ended AI | Techno-optimism / Efficiency Lobby critique |

> [!EXAMPLE] End-to-End Case Analysis Blueprint (HCE Toolkit)
> When auditing any data system or regulating AI deployment, move systematically across four layers:
> 1. **Diagnose power & structure**: Trace who built the system, what counts as classification input, whose labor or bodies generated the dataset (*invisible labor*, *clinical labor*), and how predictions performatively reshape reality (*feedback loops*, *panoptic self-discipline*).
> 2. **Audit legacy safeguards**: Show why click-through consent, ToS, and collection-time IRBs fail under scale, secondary reuse, and asymmetric bargaining power (Facebook Emotional Contagion; PIDD).
> 3. **Apply relational alternatives**: Test information flows against the 5 parameters of **Contextual Integrity**, honor collective **Informed Refusal**, and integrate situated domain knowledge (*socially robust science*).
> 4. **Pivot from ethics to justice**: Reject voluntary "Value Alignment," X-risk distractions, and toothless ethics-washing—shifting focus to enforceable **AI Justice** that redistributes power and dismantles the structural inequalities algorithmic systems amplify.
