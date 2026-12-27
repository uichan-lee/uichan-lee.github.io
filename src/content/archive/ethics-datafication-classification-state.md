---
title: "Datafication, Classification & State Legibility"
summary: "A theoretical synthesis of technological politics (Winner), representational classification and apartheid torque (Bowker & Star), coded exposure (Benjamin), administrative legibility (Scott), the eugenic origins of statistics (Clayton), and relational global development critiques (Brooks)."
date: "2026-02-06"
category: "data-society"
legacySlug: "ethics-datafication-classification-state"
attachmentDir: "data-c104"
sourceCourse: "DATA C104"
sources:
  - course: "DATA C104"
    term: "Spring 2026"
    chapters:
      - "Week 1: Making the Datafied World"
      - "Week 2: Classification & Trust in Numbers"
      - "Week 3: States, Populations & Eugenics"
lang: "en"
---

Data systems are rarely passive mirrors of reality. They are **sociotechnical infrastructures** built by specific actors to solve institutional problems, sort populations, and stabilize authority. Drawing on UC Berkeley's DATA C104 (*Human Contexts and Ethics of Data*), this synthesis traces how physical artifacts, classification schemes, quantitative objectivity, state legibility projects, and early statistical theory jointly manufacture the "datafied world."

## 1. The HCE Analytical Lens & Politics of Artifacts

The **HCE Toolkit** frames ethical reasoning as contextual judgment rather than an algorithmic checklist, anchored on four linked concepts:

- **Power**: The asymmetric capacity of a person, institution, or technology to structure or constrain others' behavior.
- **Sociotechnical Systems**: Tightly coupled arrangements of tools, people, laws, and norms where the "technical" component cannot be isolated from the social (a hammer has no meaning apart from nails and builders).
- **Identity / Positionality**: Socially conditioned attributes (race, class, gender, disability, immigration status, income) shaping both how one sees the world and how systems classify and expose one.
- **Narratives**: Shared stories explaining how the world works, which futures seem inevitable, and whose perspectives are left out—such as Silicon Valley **technological determinism**, which treats expanding sensors, analytics, ML, and AI as unstoppable natural forces.

Consider **algorithmic rent pricing**: landlords pool unit and tenant data into revenue-optimizing pricing software that reshapes bargaining power over housing while foregrounding "efficiency" narratives and omitting tenant privacy (prompting Berkeley's March 25, 2024 ban on algorithmic rent-setting).

### Langdon Winner: "Do Artifacts Have Politics?" (1980)

Rejecting the slogan that technology is a neutral tool whose morality depends strictly on its user, Langdon Winner argues that technologies are *"ways of building order in our world."* Once embedded in concrete, code, or grids, artifacts become **obligatory passage points** functioning like enduring legislation. Winner distinguishes two modes of technological politics:

1. **Technical arrangements (politics by design)**: Specific physical choices settle social questions—consciously or not—favoring one group over another.
   - *Robert Moses's Long Island overpasses*: Built with clearances as low as ~9 feet, the bridges admitted private cars (wealthier White drivers) while physically barring public buses (low-income and Black riders) from reaching Jones Beach—enforcing segregation through stone and concrete even without explicit laws.
   - *McCormick's pneumatic molding machines (1880s)*: Installed despite being *more expensive and less efficient* than manual methods, solely to replace skilled unionized iron molders with unskilled labor and break the union's bargaining power.
2. **Inherently political technologies**: Artifacts that *require* or strongly align with particular political orders simply to function.
   - *Atomic weapons*: Demand strict secrecy, centralized command, and authoritarian control to prevent catastrophe.
   - *Solar energy*: Technically decentralized, enabling local democratic control unlike centralized nuclear or fossil grids (echoing Engels's observation that steam mills and railways impose strict industrial coordination regardless of ownership).

## 2. Representation, Classification & Personal Data

Data is **made, not given**. When the Bay Area Air Quality Management District (BAAQMD) publishes an Air Quality Index (AQI) grounded in five criteria pollutants fixed by the 1970 Clean Air Act ($\text{O}_3$, fine PM, $\text{CO}$, $\text{NO}_2$, $\text{SO}_2$), it performs selective abstraction: deciding *what counts* as a pollutant, *where* sensors sit, and *what constitutes a flare*. Representation carries a dual edge—**knowledge** (what the world is like) and **power** (authority, legitimacy, and what "counts"). Grassroots groups seeking policy standing often must produce counter-data *"from below"* to become legible inside regulatory passage points.

Three structural properties govern personal data (defined under the EU **GDPR** as *any information relating to an identified or identifiable natural person*):

- **Circulation & decontextualization**: Once digitized, data detaches from its origin and travels into downstream contexts (including ML training sets), carrying embedded historical assumptions with it.
- **Relationality**: Data is rarely strictly individual; one person's direct-to-consumer DNA upload implicates biological relatives, and an observation becomes actionable data only inside a **database**.
- **Differential vulnerability**: Exposure to harm is hierarchically distributed by positionality. LA County's **Coordinated Entry System (CES)** converts unhoused residents' answers on the **VI-SPDAT** survey into binary vulnerability scores to ration scarce housing—acting as an obligatory passage point that trades dignity and surveillance against access to basic shelter.

![[vi-spdat-instrument.webp|Excerpt of the VI-SPDAT prescreen risk scoring instrument showing yes/no/refused checkboxes for legal issues, coercion, risky survival behaviors, and sleeping locations mapped into integer scores.]]
*VI-SPDAT prescreen scoring rubric: complex histories of precarity, coercion, and policing are compressed into binary 0/1 subtotals to rank human vulnerability inside LA County's Coordinated Entry System.*

### Bowker & Star: Classification & Apartheid "Torque"

Geoffrey Bowker and Susan Leigh Star (*Sorting Things Out*, 2000) define a **classification system** as *"a set of boxes (metaphorical or literal) into which things can be put to then do some kind of work—bureaucratic or knowledge production."* Every standard *"valorizes some point of view and silences another"* (p. 5), eventually disappearing into naturalized background infrastructure.

Under South African apartheid, the **Population Registration Act (1950)** sorted every resident into four categories (European/White, Colored, Asiatic, Native/Bantu), enforced via mandatory **passbooks** administered by "quiet bureaucrats." The system collapsed logically because it fused two incompatible epistemologies:

- **Aristotelian logic (the law)**: Demanded mutually exclusive, scientifically exact racial boundaries.
- **Prototypical logic (the practice)**: Because race lacks a biological essence, officials defaulted to appearance, folk theories, and *"general acceptance"*—producing humiliating degradation ceremonies (the **pencil test**, fingernail/earlobe scrutiny, lifestyle interrogations).

Bowker and Star term the collision between rigid categories and fluid human lives **torque**: biographical trajectories twisted to fit administrative boxes.

| Case | Biographical Disruption ("Torque") |
| :--- | :--- |
| **Sandra Laing** | Born to two White parents; expelled from school and reclassified Colored at age 10, tearing her family apart |
| **Vic Wilkinson** | Jazz musician reclassified **five times** (White $\leftrightarrow$ Colored) depending on marriage and residence |
| **Ronnie van der Walt** | Boxer reclassified from White to Colored on the eve of a major bout, ending his career |
| **Lize Venter** | Abandoned infant (1983) lacking family history, assigned a lifelong racial destiny from facial features alone |

## 3. Coded Exposure: Invisibility & Hypervisibility

Ruha Benjamin (*Race After Technology*, 2019, Ch. 3 "Coded Exposure") demonstrates that racialized populations face a **double bind**—simultaneously **invisible** to beneficial systems (infrared soap dispensers, poorly calibrated cameras) and **hypervisible** to coercive surveillance (*"visibility is a trap,"* echoing Foucault).

- **Standardized Whiteness (Kodak "Shirley cards")**: Film-processing chemistry was calibrated to White reference models, routinely underexposing Black faces. Improvements followed not equity advocacy, but desegregated school-yearbook complaints and commercial demands from furniture and chocolate firms wanting richer brown tones.
- **Engineered hypervisibility (Polaroid ID-2)**: Polaroid built a flash-boost button specifically to photograph dark skin for South African apartheid passbooks. The **Polaroid Revolutionary Workers Movement** (Caroline Hunter and Ken Williams) campaigned for seven years—*"Polaroid Imprisons Black People in 60 Seconds"*—until Polaroid withdrew.
- **Digital continuity & alternatives**: Early HP webcams tracked White faces while losing Black faces (blamed on "low light"), whereas Tecno Mobile built smartphone optics tuned for darker skin tones in sub-Saharan Africa—proving bias reflects design priorities, not physics.
- **Modern exposure regimes**: Western facial-recognition models err more sharply on Black faces (while East Asian models excel on East Asian faces); in 2015 Google Photos tagged Black individuals as "gorillas"; DNA phenotyping (Parabon NanoLabs) and *"equal opportunity eugenics"* (*DNA Dreams*) repackage racial profiling as probability; the UK **Human Provenance Project** tried using DNA to assign asylum nationality ("genetic astrology"); Kuwait's 2015 DNA law targeted stateless Bidoon residents; and India's **Aadhaar** biometric ID locks manual laborers with worn fingerprints out of food rations.

True justice, Benjamin concludes, asks not merely whether the lens is accurate, but *whose power the exposure serves*.

## 4. Trust in Numbers & Mechanical Objectivity

Why do quantitative data carry exceptional authority? Historically, quantification solved a **trust problem** in expanding, democratizing *"societies of strangers."* Following Galileo's separation of real, measurable "primary properties" (length, weight, speed) from subjective qualities, mathematical language functioned as a **technology of distance**—mobile, standardized, and less dependent on personal character than verbal testimony.

This underpinned **mechanical objectivity**: producing judgments through impersonal rules and procedures designed to minimize human discretion (a parallel co-production with the modern rule of law and the ideal of the judge as automaton). Yet objectivity carries a political tension:

- **Liberal conception**: Transparent public numbers empower citizens to contest elite state decisions.
- **Technocratic conception**: Only credentialed experts can interpret what numbers "really" mean—*"making decisions without having to decide."*

Indices like university rankings or GDP do not merely measure preexisting objects; they *performatively construct* realities that reorder institutional behavior. Numbers simultaneously reveal and hide.

## 5. States, Legibility & Performativity (Scott, 1998)

Michel Foucault termed the state's cultivation of human life as a governable resource **biopower**. Extracting taxes, conscripts, and compliance required replacing messy local knowledge with **synoptic visibility**—the administrative view from above.

![[ngram-population.webp|Google Books Ngram frequency of the word population from 1700 to 2019, surging sharply through the nineteenth-century rise of the administrative state and peaking around the 1970s.]]
*Google Books Ngram for "population" (1700–2019): the rapid 19th-century climb parallels the institutionalization of censuses, vital statistics, and administrative biopower.*

In *Seeing Like a State* (Ch. 1), James C. Scott illustrates **legibility** through late-18th-century Prussian **scientific forestry**. Natural forests mixed species, firewood, foraging, and habitat—illegible to fiscal planners. Foresters reduced trees to a single commercial abstraction, the **`Normalbaum`** (standardized tree), then physically replanted monocultures in straight rows. Timber yields spiked initially, then collapsed into *"forest death"* once stripped of soil-building and pest-control complexity.

The same logic standardized human space: relational local measures (*"three rice-cookings"*) gave way to meters and hectares, while overlapping customary tenure yielded to the **cadastral map** and single-owner freehold title. Scott's dictum captures **performativity**:

> *"These state fictions transformed the reality they presumed to observe, although never so precisely as to precisely fit the grid."* (Scott, p. 24)

## 6. Eugenics & the Co-Production of Statistics

Aubrey Clayton (*"How Eugenics Shaped Statistics"*) argues that modern statistical inference and **eugenics**—state-directed *"better breeding"* (Galton, 1909)—were **co-produced** rather than accidentally linked.

![[galton-normal-ogive.webp|Adolphe Quetelet's error curve renamed by Francis Galton as the normal distribution beside Galton's ogive curve ranking desired versus undesired human traits (courtesy of Lennard J. Davis).]]
*Left: Quetelet's "error curve," repurposed by Francis Galton as the normal distribution defining biological "normality." Right: Galton's quartile "ogive" curve ranking traits like intelligence and stature as "desirable" versus "undesirable" deviations.*

| Founder | Core Statistical Tool | Eugenic Project |
| :--- | :--- | :--- |
| **Francis Galton** | Correlation, regression, normal/ogive curves | Quantifying hereditary "genius"; positive eugenics for elites, negative for the "unfit" |
| **Karl Pearson** | $\chi^2$ test, mathematical statistics | Racial purity and "scientific view of the nation"; arguing against Jewish immigration |
| **Ronald Fisher** | ANOVA, significance testing | Promoting sterilization of the "feeble-minded"; attributing civilizational decay to lower-class fertility |

**Significance testing ($p$-values)** emerged partly to establish *whether* group differences existed—framing racist policy questions in neutral-sounding math while ignoring structural causes. Institutionalized through the **Eugenics Record Office** (Cold Spring Harbor, NY), U.S. eugenics drove roughly **64,000 compulsory sterilizations** nationwide beginning in 1907—including **20,000 in California (1909–1963)**, with coerced prison sterilizations continuing until 2014—and directly influenced Nazi race laws. De-naturalizing statistics recognizes that regression and inference grew inside the "view from above."

## 7. Global Data & Relational Development Critiques

After WWII, Cold War blocs (First/Second/Third World), decolonization, multinational globalization, and Northern-founded institutions (UN, World Bank, IMF) elevated global indicators—visualized through platforms like Gapminder—into development governance.

Andrew Brooks (*Bullshit Comparisons*) challenges the **development ladder** narrative (e.g., Walt Rostow's stages of growth), which places rich nations "ahead" and poor nations "behind" on one linear timeline. Comparing 1960s Mozambique with 18th-century Britain erases history: Britain industrialized without competing against an imperial extractor, whereas **Mozambique's poverty and Portugal's wealth were co-produced simultaneously** (via colonial cotton extraction). Even summary metrics mislead—Ireland's **HDI** inflates due to multinational tax-haven GNI rather than household living standards.

> [!IMPORTANT] Relational Comparison Principle
> Replacing *spatial* snapshots (rich vs. poor) with *relational* history (who extracted from whom, over what shared timeline) exposes how global dashboards can quietly naturalize colonial inequality as mere "catching up."
