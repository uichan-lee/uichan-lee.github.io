---
title: "Regression Discontinuity: Sharp & Fuzzy RD"
summary: "Sharp and Fuzzy Regression Discontinuity designs, continuity assumptions, stacked regression estimation, and applied empirical case studies."
date: "2026-04-28"
category: "econometrics"
legacySlug: "econ-regression-discontinuity"
attachmentDir: "envecon-c118"
sourceCourse: "ENVECON C118"
sources:
  - course: "ENVECON C118"
    term: "Spring 2026"
    chapters:
      - "4/16: Regression Discontinuity"
      - "4/23: Estimating RD in Practice"
      - "4/28: Fuzzy RD"
lang: "en"
---
> [!QUESTION] Worked Examples
> ### Question 1. 
> ![[image-236.png]]
> Answer: **3**. The right coefficient but standard errors that are **too small**. 
> - The second-stage OLS treats $\hat X_i$ as *data*, not as an estimate.
> - It doesn't know that $\hat X_i$ was predicted with noise in the first stage.
> - So it *understates* the total uncertainty.
> - This means confidence intervals would be too narrow and you would reject the null too often.
> - Software like `ivreg` accounts for both stages automatically
> - **Takeaway**: never report standard errors from a manual second-stage regression. 
>
> ---
> ### Question 2.
> ![[image-237.png]]
> Answer: **2**
> - Even with a randomized instrument, the *exclusion restriction* still requires an argument. 
> - The main concern: winning the lottery ➡️ becoming a doctor ➡️ higher *income*
> 	- Higher family income could improve helath <u>independently</u> of medical knowledge
> 	- That would be a direct effect of $Z$ on $Y$ that bypasses the treatment channel
> - The authors address this by controlling for income and comparing doctors to other high-earning professionals (lawyers, engineers)

---

## Regression Discontinuity

The key challange in causal inference is finding a control group that is comparable to the treated group in all ways except for treatment status. 

Common causal identification strategies rely on conditions such as:
- the treatment is literally randomly assigned 
- the treatment is as-good-as-randomly assigned
- selection bias is constant over time (parallel trends)
- we have an as-good-as-random and excludable instrument

Another strategy is: **regression discontinuity** (RD)

The idea behind RD is that sometimes treatment status is partially determined by whether a score is above/below a threshold. For example:
- Students with test scores above a cutoff get admitted to a program
- Unemployed workers with unemployment duration above a cutoff get extended benefits
- Firms with profits above a cutoff get taxed at a higher rate

In some of these cases, we can compare units just above and just below the cutoff to estimate the causal effect of treatment

---
## Case Study: Carpenter & Dobkin

![[image-238.png]]

**Question**: does alcohol consumption by young adults increase mortality? 
Why might this be relevant for policy makers? What sort of policies might it reform?

Simple linear regression after collecting observational data on young adults would have *selection bias* problem. Heavy drinkers likely differ from non-drinkers in many ways:
- Risk-taking preferences
- Mental health
- Social networks
- Access to other substances

> [!NOTE] What About Policy Variation?
> - Several studies use state-level MLDA (Minimum Legal Drinking Age) changes in 1970s and 1980s as "natural experiments"
> - Higher drinking age reduces alcohol consumption and motor vehicle fatalities (Wagenaar & Toomey, 2002)
> - **But**: the states that changed their MLDA are different from those that didn't
> - States forced to raise MLDA by the 1984 federal law may have had different *anti-drinking sentiment* or other unobservables correlated with mortality
> 
> This means difference-in-difference design fails. 
> - A DiD design across states needs the **parallel trends** assumption to hold.
> - What explicitly is the parallel trends assumption in this type of study? 
> 	- In the absence of the MLDA change, youth mortality in treated and control states would have evolved the same way (same trend)
> 
> But states that changed their MLDA differ from states that didn't in systematic ways:
> - Anti-drinking sentiment and cultural norms
> - Shifting enforcement of existing alcohol laws
> - Public health investments targeting youth
> - Road safety campaigns and seat-belt laws

### The RD Idea

The MLDA creates a **discontinuity in alcohol access at age 21**. People just under 21 and people just over 21 are nearly identical in every other way. 

- Key assumption: other determinants of mortality trend *smoothly* across age 21
- Under this assumption, any <u>jump in mortality at exactly age 21</u> must be due to the change in alcohol access
- This is a **regression discontinuity (RD)** design

### Why RD Solves the Problem

- **Selection bias:** people just below 21 and just above 21 have the same prefernces, backgrounds, and social networks (on average)
	- So if we see a jump in mortality exactly at 21, it's not selection
- **Policy endogeneity:** the federal MLDA has been set at 21 for decades
	- We're not comparing states that chose different policies, so no concerns about state-level unobservables (but we will have other worries about unobservables)
- The RD design addresses both problems that plague that alternative strategies

Before formalizing, let's think about the assumptions we need to make for the RD design to work:
1. **Sharp change in treatment at the cutoff**: alcohol access really does jump at age 21 (not at 20 or 22)
2. **Other factors are smooth across the cutoff:** nothing else changes exactly at age 21 that could affect mortality
3. **We can actually learn about the jump:** we need enough data near the cutoff to estimate what's happening on either side


---

## Formalizing RD

Let $D_i$ be a binary indicator for treatment
- In our example: $D_i = 1$ if individual $i$ is age 21 or older, $D_i = 0$ otherwise

Let $R_i$ be the **running variable** (also called the **forcing variable**)
- The score or measurement that determines treatment
- In our example: age (measured in days from 21st birthday)

Let $c$ be the **cutoff**: the value of $R_i$ where treatment assignment swithces
- In our example: $c = \text{age }21$

In a <u>sharp</u> regression discontinuity design, unit $i$ receives treatment if and only if $R_i$ is above the threshold:
$$
D_i = 1[R_i \ge c]
$$
- Reading this aloud: "$D_i$ equals 1 if $R_i$ is at least $c$, and 0 otherwise"\
- $1[\cdot]$ is the **indicator function**: it turns a true/false statement into a 1/0 variable

> [!NOTE] Sharp vs. Fuzzy RD
> What happens to the *probability of treatment* as $R_i$ crosses $c$?
> - In a **sharp** RD, the probability jumps from 0 to 1 exactly at the cutoff:
> $$
> \Pr(D_i = 1 \mid R_i = r) = \begin{cases} 0 & r < c \\ 1 & r \geq c \end{cases}
> $$
> - In a **fuzzy** RD, the probability still jumps at $c$, but doesn't reach 0 and 1

### $D_i$ is Deterministic in $R_i$ 

The rule $D_i = 1[R_i \ge c]$ has a powerful implication:
- Knowing $R_i$ tells you $D_i$ with *certainty*
- *No randomness* in treatment assignment once you know $R_i$
- Contrast with an RCT: treatment is random *given* everything observable
- Contrast with OLS: treatment depends on lots of observables *and* unobservables
- Here: treatment is a **pure function** of one observed variable, $R_i$

With selection on observables, we worry that unobservable $U_i$ also predicts $D_i$ (on top of $X_i$)
That's a "selection" story: people with certain unobservables select into treatment
In sharp RD, *nothing besides* $R_i$ determines $D_i$
Unobservables can affect $Y_i$, but they can't affect $D_i$ beyond their inlfuence on $R_i$


### The RD Estimand

The idea of RD is to compare the **limits** of the conditional expectation function $E[Y_i|R_i = r]$ from just above and just below the cutoff:
$$
\tau_{RD} = \underbrace{\lim_{r\downarrow c}E[Y_i|R_i=r]}_{\text{limit from above}} - \underbrace{\lim_{r\uparrow c}E[Y_i|R_i=r]}_{\text{limit from below}}
$$
- Differnce is the **jump** at the cutoff
- But: when does $\tau_{RD}$ corespond to a causal effect? 

![[image-239.png]]

> [!IMPORTANT] Why Limits (Not Just Averages)?
> Why not just compare $E[Y_i|R_i \ge c]$ to $E[Y_i|R_i \le c]$?
> - THis would average outcomes for *everyone* above vs. below the cutoff
> - But 25-year-olds differ from 21-year-olds for many reasons beyond alcohol access! 
> - By taking **limits** at the cutoff, we compare people who are essentially identical in $R_i$
> - The only thing that differs at the cutoff is **treatment status**

By definition, people with $R_i < c$ get $D_i = 0$ (they are untreated). So for any $r < c$, the observed outcome equals the untreated potential outcome:
$$
Y_i = Y_i(0) \text{   when } R_i = r < c
$$
![[image-240.png]]

Plugging both limits into the RD estimand:
![[image-241.png]]
### Continuity Assumption

**Key Assumption (Continuity)**: the potential outcome functions
$$
f_d(r) = E[Y_i(d) | R_i = r]
$$
are **continuous** at $r= c$ for $d = 0,1$
- In words: the expected potential outcomes don't *jump* at the cutoff on their own
- They may trend, curve, or vary in any smooth way through $c$, but no discrete jumps


---

## Interpreting the RD Estimand

It does **not** tell us the effect for:
- people far from the cutoff (e.g., 30-year-olds)
- People who would drink regardless of the law
- People who would never drink
External validity requires additional arguments 

$$
\tau_{RD} = E[Y_i(1) - Y_i(0)|R_i=c]
$$
It tells us the effect of treatment for people **at the cutoff**
- e.g. the causal effect of alcohol access on mortality for *people right at age 21*

---

## The Continuity Assumption

- The continuity assumption is a statement about *potential outcomes* at the cutoff.
- The potential outcome function can slope, curve, or trend however they like
- What they can't do is <u>jump at c</u> on their own 

Two Ways Continuity Fails:
1. Something else change at the same cutoff
	- A second policy turns on at $c$
	- A behavioral change for unrelated reasons
	- We can't attribute the jump to our treatment alone
2. Units can manipulate the running variable
	- If people sort onto one side of c, units just above and just below differ systematically
	- Tested via the *density of* $R_i$ at $c$

## Estimating RD in Practice

Under continuity, the discontinuity in observed outcomes identifies the causal effect at the cutoff:
$$
\tau_{RD} = \lim_{r\downarrow c}E[Y_i|R_r=r] - \lim_{r\uparrow c}E[Y_i|R_r=r] = E[Y_i(1) - Y_i(0)|R_i=r]
$$
Practical problem: we never actually observe units at $R_i = c$
Basic Idea: Fit a line on each side of the cutoff, then read off the gap at $c$

- $E[Y_i|R_i=r] \approx \alpha_0 + \alpha_1 r$ if $r < c$
- $E[Y_i|R_i=r] \approx \beta_0 + \beta_1 r$ if $r \ge c$

Then under the RD assumptions
$$
CATE = \lim_{r\downarrow c}E[Y_i|R_r=r] - \lim_{r\uparrow c}E[Y_i|R_r=r] \approx (\beta_0 + \beta_1 c) - (\alpha_0 + \alpha_1 c)
$$

- We can estimate these regression coefficients via OLS to estimate the effect of the treatment
- To simplify things, we can normalize $c = 0$ (without loss of generality)
- Instead of running two separate regressions and subtracting, stack both sides into *one regression*

## The Stacked Regression

Consider the single regression:
$$
Y_i = \gamma_0 + \tau D_i + \gamma_1 R_i + \delta D_i R_i + \epsilon_i
$$
- $D_i = 1[R_i \ge 0]$
- Four coefficients, but each one has an interpretation


**Below the cutoff**, $D_i = 0$ so the regression becomes:
$$
Y_i = \gamma_0 + \gamma_1 R_i + \epsilon_i
$$
Taking the conditional expectation:
$$
E[Y_i|R_i=r] = \gamma_0 + \gamma_1 r
$$
**Above the cutoff**, $D_i = 1$ so:
$$
Y_i = (\gamma_0 + \tau) + (\gamma_1 + \delta)R_i + \epsilon_i
$$
Taking the conditional expectation:
$$
E[Y_i|R_i = r] = (\gamma_0 + \tau) + (\gamma_1 + \delta)r
$$

**Reading Off the CATE**:
Evaluate both limits at the cutoff $c = 0$:
![[image-242.png]]
The jump at the cutoff:
$$
CATE = (\gamma_0 + \tau) - \gamma_0 = \tau
$$

---

> [!NOTE] Worked Examples
> ## Worked Example 1
> ![[image-243.png]]
> 
> Answer: **3**
> In RD, we only care about the jump at the cutoff, not the global fit. A high-order polynomial overfits noise far from the cutoff, causing the curve to behave erratically near the cutoff and potentially fabricating a discontinuity that doesn't exist. This is a bias-inducing distortion specific to RD, not just a simple variance increase.
> 
> ---
> ## Worked Example 2
> ![[image-244.png]]
> 
> Answer: **2**
> Halving the bandwidth reduces bias because the linear fit only uses observations close to the cutoff, better approximating the true CEF locally and avoiding misspecification from faraway data points. However, it increases variance because the smaller sample size makes the estimate more sensitive to individual data points.

In a **sharp** RD, treatment is deterministic in the running variable: 
$$
D_i = 1[R_i \ge c]
$$

The probability of treatment jumps from 0 to 1 at $c$. But in many real settings, crossing the cutoff *changes the probability* of treatment without <u>fully determining it</u>.

---
## Fuzzy RD

The basic idea is very similar to Instrumental Variables
- We estimate the effect of being above the threshold on the outcome
- Then divide this by the effect on the treatment (i.e. the change in the treatment probability)
Under certain conditions, this will identify the **LATE** at the cutoff.

> [!EXAMPLE] Examples of Fuzzy RD
> - **Admissions Cutoffs**: scoring above a threshold makes you *eligible*, but not everyone accepts the offer.
> - **Scholarship Programs**: the cutoff triggers an offer, but take-up is imperfect.
> - **Medicare at 65**: most people enroll, but not everyone.
> - **Class Size Rules (Angrist & Lavy, 1999)**: Rule caps class size, but schools don't always comply.

---

## Formalizing Fuzzy RD

- Let $p(r) = Pr(D_i = 1|R_i = r)$
- In **sharp** RD: $p(r)$ jumps from $0$ to $1$ at $c$
- In **fuzzy** RD: $p(r)$ has a *jump* at $c$, but doesn't reach the extremes
$$
\lim_{r\downarrow c}p(r) - \lim_{r\uparrow c}p(r) = \pi \in (0, 1)
$$
- Call $\pi$ the **first-stage** jump: the increase in treatment probability at the cutoff

![[image-245.png|668]]

In fuzzy RD, crossing the cutoff *induces* treatment for some but not all units. This is exactly the **instrumental variables** setup! 
- "Instrument" $Z_i = 1[R_i \ge c]$ 
- "First Stage": jump in $D_i$ at the cutoff
- "Reduced form": jump in $Y_i$ at the cutoff

> [!IMPORTANT] The Fuzzy RD Estimator
> The fuzzy RD estimand is the **ratio** of the two jumps:
> $$
> \tau_{FRD} = \frac{\lim_{r \downarrow c}E[Y_i|R_i = r] - \lim_{r \uparrow c}E[Y_i|R_i = r]}{\lim_{r \downarrow c}\text{Pr}(D_i = 1|R_i = r) - \lim_{r \uparrow c}\text{Pr}(D_i = 1|R_i = r)}
> $$
> - Numerator: jump in the outcome (reduced form)
> - Denominator: jump in treatment (first stage)
> 
> **Exactly IV Formula**


> [!QUESTION] What does Fuzzy RD Identify?
> Under continuity + a local *monotonicity* assumption, fuzzy RD identifies **LATE at the cutoff**:
> $$
> \tau_{FRD} = E[Y_i(1) - Y_i(0)|R_i = c]
> $$
> - "Compliers" = units whose treatment status would flip if they moved across the cutoff
> - Even *narrower* estimand than sharp RD
> 	- specific subgroup at specific point

---

### Continuity Is Untestable

We can't directly test the continuity of $E[Y_i(d) |R_i = r]$ 
- those are *potential* outcomes
- same issue as all of our causal tools

But we can look for **symptions** of violation

1. Does the **density** of $R_i$ jump at the cutoff? (manipulation)
2. Do **pre-treatment covariates** jump at the cutoff? (imbalance)
3. Is the jump sensitive to **bandwidth and specification**?


#### Test 1: Manipulation of the Running Variable

If people can <u>choose</u> which side of the cutoff they end up on we have selection on unobservable issues again.

- A common signature: **bunching** just above (or below) the cutoff
- *McCrary (2008) density test*: plot the density of $R_i$ near $c$ and test for a discontinuity
	- if nobody can manipulate $R_i$, the density should be smooth through $c$ 
	- A visible spike or gap at $c$ is a red flag

![[image-247.png|643]]
#### Test 2: Covariate Balance

- If treatement is as-good-as-random at the cutoff, then *pre-treatment covariates* should not jump at $c$
- Run the same RD regression with a pre-treatment covariate as the outcome
	- e.g. in Carpenter & Dobkin (2009): does gender or race jump at age 21? Of course not.
	- e.g. in a test-score RD: do students' prior grades jump at the cutoff?
- A discontinuity in a **covariate that shouldn't be affected by treatment** is evidence against continuity


#### Test 3: Placebo Cutoffs

- Pick a cutoff $\tilde{c} \neq c$ where **no policy** changes
- Run the same RD design at $\tilde c$ 
- If you find a large "effect" at a fake cutoff, it's evidence that the jump at $c$ could be an artifact of functional form not a true discontinuity
- Alternatively: check the other birthdays (20, 22) in the MLDA application don't show the jump as 21

#### Test 4: Bandwidth and Specification Sensitivity

Does the estimate survive if you: 
- Halve or double the bandwidth?
- Switch from local linear to local quadratic? 

Best practice: report a table or figure showing $\hat \tau$ across a range of reasonable choices.
**Untestable** estimates across specifications are a warning sign.
