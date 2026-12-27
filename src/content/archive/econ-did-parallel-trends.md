---
title: "Difference-in-Differences & Parallel Trends"
summary: "Natural experiments, Difference-in-Differences estimators, parallel trends testing, panel standard errors, and multi-period DiD case studies."
date: "2026-04-02"
category: "econometrics"
legacySlug: "econ-did-parallel-trends"
attachmentDir: "envecon-c118"
sourceCourse: "ENVECON C118"
sources:
  - course: "ENVECON C118"
    term: "Spring 2026"
    chapters:
      - "3/12: Natural Experiments & DiD"
      - "3/17: Formalizing DiD"
      - "3/19: DiD in Practice (Currie & Walker)"
      - "3/31: Multi-Period DiD"
      - "4/2: Parallel Trends & Panel SEs"
lang: "en"
---
> [!QUESTION] Worked Examples
> **Worked Example 1**
> ![[image-146.png]]
> 
> Answer: 
> Model B. $\bar R^2$ peaks at B and falls at C, so the 8 extra variables aren't pulling their weight. 
> $R^2$ increases from A to B to C. But $R^2$ *never* decreases. 
> $\bar R^2$ *penalizes* each added regressor: does fit improvement justify lost df? 
> - $A \rightarrow B: \bar R^2$ rises $(0.31 \rightarrow 0.37)$: two new variables help
> - $B \rightarrow C: \bar R^2$ falls $(0.37 \rightarrow 0.35)$: 8 demographic controls don't improve fit *enough* to justify the extra parameters
> 
> ---
> **Worked Example 2**
> ![[image-147.png]]
> 1. What are $q$, $k$, and $n-k-1$ here? 
> 	- $q = 2,\ k = 3,\ n - k - 1 = 116$
> 2. Compute the F-statistic
> 	- $F = \frac{(0.58 - 0.42) / 2}{(1 - 0.58) / 116}=22.1$
> 3. Test at the 5% level ($F^*_{2,116}\approx 3.07$)
> 	- $22.1 > 3.07$, *reject $H_0$*
> 	- Teacher experience and spending are **jointly significant** (we don't know about individual significance!)
> 
> ---
> **Worked Example 3**
> ![[image-148.png]]
> Answer: **2**
> Try calculating the F-statistic. You will notice that its proportional to $n$, so even a small drop in $R^2$ can be statistically significant when $n$ is large. 


## Natural Experiments: Difference-in-Differences

The challange with observational data is that 
- we can't always randomize
- adding control variables helps, but we can never be sure we've controlled for *everything* (unobserved confounders remain)

A **natural experiment** is a real-world event that assigns treatment *as if* it were random
- not designed by the researcher, but by circumstances/policy/accident
- then we can recover the ATE without having to control for everything (no OVB)

The key question is always: can we find a **control group** whose outcomes tell us what $E[Y(0)]$ would have been for the treated group? 

> When we are doing an RCT, we make a key assumption that without the treatment, the treated group would look the same as control group.


**Differnce-in-differences** is a startegy that constructs the counterfactual using *changes over time* in a control group. One of the most widely used tools in applied economics. 

- Basic idea: even if groups differ in *levels*, if they share the same *trend*, we can difference out the selection bias

---
### Case Study: John Snow's "Grand Experiment"

#### Background
![[image-149.png]]

Eventually the *miasma theory* was abandoned after 1880 and replaced by the *germ theory* of disease.
- specific germs not miasma cause specific diseases
- evidence from a natural experiment in 1854 in London was part of a set of evidence that eventual lead to replacement by germ theory 

#### John Snow
![[image-150.png]]

#### The 1854 Broad Street Outbreak
![[image-151.png]]

It was a brilliant detective work, but is it a *causal evidence* (proof) that water transmitted cholera? 
- **Not quite**. The miasma camp could arge:
	- The pump was near the same foul-smelling sewers that produced "bad air"
	- Maybe the neighborhood just had worse living conditions
	- Correlation between proximity to the pump and death doesn't prove the *water* was the cause
- Snow needed a comparison where people were exposed to <u>different water</u> but <u>the same air, the same streets, the same living conditions</u>.

#### London's Private Water Companies 💧

In the 1800s, London had no public water system.
Instead, *private companies* competed to supply water to households.

South London was served by two main companies:
- **Southwark & Vauxhall (S&V)**
- **Lambeth Company**

Both companies piped water from the **Thames** directly into people's homes. 

![[image-152.png]]

#### A "Grand Experiment"

**Same Street, Different Water**: 
![[image-153.png]]

Snow recognized something extraordinary: this was like a **natural randomized trial**.
Households were assigned to clean vs. polluted water **not** by choice, income, or neighborhood but by the accident of which company had laid pipes first. 

Snow called this "a grand experiment... on the grandest scale"

Snow collected mortality data by water source during the 1854 epidemic:
![[image-154.png]]

- S&V customers died at **8.5 times** the rate of Lambeth customers.
- Is this convincing evidence that contaminated water causes cholera? 

> [!important] A Simple Comparison Isn't Enough
> It is a strong evidence, but a skeptic might worry:
> - what if S&V households were poorer? 
> - what if they lived in more crowded conditions?
> - what if there were other differences we can't observe? 
> 
> In our potential outcomes language this simple comparison gives us:
> $$
> \bar Y_{S\&V} - \bar Y_{Lambeth} = \underbrace{\text{Effect of water}}_{\text{what we want}} + \underbrace{\text{selection bias}}_{\text{pre-existing differences}}
> $$
> 
> - Even though households were interspersed, a **cross-sectional comparison** is vulnerable to OVB.
> - Nobody randomly assigned households to water companies.
> - Snow needed a way to *difference out* whatever pre-existing differences there might be between the two groups.

#### Snow's Key Insight: Use Change Over Time

Snow's deeper insight was that something had **changed** that would allow him to isolate the effect of water. 

Before 1852, *both* companies drew water from the same polluted stretch of the Thames. In 1852, the Lambeth Compnay moved its intake *upstream* and away from the sewage, but S&V *didn't* move. So Snow could comapre the **change** in mortality across the two groups. 

![[image-155.png]]

![[image-156.png]]

#### Snow's Treatment and Control

This gives us a **before/after** comparison with a **treatment/control** structure:
- **Treatment group**: Lambeth customers (got cleaner water after 1852)
- **Control group**: S&V customers (water unchanged)

![[image-157.png]]

Q. How much did Lambeth's mortality fall *relative to* S&V's?

- **First difference** $(\Delta L = L_{1854} - L_{1850})$: Lambeth's mortality dropped. But was that because of cleaner water or because cholera was less severe citywide in 1854? 
- **Second difference** $(\Delta SV = SV_{1854} - SV_{1850})$: S&V tells us how much mortality changed for reasons *unrelated to water quality*
- **Difference-in-differences** $(\Delta L - \Delta SV)$: subtracting the control group's change removes these common factors what's left is the effect of *clean water alone*

---
### The DiD Estimator

$$
\hat\delta_{DiD} = (\bar Y_{T, after}-\bar Y_{T, before}) - (\bar Y_{C, after} - \bar Y_(C, before))
$$
- First difference (within treatment group): how did the treatment group's outcome change over time?
- Second difference (within control group): how did the control group's outcome change over the same period?
- **Difference-in-differences**: the treatment group's change *minus* the control group's change

A *simple before/after* comaprison for the treatment group conflates the treatment effect with time trends.
- maybe mortality was falling everywhere due to improvements in sanitation

A *simple treatment/control* comparison at one point in time conflates the treatment effect with pre-existing differences
- maybe Lambeth neighborhoods were always healthier

**DiD** uses *both* differences to isolate the treatment effect! 

![[image-158.png]]


### The Key Assumption: Parallel Trends

DiD requires one critical assumption: 
> In the absence of treatment, the treatment and control groups would have followed the same trend.

This is called the **parallel trands assumption**. In Snow's case: if Lambeth had *not* moved its water intake, its cholera mortality would have changed by the same amount as S&V's. 

This is *not* the same as saying the two groups have the same levels; they can start at different places. It says they would have *changed* by the same amount. 

> [!QUESTION] Is Parallel Trends Testable?
> We can **never directly test** the parallel trends assumption since it's about what *would have happened* (a counterfactual)
> 
> But we can look for **supporting evidence**:
> - check whether pre-treatment trends are similar
> - if the groups were trending together before the intervention, it's more plausible they would have continued to do so
> 
> If pre-treatment trends diverge, we should be skeptical of the DiD estimate.


#### Parallel Trends: Examples

![[image-159.png]]

1. Minimum wage — NJ vs PA
**Likely holds (reasonably).** This is actually the famous Card & Krueger (1994) study. NJ and PA are neighboring states with highly integrated economies — similar industries, similar labor market trends, similar exposure to national economic shocks. The intuition is that if no policy change had happened, fast food employment in both states would have moved similarly. The geographic adjacency is key here — it makes the "same time trend" assumption credible.

The main threat is if NJ was already on a different economic trajectory before the wage hike, which is why pre-trend checks matter.

2. Pollution regulation — counties above vs. just below threshold
**Plausible**. Counties near the threshold are similar in pollution levels and likely on similar trajectories. This is the logic behind Chay & Greenstone's identification strategy.

That said, the "just below threshold" counties are a much better control than counties far below — closeness to the cutoff is what makes this credible, which is exactly the RDD logic.

3. New highway — nearby vs. 50 miles away in a different city
**Likely fails.** This is the weakest of the three. Neighborhoods 50 miles away in a different city are subject to completely different local economic conditions, zoning policies, school districts, and urban development trends. Property values in two different cities can diverge for countless reasons unrelated to the highway. There's no strong reason to believe their pre-treatment trends were parallel, and post-treatment divergence could easily reflect city-level differences rather than the highway effect.

A much better control would be similar neighborhoods in the **same city** that didn't get the highway, since they'd share the same local economy and trend.


### DiD with Regression

#### From Intuition to Regression

We have intuition: compare changes across groups
But how do we actually **estimate** $\hat \delta _{DiD}$ and do **inference** (SEs, t-stats, CIs)?

Answer: run a regression!
To write down a DiD regression, we need two tools:
1. **Dummy variables** - to encode group membership and time periods
2. **Interaction terms** - to capture the DiD effect

#### Dummy Variables

A **dummy variable** (also called an *indicator* or *binary variable*) takes on only two variables: **0 or 1**

It encodes membership in a **category**:
- $Female_i = 1$ if person $i$ is female, 0 otherwise
- $Lambeth_i = 1$ if household $i$ is served by Lambeth, 0 if by S&V

Consider a simple wage regression:
$$
Wage_i = \beta_0 + \beta_1 \cdot Female_i + u_i
$$

What does this model predict?
- For men (Female = 0): $E[Wage] = \beta_0$
- For women (Female = 1): $E[Wage] = \beta_0 + \beta_1$

$\beta_0$ = average wage for men (the **reference group**)
$\beta_1$ = **difference** in average wages between women and men


![[image-160.png]]

$\hat \beta_1$ is simply the **difference in means** between the two groups


We can include dummy variables alongside continuous variables:
$$
Wage_i = \beta_0 + \beta_1 \cdot Female_i + \beta_2 \cdot Educ_i + u_i
$$

Now $\beta_1$ = difference in wages between women and men *holding education constant*
Graphically: two parallel regression lines, one for each group, separated by $\beta_1$

![[image-161.png]]

> [!NOTE] Multiple Categories
> 
> What if a variable has **more than two categories?** (e.g., region: North, South, East, West)
> Create $k-1$ dummy variables for $k$ categories:
> - $South_i = 1$ if in South
> - $East_i = 1$ if in East
> - $West_i = 1$ if in West
> - $North =$ reference group (when all dummies = 0) 
>   
>   Why $k-1$ not $k$? Including all $k$ creates perfect multicollinearity since the dummies sum to 1, which is the intercept (the **dummy variable trap**)

---

## Difference-in-Differences

### Worked Examples

> [!example] Worked Examples
> **Q1**
> ![[image-162.png]]
> 
> Q. What is the DiD estimate of the regulation's effect? 
> A. (60 - 85) - (35 - 40) = (-25) - (-5) = <u>-20</u>
> 
> City-wide, something is happening in asthma rate went down (trend) without intervention of the regulation. 
>
>---
>**Q2** 
>![[image-163.png]]
>A. <u>False</u>
>
>The parallel **trend**s assumption is about trend, not the initial *level* of different groups. Two groups can have different initial values, but we are assuming that the background trend is the same across the groups, such that the control group have the same trend with the counterfactual of the treatment group if the treatment group didn't receive the treatment. 
>
>Ex. In Snow's data, S&V-only districts had 135 deaths per 10,000 and jointly supplied districts had 130-different levels, but DiD is still valid. 
>
>---
>**Q3**
>![[image-164.png]]
>A. <u>2</u>
>The apartment complex brings new residents who might be more likely to bike *independently* of the bike lane. This **confounding event** means the treatment street would have seen more cycling even without the bike lane – violating *parallel trends*.


## DiD Estimator and Parallel Trends

### The DiD Estimator

$$
\hat\delta_{DiD} = (\bar Y_{T, after}-\bar Y_{T, before}) - (\bar Y_{C, after} - \bar Y_(C, before))
$$
- First difference (within treatment group): how did the treatment group's outcome change over time?
- Second difference (within control group): how did the control group's outcome change over the same period?
- **Difference-in-differences**: the treatment group's change *minus* the control group's change

A *simple before/after* comaprison for the treatment group conflates the treatment effect with time trends.
- maybe mortality was falling everywhere due to improvements in sanitation

A *simple treatment/control* comparison at one point in time conflates the treatment effect with pre-existing differences
- maybe Lambeth neighborhoods were always healthier

**DiD** uses *both* differences to isolate the treatment effect! 

![[image-158.png]]


### The Key Assumption: Parallel Trends

DiD requires one critical assumption: 
> In the absence of treatment, the treatment and control groups would have followed the same trend.

This is called the **parallel trands assumption**. In Snow's case: if Lambeth had *not* moved its water intake, its cholera mortality would have changed by the same amount as S&V's. 

This is *not* the same as saying the two groups have the same levels; they can start at different places. It says they would have *changed* by the same amount. 

#### Is Parallel Trends Testable? 
- We can *never directly test* the parallel trends assumption since it's about what <u>would have happened</u> (a counterfactual)
- But we can look for *supporting evidence*:
	- check whether pre-treatment trends are similar
	- if the groups were trending together before the intervention, it's more plausible they would have continued to do so. 

---

## Formalizing DiD

**Setup**
- Assume there are *2 periods*, $t = 1, 2$
- Treated units ($D_i=1$) are treated in period 2; control units ($D_i=0$) are *never* treated
- Each units hs two *potential outcomes*:
	- $Y_{i,t}(1)$: outcome if treated
	- $Y_{i,t}(0)$: outcome if not treated
- The *observed outcome* is:
$$
Y_{i, t} = D_i \cdot Y_{i, t}(1) + (1-D_i) \cdot Y_{i, t}(0)
$$


**No Anticipation Assumpton** 
Treatment happens in *period 2* $\rightarrow$ shouldn't affect outcome in *period 1*.

Knowing you **will be** treated in the future doesn't change your potential outcome today. We as econometricians can observe which units get treatment, but units can't *anticipate* and change their behavior before treatment actually arrives. 

- **Snow's context**: Need to assume healthier people aren't moving to different neighborhood in anticipation that Lambeth will move it's water itnake. 


**Parallel Trends in Potential Outcomes**
- How do we write the parallel trends assumption in this framework? 
- **Parallel trends assumption**:
$$
\underbrace{E[Y_{i, 2}(0) - Y_{i, 1}(0)|D_i=1]}_{\text{change in Y(0) for treated}} = \underbrace{E[Y_{i, 2}(0) - Y_{i, 1}(0)|D_i=0]}_{\text{change in Y(0) for control}}
$$
- In words: the *average change in untreated potential outcomes* is the same for both groups

### Parallel Trends in Potential Outcomes

Equivalently, we can rearrange this to say:
$$
\underbrace{E[Y_{i,2}(0)|D_i=1] - E[Y_{i,2}(0)|D_i=0]}_{\text{selection bias in period 2}} = 
\underbrace{E[Y_{i,1}(0)|D_i=1] - E[Y_{i,1}(0)|D_i=0]}_{\text{selection bias in period 1}}
$$

> [!NOTE] Selection Bias
> Recall that in any period $t$:
> $$
> \bar Y_{treated} - \bar Y_{control} = \text{caual effect} + \underbrace{E[Y_{i, t}(0)|D_i=1] - E[Y_{i, t}(0)|D_i=0]}_{\text{selection bias}}
> $$
> - Selection bias is the difference in *untreated* potential outcomes between groups
> - Captures all the reasons the groups would differ even *without* treatment (e.g., S&V neighborhoods might be poorer, more crowded, etc.)

![[image-165.png]]

### Getting to the ATT 
We want the **Average Treatment Effect on the Treated** (ATT) in period 2:
$$
ATT = E[Y_{i,2}(1) - Y_{i, 2}(0)|D_i=1]
$$

- The problem: we observe $Y_{i, 2}(1)$ for the treated, but we *never observe* $Y_{i, 2}(0)$ what would have happened without treatment
- Start with what we can compute from the data = the difference in observed changes

![[image-167.png]]

(using *no anticipation*: $Y_{i, 1}(1) = Y_{i, 1}(0)$ for everyone in period 1)

![[image-168.png]]

![[image-169.png]]

#### Why ATT and Not ATE?

For the *control* group, we observe $Y_{i, 2}(0)$ but we *never observe* $E[Y_{i,2}(1)|D_i=0]$ – what would have happened to them *if they had been treated*.

Parallel trends is a statement about $Y(0)$, how untreated outcomes evolve. It tells us nothing about $Y(1)$ for the control group. 

**When does ATT $\neq$ ATE?**: When the treatment and control groups are systematically different in ways that affect the treatment response. 
- e.g., if a job training program targets the least-skilled workers, the effect on them (ATT) may differ from effect on average workers (ATE) 


> [! NOTE] John Snow's Assumptions
> ![[image-170.png]]
---

---
## DiD as a Regression

The DiD estimator can be written as an OLS regression:

$$
Y_{it} = \alpha + \beta \cdot \text{Treated}_i + \gamma \cdot \text{Post}_t + \delta \cdot (\text{Treated}_i \times \text{Post}_t) + \epsilon_{it}
$$

**Variable Definitions:**
- $\text{Treated}_i = 1$ if unit $i$ is in the treatment group, $0$ otherwise *(time-invariant)*
- $\text{Post}_t = 1$ if post-treatment period, $0$ if pre-treatment period *(unit-invariant)*
- $\text{Treated}_i \times \text{Post}_t$: the DiD interaction term

**What each coefficient captures:**

| | Pre ($\text{Post}=0$) | Post ($\text{Post}=1$) | Change |
|---|---|---|---|
| **Control** ($\text{Treated}=0$) | $\alpha$ | $\alpha + \gamma$ | $\gamma$ |
| **Treated** ($\text{Treated}=1$) | $\alpha + \beta$ | $\alpha + \beta + \gamma + \delta$ | $\gamma + \delta$ |

- $\alpha$: baseline mean of control group in pre-period
- $\beta$: pre-existing level difference between groups *(absorbs time-invariant selection bias)*
- $\gamma$: common time trend — how much control group changed on its own
- $\delta$: **the DiD estimator** = ATT

$$
\hat\delta = \underbrace{[(\alpha+\beta+\gamma+\delta) - (\alpha+\beta)]}_{\text{treated group's change}} - \underbrace{[(\alpha + \gamma) - \alpha]}_{\text{control group's change}}
$$

OLS estimates $\delta$ by finding the coefficient on the interaction term — this is numerically identical to the manual 2x2 DiD calculation.

**Why regression?**
- Allows adding **control variables** $X_i$ to improve precision and partially address parallel trends concerns
- Generalizes naturally to **multiple periods** and **multiple treatment groups**
- Gives us standard errors for hypothesis testing directly

![[image-171.png]]


## Example

> [!NOTE]
> ## Setup
> A state raises its gas tax by \$0.20/gallon on Jan 1, 2025. A neighboring state does not change its tax. Monthly gasoline consumption (gallons per capita) data available for both states for 2024 and 2025.

---

> [!TIP]
> ## 1. DiD Regression Equation
>
> $$
> Y_{it} = \alpha + \beta \cdot \text{Treated}_i + \gamma \cdot \text{Post}_t + \delta \cdot (\text{Treated}_i \times \text{Post}_t) + \epsilon_{it}
> $$
>
> **Variable Definitions:**
> - $Y_{it}$: per capita monthly gasoline consumption (gallons) in state $i$ at time $t$
> - $\text{Treated}_i = 1$ if tax-raising state, $0$ if neighboring state *(time-invariant)*
> - $\text{Post}_t = 1$ if 2025, $0$ if 2024 *(individual-invariant)*
> - $\text{Treated}_i \times \text{Post}_t$: DiD interaction term
> - $\delta$: treatment effect estimator (ATT)

---

> [!TIP]
> ## 2. Coefficient Interpretation
>
> | | Pre (2024) | Post (2025) |
> |---|---|---|
> | **Control** | $\alpha$ | $\alpha + \gamma$ |
> | **Treated** | $\alpha + \beta$ | $\alpha + \beta + \gamma + \delta$ |
>
> - $\alpha$: baseline consumption of control group in pre-period
> - $\beta$: pre-period level difference between treated and control *(absorbs selection bias)*
> - $\gamma$: common time trend (control group's change from 2024 → 2025)
> - $\delta$: **DiD estimator** — additional change in treated group post-intervention = ATT
>
> $$
> \delta = \underbrace{[(\alpha+\beta+\gamma+\delta)-(\alpha+\beta)]}_{\text{treated group's change}} - \underbrace{[(\alpha+\gamma)-\alpha]}_{\text{control group's change}}
> $$

---

> [!TIP]
> ## 3. Hypothesis Test ($\hat{\delta} = -2.3$, $SE = 0.8$)
>
> **Hypotheses** (one-sided — testing whether tax *reduced* consumption):
>
> $$
> H_0: \delta = 0 \qquad H_1: \delta < 0
> $$
>
> **t-statistic:**
>
> $$
> t = \frac{\hat{\delta}}{SE} = \frac{-2.3}{0.8} = -2.875
> $$
>
> **Rejection region at 5%:** $t < -1.645$
>
> Since $-2.875 < -1.645$, **reject $H_0$**.
>
> → The gas tax significantly reduced consumption. Estimated effect: **−2.3 gallons/capita/month** relative to control.

---

> [!WARNING]
> ## 4. Parallel Trends Assumption
>
> **The assumption:** *"Absent the tax increase, the two neighboring states would have had parallel trends in gasoline consumption in 2025."*
>
> **Plausible because:**
> - The two states are neighboring → similar economic structure, income levels, seasonal patterns
> - Both subject to the same common shocks (oil price fluctuations, macroeconomic conditions)
>
> **Threats:**
> - Differential industry composition (e.g., one state has far more trucking) → different elasticities
> - Simultaneous confounding policy in treated state (e.g., transit subsidies introduced at the same time)
> - Pre-existing diverging trends before 2025
>
> **Best practice:** Verify parallel trends visually using pre-period data before 2024.

---

> [!Question]
> **Q1**
> ![[image-172.png]]
> Answer: 3
> - $\beta_0$: y-intercept of the control group
> - $\beta_1$: y-intercept difference between control and treatment group
> - $\beta_2$: The change in $Y$ in the control group after treatment 
> - $\delta$: The extra change in the treatment group after treatment, on top of β₂
> 
> ![[image-173.png]]
> 
> ---
> **Q2**
> ![[image-174.png]]
> The parallel trends assumption assumes that the selection bias in the sample are the same before and after the treatment. 
> DiD eliminates bias from *time-invariant* differences between groups (e.g., one group is always poorer) and from *common time trends*
> But it never eliminate bias from *time-varying confounders*.
> 
> ---
> **Q3**
> ![[image-176.png]]
> Answer: 2
> This is the example of *time-varying confounder*. 
> 

---
## DiD in Practice: Currie and Walker (2011)

![[image-177.png]]

![[image-178.png]]
![[image-179.png]]

## The DiD Setup

- **Treatment Group**: Mothers within 2 km of a toll plaza
- **Control Group**: Mothers 2-10 km from a toll plaza (still near a highway, but farther from the plaza)
- **Before/After**: Years before vs. after E-ZPass adoption at nearest toll plaza
- **Outcomes**: Prematurity (gestation < 38 weeks) and low birth weight (< 2,500 grams)

> <u>Why This Control Group? </u>
> - Mothers 2-10 km away live near the *same highway* – similar neighborhoods, traffic exposure, socioeconomic characteristics
> - But far enough from the toll plaza that they don't benefit from reducing idling/stop-and-go emissions
> - Mothers > 10 km from a toll plaza are dropped – too different (less urban, different demographics)

**Connecting to the DiD Framework**
![[image-180.png]]
1. $E[Y|Close = 0, E-ZPass=0] = \beta_0$
2. $E[Y|Close = 0, E-ZPass=1] = \beta_0+\beta_2$
3. $E[Y|Close = 1, E-ZPass=0] = \beta_0 + \beta_1$
4. $E[Y|Close = 1, E-ZPass=1] = \beta_0 + \beta_1 + \beta_2 + \delta$

> - $\hat \delta = [(4) - (3)] - [(2) - (1)] = (\beta_2 + \delta) - \beta_2 = \delta$ 
> - $\hat \delta < 0$  means prematurity/LBW fell **more** near toll plazas (wehre pollution dropped) than farther away


![[image-187.png]]

---

## Interpreting the Regression & Results

### Equation 1: Testing the Research Design

- Before estimating the effect, test whether the *design is valid*
- Run DiD with *maternal characteristics* not health outcomes as the outcome variable:
![[image-181.png]]
- **WHY?** If E-ZPass changed *who lives* near toll plazas (e.g., richer families moved in), then health improvements could reflect *composition* not pollution 

Variables:
![[image-182.png]]

> [!NOTE] What Are Fixed Effects? 
> - A **fixed effect** is a seperate *intercept* for each unit in a group (each toll plaza, each year, etc.)
> - E.g., with 98 toll plazas, $Plaza_{it}$ is really 97 dummy variables (one for each plaza minus the reference group)
>   
> - Consider two toll plazas: one on the George Washington Bridge (urban, high pollution) and one in rural PA (low pollution)
> - Without plaza FEs: difference in birth outcomes across plazas could reflect *location*, not E-ZPass
> - With plaza FEs: we're comparing *within the same plaza* before vs. after
> - Similarly, $Year$ and $Month$ fixed effects absorb **national time trends**
> 	- e.g., if prematurify was falling nationwide due to medical advantages, year FEs soak that up
>
> ---
> **Key intuition**: Fixed effects control for *all* characteristics of a group (observed and unobserved) that don't change over the relevant dimension
> - $Plaza$ FEs: everything about a location that is constant over time
> - $Year$ FEs: everything about a year that is constant across locations
> 
> Much more powerful than adding lot's of control variables
> - don't need to observe or measure the confounders
> - just need them to be fixed within the group


![[image-183.png]]
- Each column is a *separater regression* with a different maternal characteristics as $Y$
- If E-ZPass *changed the composition* of mothers near toll plazas, we'd expect $\hat b_4$ to be significant
- For almost every characteristic, $\hat b_4 \approx 0$ and insignificant
	- composition of mothers near toll plazas didn't change after E-ZPass
	- evidence to support the **parallel trends assumption**
- <u>One exception</u>: "Mother smoked" is positive and significant $\rightarrow$ sightly more smokers near toll plazas after E-ZPass



### Equation 2: The Main DiD Regression

![[image-185.png]]
- Same structure as Eq.(1) but dependent variable is now **health outcome** (prematurity or low birht weight)
- $X_{it}$ = maternal characteristics (race, education, age, smoking, etc.)
- **Coefficient of interest**: $b_4$
- If E-ZPass improved infant health near toll plazas, expect $\hat b_4 < 0$

![[image-186.png]]

**Interpreting the Coefficient**:
- $\hat b_4 = -0.0086$ for prematurity (column 2)
	- prematurity is *binary* (0/1) effect on the *probability*:
	- "E-ZPass reduced premature births by 0.86 percentage points"
- How big is this effect? Is it *economically significant*?
	- baseline prematurity rate $\approx 0.095$ (9.5%)
	- so this is about a 9% reduction (0.0086/0.095)
	- $\approx 29,677$ births within 2km after E-ZPass:
	  $29,677 \times 0.0086 \approx 255$ preterm births averted

---

## DiD with Multiple Time Periods

The simplest DiD design compares a treated and a control group before and after treatment.
In practice, we usually have longer *panel data* (many units observed over many time periods)
With more data, we can:
- *test* for parallel pre-trends
- estimate *dynamic treatment effects*
- does the effect grow, shrink, or stay constant over time?
- handle treatment that starts at different times for different units


## Case Study: Barwick, Li, Lin & Zou (2024)

![[image-188.png]]

- **Question**: Does giving people real-time pollution data change their behavior and improve health? 
- **Challange**: Pollution levels, economic conditions & government regulations all change at the same time, making it hard to isolate the effect of <u>information alone</u>,
- **Stategy**: Exploit the staggered rollout of China's monitoring program
	- cities got pollution data at different times = <u>natural experiment</u>

### The Natural Experiment

- **Setting**: China, 2013-2014
- Before 2013: $PM_{2.5}$ levels in China were **5x** the WHO guideline, but most cities had no public pollution data
- Government agencies often characterized severe pollution epsidoes as "fog" rather than [^1]smog
- In 2013, China launched a nationwide monitoring program
- Real-time readings on $PM_{2.5}$, $SO_2$, $NO_2$, etc. posted online

Policy reform:
- Pollution monitoring part of a larger policy reform in China.
	- 2012 first national standards for $PM_{2.5}$ to be met by 2016
	- 2013 Action Plan on Air Pollution Prevention and Control
	- Set specific targets for reduction starting in 2013
	- Established a monitoring and warning system
	- 2014 Premier Li Keqiang declared a "war on smog" at the People's Cognress

[^1]: Smoke + Fog

### The Data

Public Awareness of Pollution:
- frequency of air pollution-related articles in People's Daily
- surveys about level of concern about environmental issues

Behavioral Responses:
- outdoor acticity patterns (e.g., relationship between shopping and pollution from credit card data)
- defensive purchases (e.g., air purifiers)

Health Outcomes:
- mortality datra from the Chiense CDC

![[image-189.png]]

### Staggerd Roll-out

The program rolled out in **three waves** across 367 cities.
Schedule uncorrelated with the day-to-day variation of local pollution levels.
Each wave provide a *different treatment date*.
Cities treated later serve as controls for earlier waves. 

![[image-190.png|519x439]]

## DiD with Multiple Periods

Suppose we have periods $t = -3, -2, -1, 0, 1, 2, 3$
Treated units begin getting treatment in period 1.

For each period $s \neq 0$ we can estimate a 2-period DiD between period $s$ and period 0:
$$
\hat \beta_s = \underbrace{(\bar Y_{T,s} - \bar Y_{C, s})}_{\text{Diff in period s}}-\underbrace{(\bar Y_{T, 0} - \bar Y_{C, 0}}_{\text{Diff in period 0}})
$$

Gives a series of estimates $\hat \beta_{-3}, \hat \beta_{-2}, \hat \beta_{-1}, \hat \beta_1, \hat \beta_2, \hat \beta_3$ trace out dynamic treatment effect


> If parallel trends holds, what do we expect $\hat \beta_{-3}, \hat \beta_{-2}, \hat \beta_{-1}$ to be?
> ▶ Hopefully all *close to zero*! 
> - These are pre-treatment periods, so there is no treatment effect yet.
> - If trends are parallel, the DiD between any pre-period and period 0 should just reflect noise.
> 
> If the effect of treatment is positive, significant, and strengthening over time, what would a plot of $\hat \beta_{-3}, \hat \beta_{-2}, \hat \beta_{-1}, \hat \beta_1, \hat \beta_2, \hat \beta_3$ with time on the x-axis look like? 
> - *Flat near zero* for $s < 0$ (pre-treatment coefficients)
> - A *jump up* at $s = 1$ when treatment begins
> - *Positive and significant* coefficients for $s = 1, 2, 3$ (possibly growing if effects accumulate)

Conveniently, the $\hat \beta_s$ are equal to the OLS estimates of the regression
$$
Y_{i, t} = \phi_t + D_i\gamma + \sum_{s\neq 0}D_i\times 1[t=s]\times \beta_s+\epsilon_{i, t}
$$
- $\phi_t$: time fixed effects (one intercept per period)
- $D_i$: treatment group indicator (1 if unit is ever treated)
- $D_i\times 1[t=s]$: interaction of treatment group with each period indicator
- $\beta_s$: the DiD estiamte for period $s$ relative to period 0

Connecting to simple DiD:
![[image-191.png|433x192]]

![[image-192.png]]

![[image-193.png]]
### What's Different About These Equations?

The *treatment* here is information: does your city publish pollution data in period t?
But the *outcome of interest* is not pollution levels or even health directly. It's how senstivie shopping, mortality, etc. are to pollution.

Think about it: if you don't know the air is bad, you go shopping whether pollution is 30 or 100.
Your behavior is *insensitive* to pollution.

Once you can check an app and see $PM_{2.5} = 150$, you stay home. 
Now your behavior *responds* to pollution.

- $Pollution_{ct} \times Post_{ct}$ captures exactly this.
- It asks: after cities start publishing data, do outcomes become *more responsive* to pollution? 
- Pollution here is not the treatment, it's a *continuous variable* that interacts with treatment
- The coefficient $\beta$ measures the change in the $\frac{\partial Outcome}{\partial Pollution}$ gradient after monitoring begins

### Policy Reform and the Pollution Gradient

- **Problem for identification**:
	- if monitoring coincides with pollution *reduction policies* how do we separate information effects from actual air quality improvements? 
- **Solution**:
	- don't estimate the effect of monitoring directly
	- estimate how the **pollution gradient** chagnes after monitoring ($\frac{\partial\text{Outcome}}{\partial\text{Pollution}}$)

---

> [!NOTE] **"As good as random" assumption in Barwick et al. (2024)**
> 
> The key parameter β captures how much the pollution→outcome gradient changes after information disclosure. Since treatment is staggered across cities, estimating β requires comparing cities across different waves.
> 
> If there is any systematic pattern in pollution levels at the time of treatment (e.g., more polluted cities get treated first), then β picks up two things at once:
> 
> - The pure information disclosure effect ✅
> - The fact that higher-pollution cities have structurally higher pollution-outcome sensitivity ❌
> 
> These two are inseparable within a single β, making causal interpretation invalid. This is why pollution exposure across waves must be **"as good as random"** — not perfect randomization, but no systematic pattern between wave assignment and pollution level at the time of treatment, conditional on observables.


### The Parallel Trends Assumption (Revisited)

With 2 periods:
$$
E[Y_t(0)|D=1] - E[Y_{t-1}(0)|D=1] = E[Y_t(0)|D=0] - E[Y_t(0)|D=0]
$$
- the *change in potential untreated outcomes* is the same for treated and control units
- Treated units can have higher or lower levels, that's fine
- What matters is that they would have **changed by the same amount** in the absence of treatment
- Notice: the left side involves $Y_t(0)$ for $D = 1$
	- This is the treated group's outcome *if they had not been treated*
	- We never observe this! That's why it's an assumption.
- With $T$ periods: this must hold for <u>every pair of consecutive periods</u> in the pre-treatment window
- In the absence of treatment, treated and control units would have followed the *same time path*
$$
E[Y_t(0)-Y_{t-1}(0)|D=1] = E[Y_t(0)-Y_{t-1}(0)|D=0]\ \ \forall t
$$


## Tetsing Parallel Pre-Trends

Two approaches:
1. Visual: Plot group means over time. Do they track each other before treatment? 
2. Statistical: Estimate an event study and check whether pre-treatment coefficients are near zero (F-test)

![[image-194.png]]

![[image-195.png]]

- Pre-treatment coefficients are *trending upwards*
- The treatment group was already increasing relative to the control group before treatmen
- The post-treatment "effect" may just be a **continuation** of this pre-existing trend, not a causal effect of treatment 

> [!NOTE] Limitations of Pre-Trends Tests
> Flat pre-trends don't prove parallel trends holds
> - maybe the violation only starts at treatment
> - test how *low power* with few pre-treatment periods or noisy data, so many fail to detect violation
> 
> Roth (2022) shows that conditioning on passing a pre-trends test can actually *bias* your estimates.
> **Bottom Line**: Pre-trends are helpful but not dispositive
> Best defense is a compelling research design



Change in Avoidance - DiD:

![[image-196.png]]
We can verify that Chinese people became aware of the air pollution, respond by changing their behavior accordingly. 
- Deferrable spendings: statistically *significant* reduction in spending (z-score > 3)
- Nondeferrable spendings: statistically *insignificant* reduction in spending (z-score < 1.645)

There are some behaviors that people can change (entertainment, dining, etc.) while there are that people can't (insurance, housing, mobile fee, etc.)

### Policy Evaluation

Change in Mortality - Event Study
![[image-197.png]]

- Costs of pollution monitoring approximately <u>\$164 million</u>
- Estimate benefits through the mortality channel:
	- reduced mortality-pollution elasticity by <u>1.3 - 2.3 percentage points</u>
	- concentrated among 60+ driven by cardiovascular respiratory deaths
	- *No effect* on injury-related mortality (placebo check; good sign)
- Conservative estimate: health benefits outweigh costs by roughly **10:1**
- Counts <u>only mortality</u>, not avoidance behavior, defensive spending, or housing market effects


---
## Standard Errors in Panel Regressions


### Standard Errors: Cross-Section vs Panel

We know how to get standard errors for OLS estimates of 
$$
Y_i = X_i^{'}\beta +e_i
$$

When $(Y_i, X_i)$ are drawn iid, the usual OLS variance formula works fine.

Now we have panel data:
$$
Y_{it} = X_{it}^{'}\beta + e_{it}
$$

Is it reasonable to assume $(Y_{it}, X_{it})$ are iid across $i$ and $t$? 

**No!** Two problems:
1. We expect $Y_{i1}$ to be correlated with $Y_{i2}$
	- People with high earnings in 2010 tend to have high earnings in 2011
	- This is **serial autocorrelation**
2. If treatment is assigned at the state level, all people in a given state have the same value of $D_{it}$
	- So $X_{it}$ is mechanically correlated within states
	- This makes the problem even worse


Getting $\hat \beta$ right is only half the battle
We also need to know how *precise* the estimate is
- Standard Errors ➡️ Confidence Intervals ➡️ Hypothesis Tests
### The Problem: Serial Correlation

- Panel data: same unit observed over time
	- outcomes for the same city/state/firm in adjacent years are **correlated**
	- city with high pollution in 2005 probably has high pollution in 2006 too
- OLS treat each city-year as an independent observation
- But 10 years of data from one city are <u>not</u> 10 independent data points
- Result: OLS standard errors are **too small**, confidence intervals are too narrow, and we reject the null hypothesis too often

### The Solution: Clustered Standard Errors

**Clustered Standard Errors** extend the OLS variance forumla to allow $(Y_{it}, X_{it})$ to be *correlated across observations* in the same "cluster".

- The assumption: each **cluster** is sampled independently
- For example, clustering at the individual level ($i$): we allow $Y_{i1}$ and $Y_{i2}$ to be dependent
- But assume $(Y_{i1}, Y_{i2})$ is independent of $(Y_{j1}, Y_{j2})$ for $j \neq i$
- We don't need to model the exact correlation structure
- Clustering just says "within a cluster, anything goes"

#### Where to Cluster?

In *panel analyses*, you should <u>at minimum</u> cluster at the individual level to allow for autocorrelation.
If treatment is assigned at a more aggregate level, cluster at the level where *treatment is assigned*.
- Treatment varies by city ➡️ cluster by city
- Treatmnet varies by state ➡️ cluster by state
- In *Currie & Walker*: treatment varies by toll plaza ➡️ cluster by toll plaza

#### How Clustering Works (Intuition)

- OLS standard errors: effectively count each observation as one independent data point. 
- Cluster SEs: recognize that observations within a cluster provide **less independent information** than observations across clusters
- Analogy: Surveying 100 people from 50 families (2 per family) gives you less information than surveying 100 unrelated people
	- Family members' responses are correlated
- **Effective sample size** with clustering is closer to the **number of clusters** than the number of observations

#### Implementing in R

```r
library(fixest)

model <- feols(
	outcome ~ treat:post | city + year,
	data = panel_data,
	cluster = ~city    # cluster at the unit level
)

summary(model)

```

Comapring Standard Errors:
```r
library(fixest)

model <- feols(
	outcome ~ treat:post | city + year,
	data = panel_data)
	
m_ols <- summary(model, vcov = "iid")
m_robust <- summary(model, vcov = "hetero")
m_cluster <- summary(model, vcov = ~city)

etable(m_ols, m_robust, m_cluster,
    headers = c("OLS", "Robust", "Clustered"))
```

![[image-198.png]]

> [!QUESTION] How Many Clusters Do You Need?
> Clustered SEs rely on **asymptotic theory**.
> They work well when the number of clusters is large.
> With *few clusters* clustered SEs can be unreliable.
> - Currie & Walker: 98 toll plazas ➡️ probably fine
> - A study comparing 5 states? Clustering by state is *risky*
> - SEs may still be too small
> - Still very much an active area of research

---

> [!QUESTION]
> ![[image-200.png]]
> 1. State level. The treatment (increase in state minimum level wage) is applied at the state level. 
> 2. As we clustered the standard errors, it will become larger. So the t-statistic will become smaller.
