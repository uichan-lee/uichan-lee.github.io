---
title: "Instrumental Variables & Local Average Treatment Effects"
summary: "Instrumental variables mechanics, 2SLS estimation with covariates, multiple instruments, and Local Average Treatment Effects (LATE vs ATE)."
date: "2026-04-14"
category: "econometrics"
legacySlug: "econ-instrumental-variables-late"
attachmentDir: "envecon-c118"
sourceCourse: "ENVECON C118"
sources:
  - course: "ENVECON C118"
    term: "Spring 2026"
    chapters:
      - "4/7: Instrumental Variables Mechanics"
      - "4/9: IV & Regression"
      - "4/14: LATE vs ATE"
lang: "en"
---
## Instrumental Variables

Causal effects can be estimated when "treatment" is as-good-as randomly assigned conditional on observable characteristics (experiments, natural experiments)
Another approach assumes selection bias is constant over time (DiD).

But sometimes these assumptions won't be plausible:
- Unobserverd confounding variables
- No panel data available
- Confounders are time-varying (so parallel trends fails)

**Instrumental Variables (IV)** offer another way
- Basic idea: if $X$ is confounded, find a $Z$ that "exogenously" shocks $X$

![[image-201.png]]

![[image-202.png]]

![[image-203.png]]
![[image-204.png]]

![[image-205.png]]

---
## What is IV Actually Doing?

Thnk of the variation in $X$ as having two parts:
1. A "good" part driven by the instrument $Z$ (exogenous)
2. A "bad" part correlated with $\epsilon$ (endogenous)
- OLS uses all variation in $X$ to estimate $\beta$, including the bad part.
- IV uses *only* the variation in $X$ that comes from $Z$

OLS is more precise (uses all variation) but potentially biased
IV is consistent (uses only exogenous variation) but in practice less precise (larger standard errors)

---
## IV Mechanics

![[image-206.png]]

Two Regressions:
![[image-207.png]]
When $Z_i$ is binary (0 or 1), OLS slopes simplify to differences in means
- $\hat \rho = E[Y_i|Z_i=1] - E[Y_i|Z_i=0]$ (the **ITT** on the outcome)
- $\hat \pi = E[X_i|Z_i=1] - E[X_i|Z_i=0]$ (the **first stage**)

So the IV estimator is: 
$$
\hat \beta_{IV} = \frac{\hat \rho}{\hat \pi} = \frac{E[Y_i|Z_i=1] - E[Y_i|Z_i=0]}{E[X_i|Z_i=1] - E[X_i|Z_i=0]}
$$

Recall the **Intent-to-Treat (ITT)**: the effect of being **assigned** to treatment regardless of take up. The ITT ($\hat \rho$) averages over two groups:
![[image-208.png]]

So $\hat \rho = \hat \pi \times \beta_{treatment}$.
Dividing both sides by $\hat \pi$:
$$
\hat \beta_{IV} = \frac{\hat \rho}{\hat \pi} = \frac{\hat \pi \times \beta_{treatment}}{\hat \pi} = \beta_{treatment}
$$
The IV estimator *scales up* the diluted ITT to recover the effect for people whose behavior actually changed. 
This is the **Local Average Treatment Effect (LATE)**
### Continuous Z: Example
![[image-209.png]]
Only the moderate-district farmer changes behavior when $Z$ shifts. The dry and wet farmers are "non-compliers" for that part of the rainfall distribution. But a different shift in $Z$ might move a different set of farmers. 
With continuous $Z$, every part of the distribution has its own compliers.

IV gives a **weighted avarerage of LATEs** across these groups. More weight on values of $Z$ where treatmnet is most responsive (the "marginal" farmerss)
Same coreprinciples as binary $Z$: IV estimated the effect for people the instrument actually moves.
But "who gets moved" depends on *where in the distribution* of $Z$ you are 


---
## Oregon Health Insurance Experiment Revisited

Previously we estimated "reduced-form" eligibility effects:
![[image-210.png]]
Getting a Medicaid **offer** reduces symptioms by 0.023

Now the "first stage" for actually enrolling in Medicaid:
![[image-211.png]]
Getting a Medicaid **offer** increases enrollment by 0.256
Using offers as an instrument ($Z_i$) for enrollment ($X_i$):
$$
\hat \beta_{IV} = \frac{\hat \rho}{\hat \pi} = \frac{-0.023}{0.256}=-0.09
$$
Medicaid reduces the probability of depression symptoms by 9pp.


### Four Types of People

Each person has two *potential treatment statues*:
- $X_i(1)$: enrollment status if **won** the lottery
- $X_i(0)$: enrollment status if **lost** the lottery

![[image-212.png]]

Only **compliers** have $X_i(1) - X_i(0) = 1$
They are the only group whose treatment the instrument moves

## The Local Average Treatment Effect (LATE)

IV only uses variation from *compliers*, so it estimate the treatment effect for compliers:
$$
\hat \beta_{IV} = E[\beta_i | complier]
$$
This is the **Local Average Treatment Effect (LATE)**


![[image-213.png]]

## Three Assumptions for IV

1. **Relevance**: $Cov(Z_i, X_i) \neq 0$
	- The instrument must actually affect treatment
	- This is *testable* (check the first stage regression)
2. **Exclusion Restriction**: $Cov(Z_i, \epsilon_i) = 0$
	- $Z$ affects $Y$ <u>only through</u> $X$
	- This is *not testable* it's an assumption
3. **Monotonicity**: $X_i(1) \le X_i(0)\quad \forall i$
	- No defiers: the instrument shifts treatment in *one direction*
	- Also *not testable*
	- Ex) OHIE does anyone <u>refuse</u> Medicaid because they won the lottery?
		- Unlikely! Winning can only make you *more* likely to enroll
		- Monotonicity is easy to argue in this setting
	- Ex) Scholarship lottery for schooling: does anyone *drop out* because they won a scholarship?
		- Maybe: a student wins a scholarship to a harder school, struggles, and ends up with <u>less</u> schooling
		- These "defiers" would violate monotonicity

> [!QUESTION] IV: Factories → Air Pollution → Test Scores
> ![[image-214.png]]
> 
> **1. Relevance** ✓ Plausible. More factories → more emissions → higher pollution. Testable via first stage (F-stat).
>
> **2. Exclusion Restriction** ✗ Weak. Factory count affects test scores through other channels: city income → school quality, urbanization, migration of low-income workers. Cov(Z, ε) ≠ 0 is hard to rule out.
>
> **3. Better Instrument: Wind Direction**
> Prevailing winds blowing pollution toward the city from upwind industrial zones.
> - Relevance: upwind pollution raises local PM2.5 ✓
> - Exclusion: meteorological variable, no direct path to test scores ✓
> - Monotonicity: more upwind pollution → more local pollution, no defiers ✓

---

>[!QUESTION] Worked Examples
>![[image-218.png]]
>Answer: **3. Relevance ($Cov(Z_i,X_i)\neq 0$)**


## IV and Regression

## Estimating IV
We've shown the IV **estimand** (population quantity):
$$
\beta = \frac{Cov(Z_i, Y_i)}{Cov(Z_i, X_i)}
$$
The IV **estimator** replace population moments with sample means.
With binary $Z$, this simplifies to: 
$$
\hat \beta_{IV} = \frac{\hat Y_{Z=1} - \hat Y_{Z=0}}{\hat X_{Z=1} - \hat X_{Z=0}}
$$


More generally, $\hat \beta_{IV}$ ratio of reduced-form and first-stage OLS coefficients:
$$
\hat \beta_{IV} = \frac{\hat \rho}{\hat \pi}
$$
where:
- $\hat \rho$: OLS slope from $Y_i = \kappa + \rho Z_i + v_i$
- $\hat \pi$: OLS slope from $X_i = \mu + \pi Z_i + u_i$

![[image-219.png]]

> [!EXAMPLE] OHIE (By Regression)
> ![[image-220.png]]
> 
> ![[image-221.png]]
> 
> ![[image-222.png]]

![[image-225.png]]

---
## IV Conditional on Covariates

- Often the instrument is only as-good-as-randmly assigned <u>conditional on observable characteristics</u>
- In OHIE: the probability of winning the lottery depended on *family size*
- Lottery is random conditional on family size, but not unconditionally
- Assume $Cov(Z_i, \epsilon_i | W_i) = 0$ for some observed $W_i$ (e.g., family size)
- By similar arguments as before, we have conditional IV identification:

$$
\beta = \frac{Cov(Z_i, Y_i | W_i)}{Cov(Z_i, X_i|W_i)}
$$


- With covariates $W_i$ can't just take differences in means
- We need to **partial out** the effect of $W_i$ first
- Strategy: run regressions that control for set of controls $W_i$

![[image-223.png]]

---
## IV Standard Errors

Recall that $\hat \beta_{IV} = \frac{\hat \rho}{\hat \pi}$ (a ratio of two estimated quantities)
- both $\hat \rho$ and $\hat \pi$ are OLS estimates,
- each has a known asymptotic distribution
- but $\hat \beta_{IV}$ is a *nonlinear function* of these estimates

We can't just divide the standard errors! 
$SE(\hat \rho) / SE(\hat \pi)$ is **not** the correct SE for $\hat \beta_{IV}$

### The Delta Method

**Goal**: asymptotic distribution of $g(\hat \theta)$ when we know the distribution of $\hat \theta$ 
- Suppose $\sqrt{N}(\hat \theta - \theta) \rightarrow N(0, \Sigma)$
- Let $g(\cdot)$ be a smooth function (e.g., g(a,b) = a/b)
- **Taylor expansion** around the true value:
  $$
  g(\hat \theta) \approx \nabla g(\theta)^{'}(\hat \theta - \theta)
  $$
- This is a **linear approximation**: the deviation of $g(\hat \theta)$ from $g(\theta)$ is approximately a linear function of $\hat \theta - \theta)$

![[image-226.png]]

![[image-227.png]]

![[image-228.png]]

![[image-229.png]]

#### IV Standard Errors Intuition

IV standard errors should be larger than OLS standard errors
- Why? Two sources of uncertainty:
	1. Sampling error in the **reduced form** $(\hat \rho)$
	2. Sampling erorr in the **first stage** $(\hat \pi)$
- OLS only has source 1 (uncertainty about $\hat \beta$)
- IV has *both*, because we also estimate the first stage

When the first stage is **weak** ($\hat \pi$ close to zero), problems multiply:
- standard errors blow up (dividing by something close to zero)
- The asymptotic approximation becomes unreliable
- IV estimates can be *more biased* than OLS

<u>Rule of thumb</u>:
- First-stage F-statistic should be **at least 10**
- Below 10, the instruments are "weak" and inference is unreliable


---
## From One Instrument to Many

A basic IV setup uses one instrument $Z_i$ for one endogenous variable $X_i$.
In some cases, we may have more than one instrument that we think satisfies as-good-as-random assignemnt and exclusion

![[image-230.png]]
- In practice, researchers combine multiple instruments using **Two-Stage Least Squares** (2SLS)

## Two-Stage Least Squares (2SLS)

> [!NOTE] Example: Multiple Instruments
> 
> - Setting: returns to schooling (*Angrist and Krueger, 1991*)
> - $Y_i$: log earnings, $X_i$: years of schooling
> - Schooling is endogenous (correlation with ability)
> - **Instrument Idea**: quarter of birth interacts with compulsory schooling laws to create exogenous variation in years of schooling
> - Born in Q1 can drop out with *less* schooling than students born in Q4
> - But we actually have **three instruments**: dummies for Q1, Q2, and Q3 (with Q4 as the omitted category)


**The Solution: Two Stage Least Squares (2SLS)**
- The problem: we want to regress $Y_i$ on $X_i$, but $X_i$ is endogenous
- The solution: replace $X_i$ with its predicted value from the instruments 
- Only use the part of $X_i$ that is driven by the instruments
- Discard the part of $X_i$ that is correlated with the error
- Given us variation in $X_i$ that is (by construction) uncorrelated with $\epsilon_i$

![[image-231.png]]

![[image-232.png]]

> [!NOTE] Running IV in R
> The `AER` package provides `ivreg()` for IV/2SLS estimation:
> ```r
> library(AER)
> 
> iv_model <- ivreg(Y ~ X | Z, data = my_data)
> 
> summary(iv_model)
> ```

---

> [!NOTE] Instrumental Variable (IV) Recap
> A valid instrument variable $Z$ must satisfy all three assumptions: 
> 1. **Relevance**: $\text{Cov}(Z_i, X_i) \neq 0$. The instrument actually shifts $X$. Testable via the first stage. (Check the first stage coefficient $\neq 0$)
> 2. **Exclusion**: $Z$ affects $Y$ only through $X$, with no back-door channels, <u>Not Testable</u>; requires an argument. 
> 3. **Monotonicity**: $Z$ pushes everyone in the same direction (or leaves them unchanged)*no defiers*. Needed to interpret the estimand as a **LATE**. <u>Also Not Testable</u>.

> [!Question] Worked Examples
> **Q1.** A researcher uses a randomized lottery offer fo Medicaid as an instrument for actual Medicaid enrollment. The first-stage regression of enrollment on the lottery offer yields a coefficient of $\hat \pi = 0.25$ with a first-stage F-statistic of $F = 85$. The reduced-form regression of an outcome $Y$ on the lottery offer yields a coefficient of $-0.10$. What is the Wald / 2SLS estimate of the effect of enrollment of $Y$? 
> 1. -0.025
> 2. -0.10
> 3. -0.25
> 4. -0.40
> 5. Not enough information 
>
> ---
> Answer: **4. -0.40**
> The F-stat is used to check the effect (*relevance*) of the instrument variable on the treatment. Traditionally, $F > 10$ is the rule of thumb for checking relevance. It's well above 10, so this is a strong instrument. 
> We compute the IV estimator by taking the ratio of the **reduced form** to the **first stage**: $\hat \beta_{IV} = \frac{\hat \rho}{\hat \pi}=\frac{-0.10}{0.25}=-0.40$
> 
> "The lotery shifts $Y$ by 0.10. It shifts enrollment by 0.25. So the implied effect of enrollment on $Y$ is $-0.10/0.25 = -0.40$"
> 
> ---
> **Q2.** The 2SLS estimator using a valid instrument $Z$ recovers:
> 1. The average treatment effect (ATE) for the whole population
> 2. The average treatment effect on the treated (ATT) 
> 3. The local average treatment effect (LATE) for **compliers**
> 4. The intent-to-treat effect (ITT) 
> 5. The effect of $Z$ on $Y$ 
>
> ---
> Answer: **3. LATE for compliers**
> Under monotonicity and exclusion, IV identifies the LATE, the average treatment effect for *compliers*. 
> - **Compliers** are units who take up treatment <u>because</u> of the instrument (and would not otherwise).
> - We learn nothign about *always-takers* (take up regardless) or *never-takers* (refuse regardless)
> - This is why two different valid instruments can produce different 2SLS estimates: they shift different compliers. 

Let's recap what problem is IV trying to solve. 

In the usual regression setup: $Y_i = \alpha + \beta X_i + \epsilon_i$
- OLS is **biased** whenver $\text{Cov}(X_i, \epsilon_i) \neq 0$.
- This happens with:
	- Omitted variables correlated with both $X$ and $Y$
	- Reverse causality ($Y$ affects $X$)
	- Measurement error in $X$

**IV Uses only Z-driven variation**

![[image-233.png]]
With binary $Z$:
- $\hat X$ takes just *two values*: $\bar X_{Z=0}$ and $\bar X_{Z=1}$ 
- All the within-group variation is gone
The slope through those two stripes **is** the IV estimate.

![[image-234.png]]

With continuous $Z$:
- $\hat X$ now takes a *continuous range* of values, not just two
- The right-panel cloud is thinner than the left: first-stage $R^2$ is less than one, so a lot of the horizontal spread in $X$ is thrown away
- The orange slope on the right is still the IV estimate, $\approx 0.5$ 

## LATE $\neq$ ATE
- Does IV exactly identify the causal effect that we are interested in?
- Not quite. The slice of variation $Z$ induces is not a random sample of all variation in $X$
- $\hat \beta_{IV}$ is the causal effect of $X$ on $Y$ *for the compliers*, i.e. the subpopulation whose $X$ moves with $Z$
- This is the **LATE**
	- It may or may not equal the population ATE, the ATT, or the effect for any *other* subgroup

![[image-235.png]]
- Now individual treatment effects vary with unobservable "ability":
	- $\beta_i = 2 - \text{ability}$ varies across population
- Only the high-ability slice has $X$ that responds to $Z$ 
	- complier population has lower than population average $\beta_i$
- **ATE** $\approx 2$ averages $\beta_i$ across everyone
- **LATE** $\approx 0.9$ averages $\beta_i$ only over compliers
- IV still recovers a causal effects
- Whether that is the object you care about depends on the policy question


---
## External Validity and Policy Relevance 

Three reminders when reading an IV paper:
1. The LATE is **local** to the instrument. A clever IV gives you a clean estimate, but for a potentially narrow group.
2. That group may or may not be the **policy-relevant** group. For example, a quarter-of-birth instrument recovers the return to schooling for kids at the margin of dropping out at 16, not the average student.
3.  **One paper** $\neq$ a settled question. We build evidence across contexts, instruments, and methods. A convergent body of work (RCTs, DiD + IV + RD) is more persuasive than any single clean design. 

---

## Application: Wind Direction as an Instrument for Air Pollution (Deryugina et al.)

**Paper**: Deryugina, Heutel, Miller, Molitor & Reif — estimates the causal effects of acute fine particulate matter (PM2.5) exposure on mortality, healthcare use, and medical costs among U.S. elderly using Medicare data.

**Setup:**

- **Y**: Three-day mortality rates (deaths per million Medicare beneficiaries, by county-day)
- **X**: Daily PM2.5 concentration (from EPA monitors)
- **Z**: Local wind direction (which 90° interval the daily average wind direction falls in)

The key insight: wind direction is plausibly exogenous — we don't think human behavior meaningfully affects wind direction — and different wind directions carry pollution from different sources.

### Checking the IV Assumptions

**1. Relevance: Does wind direction actually shift PM2.5?**
- Testable via the first stage (F-test)
- The paper reports a very large F-stat → strong instrument
- Visually: they plot PM2.5 by wind direction for each city
    - In San Francisco, wind from the southeast → dirtier air; wind from the west (ocean) → cleaner air
    - In Boston, it's the opposite: wind from the east (ocean) → clean; wind from the southwest → dirty
- Crucially, we need **variation** in wind direction _and_ **spatial variation** in pollution sources
    - If a county is surrounded by coal plants in every direction, wind direction doesn't generate variation in PM2.5

**2. Exclusion: Does wind affect mortality _only_ through PM2.5?**
- **Not testable**; requires argumentation
- Potential violations:
    - Wind carries **other pollutants** too (NOx, ozone, pollen) — what we attribute to PM2.5 might partly be these
    - On very windy days, elderly people might **fall over** (hip fractures → mortality)
    - Windy days might change **behavior** — elderly staying indoors, reducing exposure to other hazards, or changing access to healthcare
- Authors argue that high-frequency (daily) identification makes many of these channels less plausible

**3. Monotonicity: Does a dirtier wind direction weakly raise PM2.5 for everyone?**
- We need no defiers — no one for whom a dirtier wind direction _lowers_ their PM2.5 exposure
- Potential violation: someone who monitors air quality (e.g. Purple Air) and **turns on an indoor air purifier** only on high-pollution days → a dirtier wind day could actually lead to _cleaner_ air for them
- Plausible that this applies to very few individuals, not the population on average

### Specification

Their first-stage regression instruments PM2.5 with a set of dummy variables indicating which 90° wind direction interval the daily average falls in — effectively multiple instruments, estimated via 2SLS. They also include extensive fixed effects:

- Time-of-year effects (seasonal pollution variation)
- Day-of-week effects (weekday vs. weekend driving patterns)
- County-level controls

### Main Results

|Age Group|OLS|IV (2SLS)|
|---|---|---|
|65+ (all)|≈ 0 or imprecise|Large, significant increase in mortality|
|65–69|Small|Moderate|
|70–74|Small|Moderate|
|85+|Largest|**Much** larger — effects concentrated here|

- IV estimates are **much larger** than OLS, with larger standard errors (as expected — we're throwing away a lot of variation)
- The mortality effect of a bad pollution day is concentrated among the **85+** population
- Estimated **extra ~\$19,000 per beneficiary** in healthcare spending from a high-pollution event
- This is a **short-run LATE**: the effect of acute PM2.5 spikes on 3-day outcomes for compliers

### External Validity Concerns

- This paper identifies the **short-run marginal cost** of a high-pollution day
- It does **not** directly tell us about **long-run costs** of sustained pollution exposure
- Short-run costs are likely an **underestimate** of true long-run costs
- Nonlinearities and threshold effects in pollution-health relationships make it hard to map this estimate into a long-term policy discussion (e.g., evaluating the Clean Air Act)
- The LATE is local to wind-driven variation — this is a specific type of pollution shock, not a general pollution level change

---

## Regression Discontinuity (RD)

### Comparing Causal Inference Methods

|Method|Key Assumption|
|---|---|
|**RCT**|Treatment is literally randomly assigned|
|**Natural Experiment**|Treatment is _as good as_ randomly assigned|
|**Difference-in-Differences**|Selection bias is constant over time (parallel trends)|
|**Instrumental Variables**|As-good-as-random assignment of an excludable instrument|
|**Regression Discontinuity**|Continuity of potential outcomes at a treatment cutoff|

### Basic Idea

Sometimes treatment status is determined partially by an **arbitrary threshold** — whether a running variable is above or below a cutoff.

**Examples:**

- Medical school admission based on whether test score is above/below a cutoff (Deryugina, 의사 부모 논문)
- Unemployment benefits: duration depends on how long someone has been unemployed, which varies by state
- Tax brackets: firms/individuals with income above a cutoff face a higher marginal tax rate

The intuition: people just above and just below the threshold are very similar — the threshold assignment is **quasi-random** near the cutoff. We can compare outcomes on either side to get a causal effect.

### Motivating Example: Legal Drinking Age and Mortality

- In the U.S., the legal drinking age is **21** — an arbitrary threshold
- Plot: mortality rates by **days from 21st birthday** (30 days before to 30 days after)
- There is a visible, statistically significant **jump in mortality** right at day 0 (the 21st birthday)
- **Control group**: the same individuals just before the threshold, or people around their 20th and 22nd birthdays (where no discontinuity appears)
- This provides a natural comparison — people who suddenly gain legal access to alcohol vs. the same people moments before

> [!NOTE] Key Takeaway RD exploits the idea that near a threshold, assignment to treatment is essentially random. The interpretation depends on continuity assumptions and the absence of other changes at the same cutoff.
